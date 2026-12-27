import { useCallback, useEffect, useRef, type FC } from "react";
import { signatureStrokes } from "../data/signature";
import { useScene } from "../hooks/useScene";
import { useLanguage } from "../i18n/language";
import { asset, clamp } from "../lib";
import { pageReady } from "../pageLoader";

/** Share of the drawing time each stroke takes: upper arc, the name, lower arc. */
const TIMES = [
    [0, 0.2],
    [0.16, 0.84],
    [0.8, 1],
] as const;

const ART_W = 910;
const ART_H = 830;
const CELL = 12;

/** The scene canvas holds the whole logo disc. */
const SCENE = 1024;
const LOGO_PX = 629;
/**
 * The logo's line art is the signature drawn smaller. A logo pixel sits on the
 * signature at LOGO_SCALE times its offset from LOGO_CENTER, around ART_CENTER.
 */
const LOGO_SCALE = 1.915;
const LOGO_CENTER = [314, 305.5];
const ART_CENTER = [454.81, 414.55];
/** Share of the logo radius inside the cream rim, where gold is line art. */
const LINE_RADIUS = 0.87;
const DISC = [0, 51, 43];
/** Red channel of the disc and of the darkest gold, which sets how much of a pixel is line. */
const DISC_RED = 6;
const GOLD_RED = 150;
const SVG_NS = "http://www.w3.org/2000/svg";

type Sample = {
    x: number;
    y: number;
    along: number;
    tx: number;
    ty: number;
    cx: number;
    cy: number;
    half: number;
};

type StrokeFit = {
    index: number;
    samples: Sample[];
    grid: Map<string, Sample[]>;
};

const cellKey = (x: number, y: number) => `${x},${y}`;

const strokeTime = (stroke: number, along: number) => {
    const [from, to] = TIMES[stroke];
    return from + (to - from) * clamp(along);
};

/** Distance from each gold pixel to the nearest edge, so a sample can sit on the ridge. */
const buildDistance = (pix: Uint8ClampedArray) => {
    const dt = new Float32Array(ART_W * ART_H);
    for (let i = 0; i < dt.length; i++) dt[i] = pix[i * 4 + 3] >= 24 ? 1e6 : 0;

    const consider = (
        xx: number,
        yy: number,
        weight: number,
        best: number,
    ) => {
        if (xx < 0 || yy < 0 || xx >= ART_W || yy >= ART_H) return Math.min(best, weight);
        return Math.min(best, dt[yy * ART_W + xx] + weight);
    };

    for (let y = 0; y < ART_H; y++) {
        for (let x = 0; x < ART_W; x++) {
            const i = y * ART_W + x;
            if (!dt[i]) continue;
            let best = dt[i];
            best = consider(x - 1, y, 1, best);
            best = consider(x, y - 1, 1, best);
            best = consider(x - 1, y - 1, 1.414, best);
            best = consider(x + 1, y - 1, 1.414, best);
            dt[i] = best;
        }
    }

    for (let y = ART_H - 1; y >= 0; y--) {
        for (let x = ART_W - 1; x >= 0; x--) {
            const i = y * ART_W + x;
            if (!dt[i]) continue;
            let best = dt[i];
            best = consider(x + 1, y, 1, best);
            best = consider(x, y + 1, 1, best);
            best = consider(x + 1, y + 1, 1.414, best);
            best = consider(x - 1, y + 1, 1.414, best);
            dt[i] = best;
        }
    }

    return dt;
};

const ridgeAt = (dt: Float32Array, x: number, y: number) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= ART_W || iy >= ART_H) return 0;
    return dt[iy * ART_W + ix];
};

/**
 * Walk each pen path and slide the sample onto the gold ridge. A corner apex
 * sits off the path, so a thin local ridge also allows a short free snap.
 */
