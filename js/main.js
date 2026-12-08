/**
 * 基础体验版主程序：只保留简单的经典绿金粒子树与点击聚散功能，
 * 不包含高颜值限定材质、AI 手势、20 张照片墙与高清导出代码。
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LITE_CONFIG } from './config.js';

let mode = 'TREE'; // 'TREE' | 'SCATTER'
let userDragging = false;

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x081118);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 2, 48);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
container.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.75));
const keyLight = new THREE.DirectionalLight(0xfff0cc, 1.2);
keyLight.position.set(20, 30, 30);
scene.add(keyLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 18;
controls.maxDistance = 90;
controls.target.set(0, 1, 0);
controls.addEventListener('start', () => { userDragging = true; });
controls.addEventListener('end', () => { userDragging = false; });

const treeGroup = new THREE.Group();
scene.add(treeGroup);

// 基础粒子：数量较少、简单基础材质（无高光炫彩/丝绒/辉光后期）
const boxGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
const sphereGeo = new THREE.SphereGeometry(0.42, 12, 12);
const greenMat = new THREE.MeshStandardMaterial({ color: 0x1b6e44, roughness: 0.75 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b35b, roughness: 0.4, metalness: 0.4 });

const greenCount = Math.floor(LITE_CONFIG.particleCount * 0.72);
const goldCount = LITE_CONFIG.particleCount - greenCount;
const greenMesh = new THREE.InstancedMesh(boxGeo, greenMat, greenCount);
const goldMesh = new THREE.InstancedMesh(sphereGeo, goldMat, goldCount);
treeGroup.add(greenMesh, goldMesh);

const particles = [];
const dummy = new THREE.Object3D();

function initParticles(instanced, count) {
    const h = LITE_CONFIG.treeHeight;
    for (let i = 0; i < count; i++) {
        const t = Math.pow(Math.random(), 0.85);
        const y = t * h - h / 2;
        const rMax = Math.max(LITE_CONFIG.treeRadius * (1 - t), 0.4);
        const ang = Math.random() * Math.PI * 2;
        const r = rMax * (0.65 + Math.random() * 0.4);

        const posTree = new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r);
        const sr = 8 + Math.random() * 14;
        const st = Math.random() * Math.PI * 2;
        const sp = Math.acos(2 * Math.random() - 1);
        const posScatter = new THREE.Vector3(
            sr * Math.sin(sp) * Math.cos(st),
            sr * Math.sin(sp) * Math.sin(st),
            sr * Math.cos(sp)
        );

        particles.push({
            instanced,
            index: i,
            pos: posTree.clone(),
            posTree,
            posScatter,
            scale: 0.45 + Math.random() * 0.45,
            rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        });
    }
}

initParticles(greenMesh, greenCount);
initParticles(goldMesh, goldCount);

// 简单树顶小星星
const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.1, 0),
    new THREE.MeshStandardMaterial({ color: 0xffe088, emissive: 0x664400 })
);
star.position.set(0, LITE_CONFIG.treeHeight / 2 + 1.1, 0);
treeGroup.add(star);

// 1 张体验占位照片卡（不可自定义上传）
const demoCard = createDemoCard();
treeGroup.add(demoCard);

function createDemoCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#132633';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffd88a';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.fillStyle = '#ffd88a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('体验示例相框', 128, 110);
    ctx.fillStyle = '#cde8dc';
    ctx.font = '15px sans-serif';
    ctx.fillText('完整版可放 20 张照片', 128, 148);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 2.2),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    mesh.position.set(4.2, 0, 3.8);
    mesh.lookAt(0, 0, 0);
    mesh.rotateY(Math.PI);
    return mesh;
}

// UI 事件
const btnTree = document.getElementById('btn-tree');
const btnScatter = document.getElementById('btn-scatter');
const modal = document.getElementById('upsell-modal');
const triggerHint = document.getElementById('modal-trigger-hint');
document.getElementById('contact-text').textContent = LITE_CONFIG.contactText;

btnTree.addEventListener('click', () => {
    mode = 'TREE';
    btnTree.classList.add('is-active');
    btnScatter.classList.remove('is-active');
});

btnScatter.addEventListener('click', () => {
    mode = 'SCATTER';
    btnScatter.classList.add('is-active');
    btnTree.classList.remove('is-active');
});

function openUpsell(featureText = '') {
    triggerHint.textContent = featureText ? `你点击了「${featureText}」` : '';
    modal.hidden = false;
}

document.getElementById('btn-upgrade').addEventListener('click', () => openUpsell());
document.querySelectorAll('.sub-lock-btn').forEach((btn) => {
    btn.addEventListener('click', () => openUpsell(btn.dataset.feature));
});
document.getElementById('btn-close-modal').addEventListener('click', () => {
    modal.hidden = true;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.1);
    const k = 1 - Math.exp(-3.5 * dt);

    if (!userDragging) {
        treeGroup.rotation.y += (mode === 'TREE' ? 0.3 : 0.12) * dt;
    }

    for (const p of particles) {
        const target = mode === 'TREE' ? p.posTree : p.posScatter;
        p.pos.lerp(target, k);
        dummy.position.copy(p.pos);
        dummy.rotation.copy(p.rot);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        p.instanced.setMatrixAt(p.index, dummy.matrix);
    }
    greenMesh.instanceMatrix.needsUpdate = true;
    goldMesh.instanceMatrix.needsUpdate = true;

    controls.update();
    renderer.render(scene, camera);
}

animate();
