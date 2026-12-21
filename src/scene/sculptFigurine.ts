import * as THREE from "three";

export type FigurineRig = {
    root: THREE.Group;
    hips: THREE.Group;
    spine: THREE.Group;
    head: THREE.Group;
    leftArm: THREE.Group;
    rightArm: THREE.Group;
};

const SKIN = 0xd2a07c;
const HAIR = 0x2a211c;
const BEARD = 0x2c241f;
const HOODIE = 0x215c49;
const HOODIE_DARK = 0x184536;
const PANTS = 0x9a958c;
const SHOE = 0x1c1a18;
const FRAME = 0x171412;
const BASE = 0x1a1917;
const LAPTOP = 0x8d8d8b;
const PACK = 0x2a2826;
const POCKET = 0x8b8680;
const BOOK = 0x2b4c7c;
const WOOD = 0xc4a16c;

function clay(color: number, roughness = 0.78, metalness = 0.02) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
    });
}

function mesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    cast = true
) {
    const item = new THREE.Mesh(geometry, material);
    item.castShadow = cast;
    item.receiveShadow = true;
    return item;
}

function gauss(
    x: number,
    y: number,
    z: number,
    cx: number,
    cy: number,
    cz: number,
    sigma: number
) {
    const d2 = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
    return Math.exp(-d2 / (2 * sigma * sigma));
}

function sculptHeadGeometry() {
    const geometry = new THREE.SphereGeometry(0.34, 72, 56);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
        let x = position.getX(i);
        let y = position.getY(i);
        let z = position.getZ(i);
        const length = Math.hypot(x, y, z) || 1;
        const nx = x / length;
        const ny = y / length;
        const nz = z / length;

        x *= 0.94;
        y *= 1.08;
        z *= 0.98;

        const nose = gauss(nx, ny, nz, 0, -0.06, 0.96, 0.15);
        const noseBridge = gauss(nx, ny, nz, 0, 0.1, 0.95, 0.1);
        const tip = gauss(nx, ny, nz, 0, -0.12, 0.98, 0.07);
        z += nose * 0.09 + noseBridge * 0.035 + tip * 0.045;
        x *= 1 - nose * 0.22;

        const socketL = gauss(nx, ny, nz, -0.3, 0.12, 0.9, 0.13);
        const socketR = gauss(nx, ny, nz, 0.3, 0.12, 0.9, 0.13);
        z -= (socketL + socketR) * 0.055;

        const brow =
            gauss(nx, ny, nz, 0, 0.26, 0.86, 0.28) *
            (0.55 + 0.45 * Math.max(0, 1 - Math.abs(nx) * 1.4));
        z += brow * 0.028;
        y += brow * 0.01;

        const cheekL = gauss(nx, ny, nz, -0.42, -0.08, 0.72, 0.2);
        const cheekR = gauss(nx, ny, nz, 0.42, -0.08, 0.72, 0.2);
        z += (cheekL + cheekR) * 0.03;
        x += (cheekR - cheekL) * 0.012;

        const mouth = gauss(nx, ny, nz, 0, -0.34, 0.9, 0.12);
        const lips = gauss(nx, ny, nz, 0, -0.32, 0.94, 0.07);
        z -= mouth * 0.018;
        z += lips * 0.028;

        const chin = gauss(nx, ny, nz, 0, -0.62, 0.62, 0.16);
        z += chin * 0.04;
        y -= chin * 0.02;

        if (ny < -0.15 && nz > -0.2) {
            x *= 1.05;
        }
        if (nz < -0.35) {
            z *= 0.92;
        }

        position.setXYZ(i, x, y, z);
    }
    geometry.computeVertexNormals();
    return geometry;
}

function sculptCap(
    radius: number,
    keep: (nx: number, ny: number, nz: number) => number,
    inflate: number
) {
    const geometry = new THREE.SphereGeometry(radius, 48, 36);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
        let x = position.getX(i);
        let y = position.getY(i);
        let z = position.getZ(i);
        const length = Math.hypot(x, y, z) || 1;
        const nx = x / length;
        const ny = y / length;
        const nz = z / length;
        const amount = keep(nx, ny, nz);
        const wave =
            0.012 * Math.sin(nx * 9 + ny * 6) + 0.01 * Math.cos(nz * 8 - ny * 5);
        const scale = 1 + (inflate + wave) * amount;
        if (amount < 0.04) {
            x *= 0.18;
            y = Math.min(y, 0.02);
            z = -Math.abs(z) * 0.22;
        } else {
            x *= scale;
            y *= scale * (ny > 0.2 ? 1.04 : 1);
            z *= scale;
        }
        position.setXYZ(i, x, y, z);
    }
    geometry.computeVertexNormals();
    return geometry;
}

