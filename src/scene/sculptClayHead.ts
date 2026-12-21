import * as THREE from "three";

const SKIN = 0xd4a06e;
const SKIN_SHADOW = 0xc48b5c;
const HAIR = 0x2a211c;
const HAIR_SOFT = 0x3a2e26;
const BEARD = 0x2c241c;
const FRAME = 0x141210;
const BROW = 0x241c16;
const LIP = 0xb56d5c;
const WHITE = 0xf3eee6;
const IRIS = 0x6a432c;
const PUPIL = 0x161210;

function clay(color: number, roughness = 0.78, metalness = 0.02) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        side: THREE.FrontSide,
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
    const geometry = new THREE.SphereGeometry(0.255, 64, 48);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
        let x = position.getX(i);
        let y = position.getY(i);
        let z = position.getZ(i);
        const length = Math.hypot(x, y, z) || 1;
        const nx = x / length;
        const ny = y / length;
        const nz = z / length;

        x *= 0.96;
        y *= 1.12;
        z *= 0.98;

        const nose = gauss(nx, ny, nz, 0, -0.04, 0.96, 0.16);
        const bridge = gauss(nx, ny, nz, 0, 0.12, 0.95, 0.1);
        const tip = gauss(nx, ny, nz, 0, -0.12, 0.99, 0.07);
        z += nose * 0.07 + bridge * 0.028 + tip * 0.038;
        x *= 1 - nose * 0.18;

        const socketL = gauss(nx, ny, nz, -0.3, 0.14, 0.9, 0.12);
        const socketR = gauss(nx, ny, nz, 0.3, 0.14, 0.9, 0.12);
        z -= (socketL + socketR) * 0.048;

        const brow =
            gauss(nx, ny, nz, 0, 0.28, 0.86, 0.26) *
            (0.55 + 0.45 * Math.max(0, 1 - Math.abs(nx) * 1.5));
        z += brow * 0.024;
        y += brow * 0.008;

        const cheekL = gauss(nx, ny, nz, -0.44, -0.06, 0.7, 0.2);
        const cheekR = gauss(nx, ny, nz, 0.44, -0.06, 0.7, 0.2);
        z += (cheekL + cheekR) * 0.026;

        const mouth = gauss(nx, ny, nz, 0, -0.34, 0.9, 0.12);
        const lips = gauss(nx, ny, nz, 0, -0.32, 0.94, 0.07);
        z -= mouth * 0.014;
        z += lips * 0.022;

        const chin = gauss(nx, ny, nz, 0, -0.64, 0.58, 0.16);
        z += chin * 0.03;
        y -= chin * 0.016;

        if (ny < -0.12 && nz > -0.15) {
            x *= 1.04;
        }
        if (nz < -0.3) {
            z *= 0.94;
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
    const outer = roundedRect(0.098, 0.066, 0.01);
    const hole = roundedRect(0.08, 0.05, 0.006);
    outer.holes.push(hole);
    return new THREE.ExtrudeGeometry(outer, {
        depth: 0.018,
        bevelEnabled: true,
        bevelThickness: 0.0025,
        bevelSize: 0.0025,
        bevelSegments: 1,
    });
}

function addEye(parent: THREE.Object3D, x: number) {
    const white = mesh(new THREE.SphereGeometry(0.04, 20, 16), clay(WHITE, 0.32));
    white.position.set(x, 0.04, 0.206);
    white.scale.set(1.08, 0.95, 0.72);
    const iris = mesh(new THREE.SphereGeometry(0.021, 16, 12), clay(IRIS, 0.38));
    iris.position.set(x, 0.04, 0.232);
    const pupil = mesh(new THREE.SphereGeometry(0.01, 12, 10), clay(PUPIL, 0.28));
    pupil.position.set(x, 0.04, 0.246);
    const highlight = mesh(
        new THREE.SphereGeometry(0.005, 8, 8),
        clay(0xffffff, 0.18),
        false
    );
    highlight.position.set(x + 0.008, 0.048, 0.254);
    parent.add(white, iris, pupil, highlight);
}

