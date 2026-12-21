import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createClayHead } from "./sculptClayHead";

const CLAY_HEAD_ANCHOR = new THREE.Vector3(-0.318, 1.66, -0.11);

const MODEL_URL = "/models/hashem-figurine.glb";

export type LoadedFigurine = {
    root: THREE.Group;
    head: THREE.Group;
};

function inHeadRegion(x: number, y: number, z: number) {
    if (y < 1.43) {
        return false;
    }
    const dx = (x - CLAY_HEAD_ANCHOR.x) / 0.34;
    const dy = (y - CLAY_HEAD_ANCHOR.y) / 0.34;
    const dz = (z - CLAY_HEAD_ANCHOR.z) / 0.32;
    const inSkull = dx * dx + dy * dy + dz * dz < 1.22;
    const hood = y < 1.52 && z < -0.18;
    return inSkull && !hood;
}

function clipHead(mesh: THREE.Mesh) {
    const geometry = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry.clone();
    const position = geometry.getAttribute("position");
    const keep: number[] = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    mesh.updateMatrixWorld(true);

    for (let i = 0; i < position.count; i += 3) {
        a.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
        b.fromBufferAttribute(position, i + 1).applyMatrix4(mesh.matrixWorld);
        c.fromBufferAttribute(position, i + 2).applyMatrix4(mesh.matrixWorld);
        const x = (a.x + b.x + c.x) / 3;
        const y = (a.y + b.y + c.y) / 3;
        const z = (a.z + b.z + c.z) / 3;
        if (!inHeadRegion(x, y, z)) {
            keep.push(i, i + 1, i + 2);
        }
    }

    const next = new THREE.BufferGeometry();
    for (const name of Object.keys(geometry.attributes)) {
        const attr = geometry.getAttribute(name);
        const itemSize = attr.itemSize;
        const ArrayType = attr.array.constructor as new (
            length: number
        ) => typeof attr.array;
        const array = new ArrayType(keep.length * itemSize);
        const interleaved =
            attr instanceof THREE.InterleavedBufferAttribute ? attr : null;
        for (let i = 0; i < keep.length; i += 1) {
            const src = keep[i];
            for (let k = 0; k < itemSize; k += 1) {
                array[i * itemSize + k] = interleaved
                    ? interleaved.data.array[
                          src * interleaved.data.stride + interleaved.offset + k
                      ]
                    : attr.array[src * itemSize + k];
            }
        }
        next.setAttribute(
            name,
            new THREE.BufferAttribute(array, itemSize, attr.normalized)
        );
    }
    next.computeVertexNormals();
    if (geometry !== mesh.geometry) {
        geometry.dispose();
    }
    mesh.geometry.dispose();
    mesh.geometry = next;
}

function prepareMaterial(material: THREE.Material) {
    material.side = THREE.FrontSide;
    material.needsUpdate = true;
    if (material instanceof THREE.MeshStandardMaterial) {
        material.roughness = Math.max(material.roughness, 0.62);
        material.metalness = 0.02;
    }
}

export async function loadPhotoFigurine(): Promise<LoadedFigurine> {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_URL);
    const source = gltf.scene;
    source.updateMatrixWorld(true);

    const body = new THREE.Group();
    body.name = "photo-figurine-body";

    source.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) {
            return;
        }
        const material = Array.isArray(object.material)
            ? object.material[0]
            : object.material;
        const name = material?.name ?? "";
        const clone = object.clone();
        clone.geometry = object.geometry.clone();
        const cloneMaterial = (item: THREE.Material) => {
            const next = item.clone();
            if (
                next instanceof THREE.MeshStandardMaterial &&
                next.map != null
            ) {
                next.map = next.map.clone();
                next.map.needsUpdate = true;
            }
            return next;
        };
        if (Array.isArray(object.material)) {
            clone.material = object.material.map(cloneMaterial);
        } else {
            clone.material = cloneMaterial(object.material);
        }
        clone.matrix.copy(object.matrixWorld);
        clone.matrix.decompose(clone.position, clone.quaternion, clone.scale);
        clone.castShadow = true;
        clone.receiveShadow = true;

        const mats = Array.isArray(clone.material)
            ? clone.material
            : [clone.material];
        for (const mat of mats) {
            prepareMaterial(mat);
        }

        if (name !== "PalettePhoto" && name !== "PaletteEdge") {
            clipHead(clone);
        }
        body.add(clone);
    });

    const head = createClayHead();
    head.position.copy(CLAY_HEAD_ANCHOR);
    head.position.y -= 0.02;
    head.position.z += 0.02;

    const root = new THREE.Group();
    root.name = "photo-figurine";
    root.add(body);
    root.add(head);
    root.userData.kind = "clay-face-figurine";

    source.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) {
            return;
        }
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
        for (const material of materials) {
            if (
                material instanceof THREE.MeshStandardMaterial &&
                material.map
            ) {
                material.map.dispose();
            }
            material.dispose();
        }
    });

    return { root, head };
}

export function disposeLoadedFigurine(root: THREE.Object3D) {
    root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) {
            return;
        }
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