const samplePaths = (dt: Float32Array) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    document.body.appendChild(svg);

    const strokes = signatureStrokes.map((d, index) => {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
        const length = path.getTotalLength();
        const count = Math.max(2, Math.ceil(length));
        const samples: Sample[] = [];
        for (let i = 0; i <= count; i++) {
            const along = i / count;
            const point = path.getPointAtLength(along * length);
            const ahead = path.getPointAtLength(Math.min(length, along * length + 1.5));
            const behind = path.getPointAtLength(Math.max(0, along * length - 1.5));
            let tx = ahead.x - behind.x;
            let ty = ahead.y - behind.y;
            const span = Math.hypot(tx, ty) || 1;
            tx /= span;
            ty /= span;
            const nx = -ty;
            const ny = tx;
            let bestOff = 0;
            let bestRidge = ridgeAt(dt, point.x, point.y);
            for (let off = -14; off <= 14; off += 0.5) {
                const ridge = ridgeAt(dt, point.x + nx * off, point.y + ny * off);
                if (ridge > bestRidge + 0.4) {
                    bestRidge = ridge;
                    bestOff = off;
                }
            }
            let cx = point.x + nx * bestOff;
            let cy = point.y + ny * bestOff;
            if (bestRidge < 10) {
                let bestScore = bestRidge;
                for (let oy = -10; oy <= 10; oy++) {
                    for (let ox = -10; ox <= 10; ox++) {
                        const ridge = ridgeAt(dt, point.x + ox, point.y + oy);
                        const score = ridge - 0.35 * Math.hypot(ox, oy);
                        if (score > bestScore) {
                            bestScore = score;
                            cx = point.x + ox;
                            cy = point.y + oy;
                            bestRidge = ridge;
                        }
                    }
                }
            }
            samples.push({
                x: point.x,
                y: point.y,
                along,
                tx,
                ty,
                cx,
                cy,
                half: Math.max(8, ridgeAt(dt, cx, cy) || bestRidge),
            });
        }

        const cx = samples.map((sample) => sample.cx);
        const cy = samples.map((sample) => sample.cy);
        const halves = samples.map((sample) => sample.half);
        for (let i = 0; i < samples.length; i++) {
            let sx = 0;
            let sy = 0;
            let sh = 0;
            let n = 0;
            for (let k = Math.max(0, i - 4); k <= Math.min(samples.length - 1, i + 4); k++) {
                sx += cx[k];
                sy += cy[k];
                sh += halves[k];
                n++;
            }
            samples[i].cx = sx / n;
            samples[i].cy = sy / n;
            const ridge = ridgeAt(dt, samples[i].cx, samples[i].cy);
            samples[i].half = Math.max(7, ridge || sh / n);
        }
        return { index, samples };
    });

    svg.remove();
    return strokes;
};

/** Carry the ribbon past the path ends so the artwork's own rounded tips are covered. */
const extendStroke = (dt: Float32Array, samples: Sample[]) => {
    const add = (base: Sample, dir: number, along: number) => {
        const extra: Sample[] = [];
        let x = base.cx;
        let y = base.cy;
        for (let step = 1; step <= 36; step++) {
            x += base.tx * dir;
            y += base.ty * dir;
            let bx = x;
            let by = y;
            let br = ridgeAt(dt, x, y);
            const nx = -base.ty;
            const ny = base.tx;
            for (let off = -6; off <= 6; off += 0.5) {
                const ridge = ridgeAt(dt, x + nx * off, y + ny * off);
                if (ridge > br) {
                    br = ridge;
                    bx = x + nx * off;
                    by = y + ny * off;
                }
            }
            if (br < 2) break;
            x = bx;
            y = by;
            extra.push({
                x,
                y,
                along,
                tx: base.tx,
                ty: base.ty,
                cx: x,
                cy: y,
                half: Math.max(5, br),
            });
        }
        return extra;
    };

    /** Climb toward the thickest nearby gold so a corner the path misses is stamped in time. */
    const climb = (base: Sample, along: number) => {
        const extra: Sample[] = [];
        let x = base.cx;
        let y = base.cy;
        for (let step = 0; step < 28; step++) {
            let bx = x;
            let by = y;
            let br = ridgeAt(dt, x, y);
            for (let oy = -2; oy <= 2; oy++) {
                for (let ox = -2; ox <= 2; ox++) {
                    if (!ox && !oy) continue;
                    const ridge = ridgeAt(dt, x + ox, y + oy);
                    if (ridge > br + 0.2) {
                        br = ridge;
                        bx = x + ox;
                        by = y + oy;
                    }
                }
            }
            if (bx === x && by === y) break;
            x = bx;
            y = by;
            extra.push({
                x,
                y,
                along,
                tx: base.tx,
                ty: base.ty,
                cx: x,
                cy: y,
                half: Math.max(5, br),
            });
        }
        return extra;
    };

    const peak = samples[Math.floor(samples.length * 0.54)];
    const head = add(samples[0], -1, 0).reverse();
    const tail = add(samples[samples.length - 1], 1, 1);
    return head.concat(samples, climb(peak, peak.along), tail);
};

