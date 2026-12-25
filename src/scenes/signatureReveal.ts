import { signatureStrokes } from "../data/signature";

/** Share of the drawing time each stroke takes: upper arc, the name, lower arc. */
export const SIGNATURE_TIMES = [
    [0, 0.2],
    [0.16, 0.84],
    [0.8, 1],
] as const;

const WIDTH = 910;
const HEIGHT = 830;
const SEARCH = 64;
const FEATHER = 5;
const RADIUS_CAP = 16.15;
const RADIUS_PAD = 1.35;

type Sample = { x: number; y: number; arc: number };

export type SignatureReveal = {
    width: number;
    height: number;
    lengths: number[];
    samples: Sample[][];
    owner: Uint8Array;
    arc: Float32Array;
    early: Float32Array[];
    source: ImageData;
    edge: Float32Array;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function measureStrokes(): { samples: Sample[][]; lengths: number[] } {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.style.visibility = "hidden";
    document.body.appendChild(svg);
    const samples: Sample[][] = [];
    const lengths: number[] = [];
    try {
        for (const d of signatureStrokes) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", d);
            svg.appendChild(path);
            const length = path.getTotalLength();
            const points: Sample[] = [];
            for (let arc = 0; arc < length; arc += 1) {
                const point = path.getPointAtLength(arc);
                points.push({ x: point.x, y: point.y, arc });
            }
            const end = path.getPointAtLength(length);
            points.push({ x: end.x, y: end.y, arc: length });
            samples.push(points);
            lengths.push(length);
        }
    } finally {
        svg.remove();
    }
    return { samples, lengths };
}

/** Distance from each ink pixel to the nearest transparent pixel. */
function edgeDistance(alpha: Uint8ClampedArray): Float32Array {
    const dist = new Float32Array(WIDTH * HEIGHT);
    for (let i = 0; i < dist.length; i++) dist[i] = alpha[i * 4 + 3] > 18 ? 1e6 : 0;
    for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
            const i = y * WIDTH + x;
            let best = dist[i];
            if (y > 0) {
                best = Math.min(best, dist[i - WIDTH] + 1);
                if (x > 0) best = Math.min(best, dist[i - WIDTH - 1] + 1.4142);
                if (x + 1 < WIDTH) best = Math.min(best, dist[i - WIDTH + 1] + 1.4142);
            }
            if (x > 0) best = Math.min(best, dist[i - 1] + 1);
            dist[i] = best;
        }
    }
    for (let y = HEIGHT - 1; y >= 0; y--) {
        for (let x = WIDTH - 1; x >= 0; x--) {
            const i = y * WIDTH + x;
            let best = dist[i];
            if (y + 1 < HEIGHT) {
                best = Math.min(best, dist[i + WIDTH] + 1);
                if (x > 0) best = Math.min(best, dist[i + WIDTH - 1] + 1.4142);
                if (x + 1 < WIDTH) best = Math.min(best, dist[i + WIDTH + 1] + 1.4142);
            }
            if (x + 1 < WIDTH) best = Math.min(best, dist[i + 1] + 1);
            dist[i] = best;
        }
    }
    return dist;
}

export async function buildSignatureReveal(src: string): Promise<SignatureReveal> {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (ctx == null) throw new Error("Signature canvas is unavailable");
    ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
    const source = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    const { samples, lengths } = measureStrokes();
    const edge = edgeDistance(source.data);

    const owner = new Uint8Array(WIDTH * HEIGHT);
    owner.fill(255);
    const arc = new Float32Array(WIDTH * HEIGHT);
    const dist = new Float32Array(WIDTH * HEIGHT);
    dist.fill(1e9);
    const early = samples.map(() => {
        const field = new Float32Array(WIDTH * HEIGHT);
        field.fill(1e9);
        return field;
    });
    const radii = samples.map((stroke) =>
        stroke.map((sample) => {
            const sx = Math.min(WIDTH - 1, Math.max(0, Math.round(sample.x)));
            const sy = Math.min(HEIGHT - 1, Math.max(0, Math.round(sample.y)));
            // Cap the disk to the stroke body so a crossing cannot bloom into a stepped tab.
            return Math.min(RADIUS_CAP, edge[sy * WIDTH + sx] + RADIUS_PAD);
        }),
    );

    for (let stroke = 0; stroke < samples.length; stroke++) {
        for (let s = 0; s < samples[stroke].length; s++) {
            const sample = samples[stroke][s];
            const radius = radii[stroke][s];
            const reach = Math.max(SEARCH, radius);
            const x0 = Math.max(0, Math.floor(sample.x - reach));
            const x1 = Math.min(WIDTH - 1, Math.ceil(sample.x + reach));
            const y0 = Math.max(0, Math.floor(sample.y - reach));
            const y1 = Math.min(HEIGHT - 1, Math.ceil(sample.y + reach));
            const radius2 = radius * radius;
            for (let y = y0; y <= y1; y++) {
                const row = y * WIDTH;
                for (let x = x0; x <= x1; x++) {
                    const i = row + x;
                    if (source.data[i * 4 + 3] === 0) continue;
                    const dx = x + 0.5 - sample.x;
                    const dy = y + 0.5 - sample.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < dist[i]) {
                        dist[i] = d2;
                        owner[i] = stroke;
                        arc[i] = sample.arc;
                    }
                    if (d2 <= radius2 && sample.arc < early[stroke][i]) early[stroke][i] = sample.arc;
                }
            }
        }
    }

    return { width: WIDTH, height: HEIGHT, lengths, samples, owner, arc, early, source, edge };
}

export function paintSignatureReveal(
    ctx: CanvasRenderingContext2D,
    reveal: SignatureReveal,
    drawn: number,
    parts: number[],
) {
    const { source, owner, early, lengths } = reveal;
    const frame = ctx.createImageData(reveal.width, reveal.height);
    const src = source.data;
    const dst = frame.data;

    for (let i = 0, p = 0; i < owner.length; i++, p += 4) {
        const alpha = src[p + 3];
        dst[p] = src[p];
        dst[p + 1] = src[p + 1];
        dst[p + 2] = src[p + 2];
        if (alpha === 0) {
            dst[p + 3] = 0;
            continue;
        }
        if (drawn >= 1) {
            dst[p + 3] = alpha;
            continue;
        }
        let cover = 0;
        for (let stroke = 0; stroke < parts.length; stroke++) {
            const part = parts[stroke];
            if (part <= 0) continue;
            if (part >= 1) {
                if (early[stroke][i] < 1e8 || owner[i] === stroke) cover = 1;
                continue;
            }
            const drawnLen = part * lengths[stroke];
            const stamp = early[stroke][i];
            if (stamp < 1e8) cover = Math.max(cover, clamp01((drawnLen - stamp + FEATHER) / FEATHER));
        }
        dst[p + 3] = Math.round(alpha * Math.min(1, cover));
    }
    ctx.putImageData(frame, 0, 0);
}

export function strokeParts(drawn: number) {
    return SIGNATURE_TIMES.map(([from, to]) => clamp01((drawn - from) / (to - from)));
}
