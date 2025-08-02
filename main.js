import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

camera.position.set(0, 1.6, 5);
camera.lookAt(0, 1.6, 0);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(10, 10, 10);
scene.add(pointLight);

// --- Gallery Geometry (Simplified) ---
const textureLoader = new THREE.TextureLoader();
const floorTexture = textureLoader.load('assets/textures/wood_floor.jpg');
const wallTexture = textureLoader.load('assets/textures/concrete_wall.jpg');

// Floor
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ map: floorTexture })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// Walls
const wall1 = new THREE.Mesh(
    new THREE.BoxGeometry(20, 10, 0.5),
    new THREE.MeshStandardMaterial({ map: wallTexture })
);
wall1.position.set(0, 5, -10);
scene.add(wall1);

// --- Artwork Data ---
const artworks = [
    {
        title: 'The Starry Night',
        artist: 'Vincent van Gogh',
        description: 'A famous oil painting by the Dutch Post-Impressionist painter.',
        image: 'assets/artwork/starry_night.jpg',
        position: new THREE.Vector3(-5, 3, -9.7)
    },
    {
        title: 'Mona Lisa',
        artist: 'Leonardo da Vinci',
        description: 'A half-length portrait painting by the Italian artist.',
        image: 'assets/artwork/mona_lisa.jpg',
        position: new THREE.Vector3(0, 3, -9.7)
    },
];

// --- Artwork Creation ---
const artworksGroup = new THREE.Group();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let highlightedArtwork = null;

artworks.forEach(data => {
    const texture = textureLoader.load(data.image);
    const material = new THREE.MeshStandardMaterial({ map: texture });
    const geometry = new THREE.PlaneGeometry(3, 4); // Adjust size as needed

    const artworkMesh = new THREE.Mesh(geometry, material);
    artworkMesh.position.copy(data.position);
    artworkMesh.userData = data; // Store data for interaction
    artworksGroup.add(artworkMesh);
});
scene.add(artworksGroup);

// --- Controls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;

// --- Interaction (Raycasting) ---
function onPointerMove(event) {
    if (highlightedArtwork) {
        highlightedArtwork.material.emissive.set(0x000000);
        highlightedArtwork = null;
    }

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(artworksGroup.children);

    if (intersects.length > 0) {
        const firstIntersect = intersects[0].object;
        firstIntersect.material.emissive.set(0x222222);
        highlightedArtwork = firstIntersect;
        
        const data = firstIntersect.userData;
        const infoPanel = document.getElementById('info-panel');
        document.getElementById('art-title').textContent = data.title;
        document.getElementById('art-artist').textContent = data.artist;
        document.getElementById('art-description').textContent = data.description;
        infoPanel.classList.remove('hidden');
    } else {
        document.getElementById('info-panel').classList.add('hidden');
    }
}

window.addEventListener('pointermove', onPointerMove);

// --- Animation Loop ---
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// --- Window Resize Handling ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