const median = (values: number[]) => {
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] || 0;
};

/**
 * A crossing thickens the ridge, so the snap slides toward the junction and the
 * disk uncovers a shelf of the pass that has not been drawn yet. Put those
 * samples back on the stroke's own centerline, taken from the clear stroke
 * beside the crossing, and refuse a snap that climbs the thicker junction.
 */
const holdStrokeCenters = (dt: Float32Array, strokes: Sample[][]) => {
    const typicals = strokes.map((samples) => {
        const ridges = samples
            .map((sample) => ridgeAt(dt, sample.cx, sample.cy))
            .filter((ridge) => ridge >= 8 && ridge <= 22);
        return median(ridges) || 14;
    });

    strokes.forEach((samples, strokeIndex) => {
        if (samples.length < 8) return;
        const typical = typicals[strokeIndex];
        const reach = typical * 2.15;
        const nearOther = samples.map((sample) => {
            if (ridgeAt(dt, sample.cx, sample.cy) > typical + 2.4) return true;
            for (let other = 0; other < strokes.length; other++) {
                const pool = strokes[other];
                const step = pool.length > 800 ? 3 : 1;
                for (let j = 0; j < pool.length; j += step) {
                    if (other === strokeIndex && Math.abs(pool[j].along - sample.along) < 0.05) continue;
                    if (Math.hypot(sample.cx - pool[j].cx, sample.cy - pool[j].cy) < reach) return true;
                }
            }
            return false;
        });
        const clear = nearOther.map(
            (near, i) => !near && ridgeAt(dt, samples[i].cx, samples[i].cy) >= typical * 0.62,
        );

        for (let i = 0; i < samples.length; i++) {
            if (!nearOther[i]) continue;
            let before = i - 1;
            while (before >= 0 && !clear[before]) before--;
            let after = i + 1;
            while (after < samples.length && !clear[after]) after++;
            if (before < 0 && after >= samples.length) continue;

            const sample = samples[i];
            if (before < 0) {
                sample.cx = samples[after].cx;
                sample.cy = samples[after].cy;
            } else if (after >= samples.length) {
                sample.cx = samples[before].cx;
                sample.cy = samples[before].cy;
            } else {
                const t = (i - before) / (after - before);
                sample.cx = samples[before].cx + (samples[after].cx - samples[before].cx) * t;
                sample.cy = samples[before].cy + (samples[after].cy - samples[before].cy) * t;
            }

            const nx = -sample.ty;
            const ny = sample.tx;
            let bestOff = 0;
            let bestRidge = ridgeAt(dt, sample.cx, sample.cy);
            const ceiling = typical + 2.2;
            for (let off = -4; off <= 4; off += 0.5) {
                const ridge = ridgeAt(dt, sample.cx + nx * off, sample.cy + ny * off);
                if (ridge > ceiling) continue;
                if (ridge > bestRidge + 0.25) {
                    bestRidge = ridge;
                    bestOff = off;
                }
            }
            sample.cx += nx * bestOff;
            sample.cy += ny * bestOff;
            sample.half = Math.max(7, Math.min(bestRidge || typical, ceiling));
        }

        const cx = samples.map((sample) => sample.cx);
        const cy = samples.map((sample) => sample.cy);
        for (let i = 0; i < samples.length; i++) {
            const held =
                nearOther[i] ||
                (i > 0 && nearOther[i - 1]) ||
                (i + 1 < samples.length && nearOther[i + 1]);
            if (!held) continue;
            let sx = 0;
            let sy = 0;
            let n = 0;
            for (let k = Math.max(0, i - 3); k <= Math.min(samples.length - 1, i + 3); k++) {
                sx += cx[k];
                sy += cy[k];
                n++;
            }
            samples[i].cx = sx / n;
            samples[i].cy = sy / n;
        }
    });
};

