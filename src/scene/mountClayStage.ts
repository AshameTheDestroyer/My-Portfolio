import * as THREE from "three";
import {
    disposeLoadedFigurine,
    loadPhotoFigurine,
} from "./loadPhotoFigurine";
import { createFigurine, disposeFigurine } from "./sculptFigurine";

export type ClayStageHandle = {
    setOrientation: (yawDeg: number, pitchDeg: number) => void;
    tick: (time: number, idle: boolean) => void;
    render: () => void;
    dispose: () => void;
    canvas: HTMLCanvasElement;
};

function fitCamera(camera: THREE.PerspectiveCamera, root: THREE.Object3D) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fitHeight = size.y / (2 * Math.tan(fov / 2));
    const fitWidth = size.x / (2 * Math.tan(fov / 2) * camera.aspect);
    const distance = Math.max(fitHeight, fitWidth) * 1.18;
    camera.position.set(center.x + 0.08, center.y + size.y * 0.04, center.z + distance);
    camera.lookAt(center.x, center.y + size.y * 0.02, center.z);
    camera.near = Math.max(0.05, distance / 40);
    camera.far = distance * 8;
    camera.updateProjectionMatrix();
}

export async function mountClayStage(
    canvas: HTMLCanvasElement
): Promise<ClayStageHandle> {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0.18, 1.42, 4.55);
    camera.lookAt(0.18, 1.05, 0);

    const hemi = new THREE.HemisphereLight(0xffe7cc, 0xc4a882, 0.85);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff1dc, 2.15);
    key.position.set(-2.4, 4.4, 3.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -1;
    key.shadow.radius = 4;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffe0c0, 0.7);
    fill.position.set(3.2, 1.8, 2.4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xfff6ea, 0.45);
    rim.position.set(0.4, 2.6, -3.2);
    scene.add(rim);

    const ground = new THREE.Mesh(
        new THREE.CircleGeometry(2.4, 40),
        new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.001;
    ground.receiveShadow = true;
    scene.add(ground);

    let root = new THREE.Group();
    let head: THREE.Object3D | null = null;
    let usingFallback = false;

    try {
        const loaded = await loadPhotoFigurine();
        root = loaded.root;
        head = loaded.head;
        canvas.dataset.clayModel = "clay-face-figurine";
    } catch {
        const fallback = createFigurine();
        root = fallback.root;
        head = fallback.head;
        usingFallback = true;
        canvas.dataset.clayModel = "sculpted-figurine";
    }
    scene.add(root);

    const orientation = { yaw: -10, pitch: 4 };

    const resize = () => {
        const width = Math.max(1, canvas.clientWidth);
        const height = Math.max(1, canvas.clientHeight);
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        fitCamera(camera, root);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const applyIdle = (time: number, idle: boolean) => {
        if (head == null) {
            return;
        }
        if (!idle) {
            head.rotation.y = 0;
            head.rotation.x = 0;
            return;
        }
        head.rotation.y = Math.sin(time / 1800) * 0.05;
        head.rotation.x = Math.sin(time / 2100) * 0.02;
    };

    const render = () => {
        root.rotation.y = THREE.MathUtils.degToRad(orientation.yaw);
        root.rotation.x = THREE.MathUtils.degToRad(orientation.pitch);
        renderer.render(scene, camera);
    };

    render();

    return {
        canvas,
        setOrientation(yawDeg, pitchDeg) {
            orientation.yaw = yawDeg;
            orientation.pitch = pitchDeg;
        },
        tick(time, idle) {
            applyIdle(time, idle);
            render();
        },
        render,
        dispose() {
            observer.disconnect();
            if (usingFallback) {
                disposeFigurine(root);
            } else {
                disposeLoadedFigurine(root);
            }
            ground.geometry.dispose();
            (ground.material as THREE.Material).dispose();
            renderer.dispose();
            delete canvas.dataset.clayModel;
        },
    };
}