function roundedRect(hw: number, hh: number, radius: number) {
    const shape = new THREE.Shape();
    const r = Math.min(radius, hw, hh);
    shape.moveTo(-hw + r, -hh);
    shape.lineTo(hw - r, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    shape.lineTo(hw, hh - r);
    shape.quadraticCurveTo(hw, hh, hw - r, hh);
    shape.lineTo(-hw + r, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    shape.lineTo(-hw, -hh + r);
    shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return shape;
}

function glassesFrame() {
    const outer = roundedRect(0.105, 0.078, 0.028);
    const hole = roundedRect(0.082, 0.056, 0.02);
    outer.holes.push(hole);
    return new THREE.ExtrudeGeometry(outer, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 1,
    });
}

function hoodieLathe() {
    const points = [
        new THREE.Vector2(0.2, 0),
        new THREE.Vector2(0.34, 0.03),
        new THREE.Vector2(0.4, 0.12),
        new THREE.Vector2(0.42, 0.32),
        new THREE.Vector2(0.4, 0.52),
        new THREE.Vector2(0.34, 0.66),
        new THREE.Vector2(0.22, 0.74),
        new THREE.Vector2(0.14, 0.78),
    ];
    return new THREE.LatheGeometry(points, 36);
}

function bookTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (ctx == null) {
        return null;
    }
    ctx.fillStyle = "#2b4c7c";
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 64px serif";
    ctx.textAlign = "center";
    ctx.fillText("MATH", 128, 180);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function addEye(parent: THREE.Object3D, x: number) {
    const white = mesh(
        new THREE.SphereGeometry(0.048, 20, 16),
        clay(0xf4efe6, 0.35)
    );
    white.position.set(x, 0.045, 0.268);
    white.scale.set(1, 0.92, 0.7);
    const iris = mesh(
        new THREE.SphereGeometry(0.026, 16, 12),
        clay(0x5a3b28, 0.4)
    );
    iris.position.set(x, 0.045, 0.3);
    const pupil = mesh(
        new THREE.SphereGeometry(0.013, 12, 10),
        clay(0x141210, 0.3)
    );
    pupil.position.set(x, 0.045, 0.318);
    const highlight = mesh(
        new THREE.SphereGeometry(0.006, 8, 8),
        clay(0xffffff, 0.2),
        false
    );
    highlight.position.set(x + 0.01, 0.056, 0.328);
    parent.add(white, iris, pupil, highlight);
}

function addHand(parent: THREE.Object3D, side: 1 | -1) {
    const palm = mesh(new THREE.SphereGeometry(0.055, 16, 12), clay(SKIN, 0.7));
    palm.scale.set(1.15, 0.7, 0.9);
    parent.add(palm);
    for (let i = 0; i < 4; i += 1) {
        const finger = mesh(
            new THREE.CapsuleGeometry(0.012, 0.045, 4, 8),
            clay(SKIN, 0.7)
        );
        finger.position.set(side * (-0.03 + i * 0.02), -0.01, 0.045);
        finger.rotation.x = 1.15;
        parent.add(finger);
    }
    const thumb = mesh(
        new THREE.CapsuleGeometry(0.013, 0.035, 4, 8),
        clay(SKIN, 0.7)
    );
    thumb.position.set(side * 0.05, 0.01, 0.02);
    thumb.rotation.z = side * 0.8;
    parent.add(thumb);
}

export function createFigurine(): FigurineRig {
    const root = new THREE.Group();
    const hips = new THREE.Group();
    const spine = new THREE.Group();
    const head = new THREE.Group();
    const leftArm = new THREE.Group();
    const rightArm = new THREE.Group();

    const skin = clay(SKIN, 0.72);
    const hairMat = clay(HAIR, 0.86);
    const beardMat = clay(BEARD, 0.88);
    const hoodie = clay(HOODIE, 0.9);
    const hoodieDark = clay(HOODIE_DARK, 0.92);
    const pants = clay(PANTS, 0.88);
    const shoe = clay(SHOE, 0.7);
    const frameMat = clay(FRAME, 0.45);
    const baseMat = clay(BASE, 0.42, 0.08);

    const base = mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.09, 48), baseMat);
    base.position.y = 0.045;
    root.add(base);

    hips.position.y = 0.09;
    root.add(hips);

    const leftLeg = mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), pants);
    leftLeg.position.set(-0.15, 0.34, 0.02);
    const rightLeg = mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 14), pants);
    rightLeg.position.set(0.15, 0.34, 0.02);
    hips.add(leftLeg, rightLeg);

    const leftShoe = mesh(new THREE.SphereGeometry(0.12, 18, 14), shoe);
    leftShoe.scale.set(1.05, 0.55, 1.45);
    leftShoe.position.set(-0.15, 0.07, 0.08);
    const rightShoe = leftShoe.clone();
    rightShoe.position.x = 0.15;
    hips.add(leftShoe, rightShoe);

    spine.position.y = 0.58;
    hips.add(spine);

    const torso = mesh(hoodieLathe(), hoodie);
    torso.position.y = 0.02;
    spine.add(torso);

    const hem = mesh(new THREE.TorusGeometry(0.36, 0.035, 10, 28), hoodieDark);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.04;
    spine.add(hem);

    const pocket = mesh(new THREE.SphereGeometry(0.16, 18, 12), hoodieDark);
    pocket.scale.set(1.35, 0.7, 0.45);
    pocket.position.set(0, 0.22, 0.3);
    spine.add(pocket);

    const hood = mesh(new THREE.SphereGeometry(0.28, 24, 18), hoodie);
    hood.scale.set(1.15, 0.85, 0.7);
    hood.position.set(0, 0.78, -0.16);
    spine.add(hood);

    const stringMat = clay(0x2a2622, 0.7);
    const stringL = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), stringMat);
    stringL.position.set(-0.05, 0.58, 0.3);
    const stringR = stringL.clone();
    stringR.position.x = 0.05;
    spine.add(stringL, stringR);

    const swoosh = mesh(
        new THREE.TorusGeometry(0.045, 0.008, 8, 16, Math.PI * 1.1),
        clay(0xf2eee6, 0.5),
        false
    );
    swoosh.position.set(-0.16, 0.48, 0.34);
    swoosh.rotation.set(0.4, 0.5, 0.8);
    spine.add(swoosh);

    leftArm.position.set(-0.4, 0.58, 0.04);
    rightArm.position.set(0.4, 0.58, 0.04);
    spine.add(leftArm, rightArm);

    const leftUpper = mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 12), hoodie);
    leftUpper.rotation.z = 0.55;
    leftUpper.rotation.x = 0.85;
    leftUpper.position.set(-0.06, -0.12, 0.14);
    leftArm.add(leftUpper);
    const leftCuff = mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 16), hoodieDark);
    leftCuff.position.set(-0.08, -0.28, 0.32);
    leftCuff.rotation.x = 1.1;
    leftArm.add(leftCuff);
    const leftHand = new THREE.Group();
    leftHand.position.set(-0.06, -0.32, 0.4);
    leftHand.rotation.x = -0.4;
    addHand(leftHand, -1);
    leftArm.add(leftHand);

    const rightUpper = mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 12), hoodie);
    rightUpper.rotation.z = -0.55;
    rightUpper.rotation.x = 0.85;
    rightUpper.position.set(0.06, -0.12, 0.14);
    rightArm.add(rightUpper);
    const rightCuff = leftCuff.clone();
    rightCuff.position.set(0.08, -0.28, 0.32);
    rightArm.add(rightCuff);
    const rightHand = new THREE.Group();
    rightHand.position.set(0.08, -0.34, 0.38);
    rightHand.rotation.x = -0.2;
    addHand(rightHand, 1);
    rightArm.add(rightHand);

    const laptop = new THREE.Group();
    laptop.position.set(0.02, 0.22, 0.48);
    laptop.rotation.x = -0.18;
    spine.add(laptop);
    const keyboard = mesh(
        new THREE.BoxGeometry(0.52, 0.028, 0.34),
        clay(LAPTOP, 0.45, 0.12)
    );
    laptop.add(keyboard);
    const lid = mesh(
        new THREE.BoxGeometry(0.52, 0.34, 0.02),
        clay(LAPTOP, 0.42, 0.14)
    );
    lid.position.set(0, 0.17, -0.16);
    lid.rotation.x = -0.35;
    laptop.add(lid);
    const logo = mesh(
        new THREE.CircleGeometry(0.035, 20),
        clay(0x5c5c5a, 0.4),
        false
    );
    logo.position.set(0, 0.17, -0.148);
    logo.rotation.x = -0.35;
    laptop.add(logo);
    const screen = mesh(
        new THREE.PlaneGeometry(0.46, 0.28),
        clay(0x2a3138, 0.35),
        false
    );
    screen.position.set(0, 0.17, -0.148);
    screen.rotation.x = Math.PI - 0.35;
    laptop.add(screen);

    head.position.set(0, 0.92, 0.02);
    spine.add(head);

    const neck = mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 16), skin);
    neck.position.y = -0.22;
    head.add(neck);

    const skull = mesh(sculptHeadGeometry(), skin);
    head.add(skull);

    addEye(head, -0.1);
    addEye(head, 0.1);

    const browL = mesh(new THREE.CapsuleGeometry(0.012, 0.07, 4, 8), hairMat, false);
    browL.position.set(-0.1, 0.12, 0.3);
    browL.rotation.z = 0.15;
    browL.rotation.x = 1.2;
    const browR = browL.clone();
    browR.position.x = 0.1;
    browR.rotation.z = -0.15;
    head.add(browL, browR);

    const nose = mesh(new THREE.SphereGeometry(0.045, 16, 12), skin);
    nose.scale.set(0.85, 0.9, 1.15);
    nose.position.set(0, -0.02, 0.34);
    head.add(nose);

    const earL = mesh(new THREE.SphereGeometry(0.055, 14, 12), skin);
    earL.scale.set(0.45, 0.9, 0.7);
    earL.position.set(-0.32, 0.0, 0.0);
    const earR = earL.clone();
    earR.position.x = 0.32;
    head.add(earL, earR);

    const hair = mesh(
        sculptCap(
            0.355,
            (_nx, ny, nz) => {
                if (ny > 0.18) return 1;
                if (nz < -0.05 && ny > -0.35) return 0.95;
                if (Math.abs(_nx) > 0.55 && ny > -0.15) return 0.8;
                return 0;
            },
            0.1
        ),
        hairMat
    );
    hair.position.y = 0.04;
    head.add(hair);

    const lockPositions: Array<[number, number, number, number]> = [
        [-0.22, 0.18, 0.08, 0.1],
        [0.24, 0.16, 0.06, 0.11],
        [-0.28, 0.02, -0.04, 0.09],
        [0.3, 0.04, -0.02, 0.1],
        [0.02, 0.28, 0.12, 0.12],
        [-0.08, 0.22, 0.2, 0.09],
        [0.12, 0.24, 0.18, 0.085],
        [-0.18, 0.08, -0.22, 0.11],
        [0.16, 0.1, -0.24, 0.12],
        [0.0, 0.12, -0.28, 0.13],
    ];
    for (const [x, y, z, r] of lockPositions) {
        const lock = mesh(new THREE.SphereGeometry(r, 14, 12), hairMat);
        lock.scale.set(1.15, 0.85, 1);
        lock.position.set(x, y, z);
        head.add(lock);
    }

    const beard = mesh(
        sculptCap(
            0.33,
            (nx, ny, nz) => {
                if (ny < -0.18 && nz > 0.05) return 1;
                if (ny < -0.05 && Math.abs(nx) > 0.45 && nz > 0.15) return 0.85;
                if (ny < -0.42) return 0.9;
                return 0;
            },
            0.06
        ),
        beardMat
    );
    beard.position.set(0, -0.02, 0.02);
    head.add(beard);

    const mustache = mesh(new THREE.SphereGeometry(0.07, 14, 10), beardMat);
    mustache.scale.set(1.5, 0.45, 0.7);
    mustache.position.set(0, -0.1, 0.3);
    head.add(mustache);

    const frameGeo = glassesFrame();
    const glassL = mesh(frameGeo, frameMat);
    glassL.position.set(-0.115, 0.045, 0.31);
    const glassR = mesh(frameGeo.clone(), frameMat);
    glassR.position.set(0.115, 0.045, 0.31);
    head.add(glassL, glassR);
    const bridge = mesh(new THREE.BoxGeometry(0.05, 0.016, 0.02), frameMat, false);
    bridge.position.set(0, 0.055, 0.325);
    head.add(bridge);
    const templeL = mesh(new THREE.BoxGeometry(0.018, 0.014, 0.22), frameMat, false);
    templeL.position.set(-0.22, 0.05, 0.18);
    const templeR = templeL.clone();
    templeR.position.x = 0.22;
    head.add(templeL, templeR);
    const lensMat = new THREE.MeshStandardMaterial({
        color: 0xdde6ea,
        roughness: 0.12,
        metalness: 0,
        transparent: true,
        opacity: 0.28,
    });
    const lensL = mesh(new THREE.CircleGeometry(0.078, 24), lensMat, false);
    lensL.scale.set(1.15, 0.82, 1);
    lensL.position.set(-0.115, 0.045, 0.338);
    const lensR = lensL.clone();
    lensR.position.x = 0.115;
    head.add(lensL, lensR);

    const pack = new THREE.Group();
    pack.position.set(0.92, 0.09, -0.08);
    root.add(pack);
    const packBody = mesh(new THREE.SphereGeometry(0.32, 22, 16), clay(PACK, 0.94));
    packBody.scale.set(0.85, 1.15, 0.62);
    packBody.position.y = 0.38;
    pack.add(packBody);
    const packPocket = mesh(
        new THREE.SphereGeometry(0.2, 18, 12),
        clay(POCKET, 0.92)
    );
    packPocket.scale.set(1.05, 0.7, 0.4);
    packPocket.position.set(0, 0.24, 0.2);
    pack.add(packPocket);
    const handle = mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 16, Math.PI), clay(PACK, 0.9));
    handle.position.set(0, 0.74, 0);
    pack.add(handle);
    const strapL = mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 18, Math.PI), clay(PACK, 0.9));
    strapL.position.set(-0.12, 0.42, -0.12);
    strapL.rotation.y = 0.4;
    const strapR = strapL.clone();
    strapR.position.x = 0.12;
    strapR.rotation.y = -0.4;
    pack.add(strapL, strapR);

    const bookMap = bookTexture();
    const bookMat = new THREE.MeshStandardMaterial({
        color: BOOK,
        roughness: 0.7,
        map: bookMap ?? undefined,
    });
    const book = mesh(new THREE.BoxGeometry(0.28, 0.38, 0.05), bookMat);
    book.position.set(0.78, 0.28, 0.32);
    book.rotation.set(0.08, -0.35, 0.04);
    root.add(book);

    const palette = new THREE.Group();
    palette.position.set(1.12, 0.05, 0.42);
    palette.rotation.x = -Math.PI / 2;
    root.add(palette);
    const board = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 28), clay(WOOD, 0.7));
    palette.add(board);
    const thumb = mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16), clay(WOOD, 0.7), false);
    thumb.position.set(-0.08, 0.02, 0.06);
    thumb.rotation.x = Math.PI / 2;
    palette.add(thumb);
    const dabs = [0x2f6b4f, 0xc45c3e, 0xd8b04a, 0x3d6ea8, 0x6b3d6e, 0xe8dcc8, 0x3f342c];
    dabs.forEach((color, index) => {
        const angle = (index / dabs.length) * Math.PI * 1.5 - 0.4;
        const dab = mesh(
            new THREE.SphereGeometry(0.028, 10, 8),
            clay(color, 0.55),
            false
        );
        dab.scale.y = 0.45;
        dab.position.set(Math.cos(angle) * 0.11, 0.018, Math.sin(angle) * 0.11);
        palette.add(dab);
    });

    root.userData.kind = "sculpted-figurine";
    return { root, hips, spine, head, leftArm, rightArm };
}

export function disposeFigurine(root: THREE.Object3D) {
    root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
        for (const material of materials) {
            if ("map" in material && material.map) {
                material.map.dispose();
            }
            material.dispose();
        }
    });
}