const alphaAt = (pix: Uint8ClampedArray, x: number, y: number) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= ART_W || iy >= ART_H) return 0;
    return pix[(iy * ART_W + ix) * 4 + 3];
};

/** Half-width along the stroke normal. The shorter side ignores a crossing that opens the other side. */
const normalHalf = (pix: Uint8ClampedArray, sample: Sample) => {
    const nx = -sample.ty;
    const ny = sample.tx;
    const side = (dir: number) => {
        let last = 0;
        for (let dist = 0.5; dist <= 40; dist += 0.5) {
            if (alphaAt(pix, sample.cx + nx * dir * dist, sample.cy + ny * dir * dist) < 20) return dist;
            last = dist;
        }
        return last;
    };
    const left = side(-1);
    const right = side(1);
    return { left, right, half: Math.min(left, right) };
};

/**
 * A crossing thickens the ridge, and a fat disk there uncovers the later pass
 * early as a bead. Keep each disk at the stroke's own width, read from clear
 * samples beside the crossing, so the drawn edge stays round.
 */
const fitStrokeWidths = (pix: Uint8ClampedArray, strokes: Sample[][]) => {
    const measured = strokes.map((samples) => samples.map((sample) => normalHalf(pix, sample)));

    strokes.forEach((samples, strokeIndex) => {
        if (samples.length < 8) return;
        const raw = measured[strokeIndex].map((item) => item.half).filter((half) => half >= 6 && half < 36);
        const guess = median(raw.length ? raw : measured[strokeIndex].map((item) => item.half));
        const nearOtherPass = (sample: Sample) => {
            for (let other = 0; other < strokes.length; other++) {
                const pool = strokes[other];
                for (let j = 0; j < pool.length; j++) {
                    if (other === strokeIndex && Math.abs(pool[j].along - sample.along) < 0.05) continue;
                    if (Math.hypot(sample.cx - pool[j].cx, sample.cy - pool[j].cy) < guess * 2.3) return true;
                }
            }
            return false;
        };
        const crossed = samples.map((sample) => nearOtherPass(sample));
        const stable = measured[strokeIndex]
            .filter(
                (item, i) =>
                    !crossed[i] &&
                    item.half >= 6 &&
                    item.half <= guess * 1.2 &&
                    item.left < 36 &&
                    item.right < 36 &&
                    Math.abs(item.left - item.right) <= 3.5,
            )
            .map((item) => item.half);
        const typical = median(stable.length ? stable : raw);
        const bodyHalf = (from: number, step: number) => {
            for (let k = from; k >= 0 && k < samples.length; k += step) {
                if (crossed[k]) continue;
                const item = measured[strokeIndex][k];
                if (item.half >= 6 && item.half <= typical * 1.15) return item.half;
            }
            return typical;
        };
        const caps = samples.map((sample, i) => {
            if (crossed[i]) {
                const local = (bodyHalf(i - 1, -1) + bodyHalf(i + 1, 1)) / 2;
                return Math.max(7, local);
            }
            const own = measured[strokeIndex][i].half >= 6 ? measured[strokeIndex][i].half : sample.half;
            return Math.max(7, Math.min(own, typical * 1.12));
        });

        for (let i = 0; i < samples.length; i++) {
            let sum = 0;
            let n = 0;
            for (let k = Math.max(0, i - 4); k <= Math.min(samples.length - 1, i + 4); k++) {
                sum += caps[k];
                n++;
            }
            samples[i].half = Math.min(sum / n, caps[i] + 0.4);
            if (crossed[i]) samples[i].half = Math.min(samples[i].half, caps[i]);
        }
    });
};