function addHairClump(
    parent: THREE.Object3D,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rx = 0,
    ry = 0,
    rz = 0
) {
    const clump = mesh(new THREE.SphereGeometry(1, 16, 12), material);
    clump.scale.set(sx, sy, sz);
    clump.position.set(x, y, z);
    clump.rotation.set(rx, ry, rz);
    parent.add(clump);
}

export function createClayHead(): THREE.Group {
    const head = new THREE.Group();
    head.name = "clay-head";

    const skin = clay(SKIN, 0.7);
    const skinShadow = clay(SKIN_SHADOW, 0.74);
    const hairMat = clay(HAIR, 0.88);
    const hairSoft = clay(HAIR_SOFT, 0.86);
    const beardMat = clay(BEARD, 0.9);
    const frameMat = clay(FRAME, 0.42);
    const browMat = clay(BROW, 0.84);

    const neck = mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 18), skin);
    neck.position.set(0, -0.28, -0.01);
    head.add(neck);

    const skull = mesh(sculptHeadGeometry(), skin);
    head.add(skull);

    addEye(head, -0.078);
    addEye(head, 0.078);

    const browL = mesh(new THREE.CapsuleGeometry(0.01, 0.062, 4, 8), browMat, false);
    browL.position.set(-0.078, 0.1, 0.222);
    browL.rotation.set(1.15, 0, 0.18);
    const browR = browL.clone();
    browR.position.x = 0.078;
    browR.rotation.z = -0.18;
    head.add(browL, browR);

    const nose = mesh(new THREE.SphereGeometry(0.034, 16, 12), skin);
    nose.scale.set(0.82, 0.95, 1.2);
    nose.position.set(0, -0.012, 0.255);
    head.add(nose);

    const earL = mesh(new THREE.SphereGeometry(0.042, 14, 12), skinShadow);
    earL.scale.set(0.42, 0.92, 0.7);
    earL.position.set(-0.242, 0.0, -0.01);
    const earR = earL.clone();
    earR.position.x = 0.242;
    head.add(earL, earR);

    const lip = mesh(new THREE.SphereGeometry(0.028, 12, 10), clay(LIP, 0.62), false);
    lip.scale.set(1.35, 0.38, 0.55);
    lip.position.set(0, -0.118, 0.228);
    head.add(lip);

    const beard = mesh(new THREE.SphereGeometry(0.205, 28, 20), beardMat);
    beard.scale.set(1.16, 0.82, 0.95);
    beard.position.set(0, -0.15, 0.035);
    head.add(beard);

    const jaw = mesh(new THREE.SphereGeometry(0.155, 20, 16), beardMat);
    jaw.scale.set(1.18, 0.74, 0.88);
    jaw.position.set(0, -0.205, 0.055);
    head.add(jaw);

    const cheekBeardL = mesh(new THREE.SphereGeometry(0.085, 14, 12), beardMat);
    cheekBeardL.scale.set(0.72, 1.12, 0.72);
    cheekBeardL.position.set(-0.15, -0.07, 0.125);
    const cheekBeardR = cheekBeardL.clone();
    cheekBeardR.position.x = 0.15;
    head.add(cheekBeardL, cheekBeardR);

    const mustache = mesh(new THREE.SphereGeometry(0.058, 14, 10), beardMat);
    mustache.scale.set(1.62, 0.4, 0.72);
    mustache.position.set(0, -0.074, 0.236);
    head.add(mustache);

    const chinBeard = mesh(new THREE.SphereGeometry(0.074, 14, 12), beardMat);
    chinBeard.scale.set(0.92, 1.08, 0.82);
    chinBeard.position.set(0, -0.235, 0.105);
    head.add(chinBeard);

    const hairCap = mesh(new THREE.SphereGeometry(0.258, 28, 20), hairMat);
    hairCap.scale.set(1.02, 0.86, 1.0);
    hairCap.position.set(0, 0.055, -0.025);
    head.add(hairCap);

    const clumps: Array<
        [number, number, number, number, number, number, number?, number?, number?]
    > = [
        [0.0, 0.235, 0.02, 0.15, 0.09, 0.13],
        [-0.11, 0.215, 0.05, 0.11, 0.075, 0.1, 0.35, 0.1, 0.55],
        [0.12, 0.205, 0.04, 0.11, 0.075, 0.1, 0.3, -0.1, -0.5],
        [-0.04, 0.23, 0.1, 0.09, 0.06, 0.08, 0.55, 0.15, 0.25],
        [0.05, 0.225, 0.09, 0.09, 0.06, 0.08, 0.5, -0.12, -0.2],
        [-0.2, 0.12, 0.02, 0.1, 0.11, 0.11, 0, 0.2, 0.5],
        [0.21, 0.12, 0.01, 0.1, 0.11, 0.11, 0, -0.2, -0.5],
        [-0.22, 0.02, -0.04, 0.09, 0.12, 0.1, 0.3, 0.3, 0.2],
        [0.23, 0.03, -0.03, 0.09, 0.12, 0.1, 0.25, -0.3, -0.2],
        [-0.16, 0.16, 0.14, 0.1, 0.08, 0.09, 0.4, 0.2, 0.3],
        [0.15, 0.17, 0.13, 0.1, 0.08, 0.09, 0.35, -0.15, -0.25],
        [0.02, 0.2, 0.14, 0.11, 0.07, 0.08, 0.5, 0, 0.1],
        [-0.08, 0.18, 0.16, 0.08, 0.07, 0.07, 0.45, 0.1, 0.2],
        [0.08, 0.19, 0.15, 0.08, 0.07, 0.07, 0.4, -0.1, -0.15],
        [-0.18, 0.06, -0.16, 0.11, 0.12, 0.1],
        [0.18, 0.07, -0.17, 0.11, 0.12, 0.1],
        [0.0, 0.1, -0.22, 0.14, 0.13, 0.1],
        [-0.1, 0.2, -0.1, 0.11, 0.09, 0.1],
        [0.11, 0.19, -0.11, 0.11, 0.09, 0.1],
        [0.0, 0.26, -0.06, 0.13, 0.08, 0.11],
        [-0.24, -0.02, 0.04, 0.07, 0.1, 0.08, 0.2, 0.4, 0.3],
        [0.24, -0.01, 0.03, 0.07, 0.1, 0.08, 0.2, -0.4, -0.3],
    ];
    clumps.forEach((clump, index) => {
        const [x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0] = clump;
        addHairClump(
            head,
            index % 3 === 0 ? hairSoft : hairMat,
            x,
            y,
            z,
            sx,
            sy,
            sz,
            rx,
            ry,
            rz
        );
    });

    const frameGeo = glassesFrame();
    const glassL = mesh(frameGeo, frameMat);
    glassL.position.set(-0.092, 0.04, 0.236);
    const glassR = mesh(frameGeo.clone(), frameMat);
    glassR.position.set(0.092, 0.04, 0.236);
    head.add(glassL, glassR);

    const bridge = mesh(new THREE.BoxGeometry(0.036, 0.012, 0.016), frameMat, false);
    bridge.position.set(0, 0.048, 0.25);
    head.add(bridge);

    const templeL = mesh(new THREE.BoxGeometry(0.014, 0.012, 0.18), frameMat, false);
    templeL.position.set(-0.178, 0.042, 0.13);
    const templeR = templeL.clone();
    templeR.position.x = 0.178;
    head.add(templeL, templeR);

    const lensMat = new THREE.MeshStandardMaterial({
        color: 0xdde6ea,
        roughness: 0.12,
        metalness: 0,
        transparent: true,
        opacity: 0.22,
        side: THREE.FrontSide,
    });
    const lensL = mesh(new THREE.PlaneGeometry(0.156, 0.096), lensMat, false);
    lensL.position.set(-0.092, 0.04, 0.256);
    const lensR = lensL.clone();
    lensR.position.x = 0.092;
    head.add(lensL, lensR);

    return head;
}