const indexStroke = (index: number, samples: Sample[]): StrokeFit => {
    const grid = new Map<string, Sample[]>();
    for (const sample of samples) {
        const key = cellKey(Math.floor(sample.cx / CELL), Math.floor(sample.cy / CELL));
        const bucket = grid.get(key);
        if (bucket) bucket.push(sample);
        else grid.set(key, [sample]);
    }
    return { index, samples, grid };
};

const nearestOn = (stroke: StrokeFit, x: number, y: number, reach: number) => {
    let best: Sample | null = null;
    let bestDist = Infinity;
    const cx = Math.floor(x / CELL);
    const cy = Math.floor(y / CELL);
    const cells = Math.ceil(reach / CELL);
    for (let gy = cy - cells; gy <= cy + cells; gy++) {
        for (let gx = cx - cells; gx <= cx + cells; gx++) {
            const bucket = stroke.grid.get(cellKey(gx, gy));
            if (!bucket) continue;
            for (const sample of bucket) {
                const dist = Math.hypot(sample.cx - x, sample.cy - y);
                if (dist < bestDist && dist <= reach) {
                    bestDist = dist;
                    best = sample;
                }
            }
        }
    }
    return best ? { sample: best, dist: bestDist } : null;
};

/** Along-gap that separates one pass of a stroke from a later crossing of the same stroke. */
const PASS_SPLIT = 0.06;
/**
 * Gold fringe past the fitted half-width. Wide enough for the antialiased edge,
 * and short of the next stroke, so a crossing does not steal the later pass.
 */
const FRINGE = 1.85;

const nearestSample = (fitted: StrokeFit[], x: number, y: number, reach: number) => {
    let best: { stroke: number; sample: Sample; dist: number } | null = null;
    for (const stroke of fitted) {
        const found = nearestOn(stroke, x, y, reach);
        if (!found || (best && found.dist >= best.dist)) continue;
        best = { stroke: stroke.index, sample: found.sample, dist: found.dist };
    }
    return best;
};

type PassHit = { stroke: number; along: number; time: number; dist: number; half: number };

/**
 * The pass that owns this pixel. A stroke keeps gold inside its own body.
 * A later stroke keeps gold that the earlier disk only grazes, so a crossing
 * does not uncover a shelf of the stroke that has not been drawn yet.
 */
const ownerOf = (fitted: StrokeFit[], x: number, y: number) => {
    const hits: PassHit[] = [];
    const cx = Math.floor(x / CELL);
    const cy = Math.floor(y / CELL);
    for (const stroke of fitted) {
        for (let gy = cy - 4; gy <= cy + 4; gy++) {
            for (let gx = cx - 4; gx <= cx + 4; gx++) {
                const bucket = stroke.grid.get(cellKey(gx, gy));
                if (!bucket) continue;
                for (const sample of bucket) {
                    const dist = Math.hypot(sample.cx - x, sample.cy - y);
                    if (dist > sample.half + FRINGE) continue;
                    const time = strokeTime(stroke.index, sample.along);
                    const existing = hits.find(
                        (hit) => hit.stroke === stroke.index && Math.abs(hit.along - sample.along) <= PASS_SPLIT,
                    );
                    if (!existing) {
                        hits.push({ stroke: stroke.index, along: sample.along, time, dist, half: sample.half });
                    } else if (dist < existing.dist) {
                        existing.along = sample.along;
                        existing.time = time;
                        existing.dist = dist;
                        existing.half = sample.half;
                    }
                }
            }
        }
    }

    // The stroke body keeps its own gold, including the shared core of a
    // crossing, so the drawn edge stays smooth. A later pass keeps gold that
    // sits inside its body and outside the earlier body, so the earlier disk
    // does not uncover a shelf that ends in a flat cut.
    const core = hits.filter((hit) => hit.dist <= hit.half);
    const fringe = hits.filter((hit) => hit.dist <= hit.half + FRINGE);
    const pool = core.length ? core : fringe.length ? fringe : hits;
    let best: PassHit | null = null;
    for (const hit of pool) {
        if (!best) {
            best = hit;
            continue;
        }
        if (core.length || fringe.length) {
            if (hit.time < best.time - 1e-4 || (Math.abs(hit.time - best.time) <= 1e-4 && hit.dist < best.dist)) {
                best = hit;
            }
            continue;
        }
        const hitNorm = hit.dist / Math.max(hit.half, 1);
        const bestNorm = best.dist / Math.max(best.half, 1);
        if (hitNorm < bestNorm - 0.02 || (Math.abs(hitNorm - bestNorm) <= 0.02 && hit.time < best.time)) {
            best = hit;
        }
    }
    if (best) return best;
    const nearest = nearestSample(fitted, x, y, 40);
    if (!nearest) return null;
    const reach = nearest.sample.half + FRINGE;
    if (nearest.dist <= reach) {
        return {
            stroke: nearest.stroke,
            along: nearest.sample.along,
            time: strokeTime(nearest.stroke, nearest.sample.along),
            dist: nearest.dist,
        };
    }

    // Gold outside the nearest stroke is junction fill. Hold it until the next
    // stroke reaches the crossing, so the earlier stroke does not grow a shelf.
    const nearestTime = strokeTime(nearest.stroke, nearest.sample.along);
    let later: PassHit | null = null;
    for (const stroke of fitted) {
        for (let gy = cy - 4; gy <= cy + 4; gy++) {
            for (let gx = cx - 4; gx <= cx + 4; gx++) {
                const bucket = stroke.grid.get(cellKey(gx, gy));
                if (!bucket) continue;
                for (const sample of bucket) {
                    const dist = Math.hypot(sample.cx - x, sample.cy - y);
                    if (dist > 32) continue;
                    const time = strokeTime(stroke.index, sample.along);
                    if (time <= nearestTime + 0.02) continue;
                    if (
                        !later ||
                        time < later.time - 1e-4 ||
                        (Math.abs(time - later.time) <= 1e-4 && dist < later.dist)
                    ) {
                        later = { stroke: stroke.index, along: sample.along, time, dist, half: sample.half };
                    }
                }
            }
        }
    }
    if (later) return later;
    return {
        stroke: nearest.stroke,
        along: nearest.sample.along,
        time: nearestTime,
        dist: nearest.dist,
    };
};

/**
 * When each gold pixel is uncovered. Each pixel belongs to one pass, and disks
 * of that pass uncover it, so the moving front stays a round cap.
 */
const buildAppear = (pix: Uint8ClampedArray) => {
    const dt = buildDistance(pix);
    const extended = samplePaths(dt).map((stroke) => extendStroke(dt, stroke.samples));
    holdStrokeCenters(dt, extended);
    fitStrokeWidths(pix, extended);
    const fitted = extended.map((samples, index) => indexStroke(index, samples));

    const ownerStroke = new Int16Array(ART_W * ART_H);
    const ownerAlong = new Float32Array(ART_W * ART_H);
    const ownerTime = new Float32Array(ART_W * ART_H);
    ownerStroke.fill(-1);

    for (let y = 0; y < ART_H; y++) {
        for (let x = 0; x < ART_W; x++) {
            const idx = y * ART_W + x;
            if (pix[idx * 4 + 3] < 2) continue;
            const owner = ownerOf(fitted, x + 0.5, y + 0.5);
            if (!owner) continue;
            ownerStroke[idx] = owner.stroke;
            ownerAlong[idx] = owner.along;
            ownerTime[idx] = owner.time;
        }
    }

    const appear = new Float32Array(ART_W * ART_H);
    appear.fill(2);

    for (const stroke of fitted) {
        for (const sample of stroke.samples) {
            const radius = sample.half + FRINGE;
            const radius2 = radius * radius;
            const x0 = Math.max(0, Math.floor(sample.cx - radius));
            const x1 = Math.min(ART_W - 1, Math.ceil(sample.cx + radius));
            const y0 = Math.max(0, Math.floor(sample.cy - radius));
            const y1 = Math.min(ART_H - 1, Math.ceil(sample.cy + radius));
            const time = strokeTime(stroke.index, sample.along);
            for (let y = y0; y <= y1; y++) {
                const dy = y + 0.5 - sample.cy;
                const dy2 = dy * dy;
                for (let x = x0; x <= x1; x++) {
                    const idx = y * ART_W + x;
                    if (pix[idx * 4 + 3] < 6) continue;
                    if (ownerStroke[idx] !== stroke.index) continue;
                    if (Math.abs(ownerAlong[idx] - sample.along) > PASS_SPLIT) continue;
                    const dx = x + 0.5 - sample.cx;
                    if (dx * dx + dy2 > radius2) continue;
                    if (time < appear[idx]) appear[idx] = time;
                }
            }
        }
    }

    for (let idx = 0; idx < appear.length; idx++) {
        if (pix[idx * 4 + 3] < 2 || appear[idx] < 2 || ownerStroke[idx] < 0) continue;
        appear[idx] = ownerTime[idx];
    }

    return appear;
};

type LineArt = {
    /** Pixel indices of the logo's gold line on the scene canvas. */
    index: Uint32Array;
    /** Their colours with the disc taken out, so they can stand on the page alone. */
    rgba: Uint8ClampedArray;
    appear: Float32Array;
};

/** When a signature pixel is uncovered, or the nearest uncovered one within a few pixels. */
const appearNear = (appear: Float32Array, x: number, y: number) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    let best = 2;
    let bestDist = Infinity;
    for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
            const xx = ix + ox;
            const yy = iy + oy;
            if (xx < 0 || yy < 0 || xx >= ART_W || yy >= ART_H) continue;
            const time = appear[yy * ART_W + xx];
            if (time >= 2) continue;
            const dist = ox * ox + oy * oy;
            if (dist < bestDist) {
                bestDist = dist;
                best = time;
            }
        }
    }
    return best < 2 ? best : 1;
};

/**
 * Lift the gold line off the logo's disc and give each line pixel the time its
 * place on the signature is uncovered, so the strokes draw the logo's own line.
 */
const buildLineArt = (logo: Uint8ClampedArray, appear: Float32Array): LineArt => {
    const index: number[] = [];
    const rgba: number[] = [];
    const times: number[] = [];
    const centre = (SCENE - 1) / 2;
    const toLogo = LOGO_PX / SCENE;

    for (let y = 0; y < SCENE; y++) {
        for (let x = 0; x < SCENE; x++) {
            if (Math.hypot(x - centre, y - centre) > centre * LINE_RADIUS) continue;
            const i = y * SCENE + x;
            const o = i * 4;
            const t = clamp((logo[o] - DISC_RED) / (GOLD_RED - DISC_RED));
            if (t < 0.02) continue;
            index.push(i);
            for (let c = 0; c < 3; c++) {
                rgba.push(clamp((logo[o + c] - (1 - t) * DISC[c]) / t, 0, 255));
            }
            rgba.push(t * logo[o + 3]);
            const lx = (x + 0.5) * toLogo - 0.5;
            const ly = (y + 0.5) * toLogo - 0.5;
            times.push(
                appearNear(
                    appear,
                    LOGO_SCALE * (lx - LOGO_CENTER[0]) + ART_CENTER[0],
                    LOGO_SCALE * (ly - LOGO_CENTER[1]) + ART_CENTER[1],
                ),
            );
        }
    }

    return {
        index: Uint32Array.from(index),
        rgba: Uint8ClampedArray.from(rgba),
        appear: Float32Array.from(times),
    };
};

const loadImage = (path: string) => {
    const image = new Image();
    image.src = asset(path);
    return image.decode().then(() => image);
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/* After the Home name has finished typing */
const BUILD_DELAY_MS = 2400;

export const Signature: FC = () => {
    const ref = useRef<HTMLElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const progressRef = useRef(0);
    const paintRef = useRef<(progress: number) => void>(() => {});

    const onFrame = useCallback((pin: number, enter: number) => {
        // Starts while the page is still arriving, so the screen is never empty.
        const progress = enter - 0.5 + pin;
        progressRef.current = progress;
        paintRef.current(progress);
    }, []);
    const reduced = useScene(ref, onFrame);
    const { t } = useLanguage();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;

        let cancelled = false;
        const logoCanvas = document.createElement("canvas");
        logoCanvas.width = SCENE;
        logoCanvas.height = SCENE;
        const logoContext = logoCanvas.getContext("2d", { willReadFrequently: true });
        const showLogo = () => {
            context.clearRect(0, 0, SCENE, SCENE);
            context.drawImage(logoCanvas, 0, 0);
        };

        const build = () => void Promise.all([loadImage("images/logo-full.webp"), loadImage("images/signature.webp")]).then(
            ([logo, signature]) => {
                if (cancelled || !logoContext) return;
                logoContext.imageSmoothingQuality = "high";
                logoContext.drawImage(logo, 0, 0, SCENE, SCENE);
                if (reduced) {
                    showLogo();
                    return;
                }

                const art = document.createElement("canvas");
                art.width = ART_W;
                art.height = ART_H;
                const artContext = art.getContext("2d", { willReadFrequently: true });
                if (!artContext) return;
                artContext.drawImage(signature, 0, 0, ART_W, ART_H);
                const appear = buildAppear(artContext.getImageData(0, 0, ART_W, ART_H).data);
                const line = buildLineArt(logoContext.getImageData(0, 0, SCENE, SCENE).data, appear);
                const frame = context.createImageData(SCENE, SCENE);

                const paint = (progress: number) => {
                    const drawn = clamp(progress / 1.2);
                    const disc = smooth(clamp((progress - 1.22) / 0.2));
                    if (disc >= 1) {
                        showLogo();
                        return;
                    }

                    const dst = frame.data;
                    for (let k = 0; k < line.index.length; k++) {
                        const o = line.index[k] * 4;
                        if (line.appear[k] <= drawn) {
                            const s = k * 4;
                            dst[o] = line.rgba[s];
                            dst[o + 1] = line.rgba[s + 1];
                            dst[o + 2] = line.rgba[s + 2];
                            dst[o + 3] = line.rgba[s + 3];
                        } else {
                            dst[o + 3] = 0;
                        }
                    }
                    context.putImageData(frame, 0, 0);
                    if (disc > 0) {
                        context.globalAlpha = disc;
                        context.drawImage(logoCanvas, 0, 0);
                        context.globalAlpha = 1;
                    }
                };

                paintRef.current = paint;
                paint(progressRef.current);
            },
        );

        /*
         * Building the line art keeps the page busy for a moment, so it waits until the name on Home has typed, or
         * until the footer comes within two screens if someone heads there sooner. The still logo needs no wait.
         */
        let timer = 0;
        let observer: IntersectionObserver | undefined;
        const start = () => {
            window.clearTimeout(timer);
            observer?.disconnect();
            if (!cancelled) build();
        };
        if (reduced) {
            start();
        } else {
            /* Counted from when the loader lifts, so its pictures and work never hold the page up */
            void pageReady.then(() => {
                if (!cancelled) timer = window.setTimeout(start, BUILD_DELAY_MS);
            });
            observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && start(), {
                rootMargin: "200% 0px",
            });
            observer.observe(canvas);
        }

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            observer?.disconnect();
            paintRef.current = () => {};
        };
    }, [reduced]);

    return (
        <footer id="brand" className={`signature${reduced ? " is-still" : ""}`} ref={ref} aria-label={t.brand}>
            <div className="stage">
                <canvas
                    ref={canvasRef}
                    width={SCENE}
                    height={SCENE}
                    role="img"
                    aria-label={t.monogram}
                />
                <p>{t.signature}</p>
            </div>
        </footer>
    );
};
