(() => {
const canvas = document.getElementById('bg-canvas');
if (!window.THREE) {
  console.warn('Three.js failed to load — 3D background disabled.');
  return;
}
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: window.devicePixelRatio < 2,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070d1a, 0.035);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 0, 14);

// ----- Lights -----
const ambient = new THREE.AmbientLight(0x8ea3c4, 0.55);
scene.add(ambient);

const keyLight = new THREE.PointLight(0xe8c77a, 2.2, 50, 2);
keyLight.position.set(6, 4, 8);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0x5b86e5, 1.6, 60, 2);
rimLight.position.set(-8, -3, 6);
scene.add(rimLight);

// ----- Material presets -----
const goldSolid = new THREE.MeshStandardMaterial({
  color: 0xc9a24a,
  metalness: 0.95,
  roughness: 0.22,
  emissive: 0x3a2a0a,
  emissiveIntensity: 0.35
});

const goldWire = new THREE.LineBasicMaterial({
  color: 0xc9a24a,
  transparent: true,
  opacity: 0.55
});

const softWire = new THREE.LineBasicMaterial({
  color: 0x6c88b8,
  transparent: true,
  opacity: 0.35
});

// ----- Floating shapes group -----
const shapes = new THREE.Group();
scene.add(shapes);

function addWireShape(geometry, material, pos, scale = 1) {
  const wireGeo = new THREE.EdgesGeometry(geometry, 20);
  const line = new THREE.LineSegments(wireGeo, material);
  line.position.set(...pos);
  line.scale.setScalar(scale);
  line.userData.rotSpeed = {
    x: (Math.random() - 0.5) * 0.002,
    y: (Math.random() - 0.5) * 0.003,
    z: (Math.random() - 0.5) * 0.0015
  };
  line.userData.floatSpeed = 0.4 + Math.random() * 0.6;
  line.userData.floatAmp = 0.15 + Math.random() * 0.35;
  line.userData.basePos = line.position.clone();
  shapes.add(line);
  return line;
}

function addSolidShape(geometry, material, pos, scale = 1) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos);
  mesh.scale.setScalar(scale);
  mesh.userData.rotSpeed = {
    x: (Math.random() - 0.5) * 0.003,
    y: (Math.random() - 0.5) * 0.004,
    z: (Math.random() - 0.5) * 0.002
  };
  mesh.userData.floatSpeed = 0.3 + Math.random() * 0.5;
  mesh.userData.floatAmp = 0.2 + Math.random() * 0.3;
  mesh.userData.basePos = mesh.position.clone();
  shapes.add(mesh);
  return mesh;
}

// Signature centerpiece — large wireframe icosahedron
const centerGeo = new THREE.IcosahedronGeometry(3.2, 1);
addWireShape(centerGeo, goldWire, [6, 0.5, -2], 1);

// Mid-size solid dodecahedron
const solidGeo = new THREE.DodecahedronGeometry(0.9, 0);
addSolidShape(solidGeo, goldSolid.clone(), [8.5, -2.8, 1.5], 1);

// Additional floating wireframes
addWireShape(new THREE.OctahedronGeometry(1.2, 0), goldWire.clone(), [-7, 3, -4], 1);
addWireShape(new THREE.TetrahedronGeometry(1, 0), softWire.clone(), [-5, -4, 2], 1);
addWireShape(new THREE.IcosahedronGeometry(0.8, 0), goldWire.clone(), [10, 3.5, -6], 1);
addWireShape(new THREE.DodecahedronGeometry(0.7, 0), softWire.clone(), [-9, 0, -3], 1);
addWireShape(new THREE.OctahedronGeometry(0.5, 0), goldWire.clone(), [3, -4, 3], 1);
addWireShape(new THREE.TetrahedronGeometry(0.6, 0), softWire.clone(), [-3, 4.5, -1], 1);

// A small solid accent shape
addSolidShape(
  new THREE.IcosahedronGeometry(0.35, 0),
  new THREE.MeshStandardMaterial({
    color: 0xe8c77a,
    metalness: 0.9,
    roughness: 0.15,
    emissive: 0x5c4414,
    emissiveIntensity: 0.5
  }),
  [-6.5, -1.5, 3],
  1
);

// ----- Particles -----
const particleCount = prefersReduced ? 200 : 650;
const particleGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const sizes = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  positions[i * 3]     = (Math.random() - 0.5) * 40;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 25;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 4;
  sizes[i] = Math.random() * 1.2 + 0.3;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const particleMat = new THREE.PointsMaterial({
  color: 0xc9a24a,
  size: 0.035,
  transparent: true,
  opacity: 0.65,
  sizeAttenuation: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// A second, bluer particle field for depth
const particleMat2 = new THREE.PointsMaterial({
  color: 0x8ea3c4,
  size: 0.022,
  transparent: true,
  opacity: 0.4,
  sizeAttenuation: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const particleGeo2 = new THREE.BufferGeometry();
const positions2 = new Float32Array(300 * 3);
for (let i = 0; i < 300; i++) {
  positions2[i * 3]     = (Math.random() - 0.5) * 50;
  positions2[i * 3 + 1] = (Math.random() - 0.5) * 30;
  positions2[i * 3 + 2] = (Math.random() - 0.5) * 40 - 8;
}
particleGeo2.setAttribute('position', new THREE.BufferAttribute(positions2, 3));
const particles2 = new THREE.Points(particleGeo2, particleMat2);
scene.add(particles2);

// ----- Mouse interaction -----
const mouse = new THREE.Vector2(0, 0);
const targetRotation = { x: 0, y: 0 };

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  targetRotation.x = mouse.y * 0.15;
  targetRotation.y = mouse.x * 0.25;
});

// ----- Scroll parallax -----
let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

// ----- Resize -----
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ----- Animation loop -----
const clock = new THREE.Clock();
let lastTime = 0;

function animate() {
  const elapsed = clock.getElapsedTime();
  const delta = elapsed - lastTime;
  lastTime = elapsed;

  // Animate shapes
  shapes.children.forEach((obj) => {
    if (obj.userData.rotSpeed) {
      obj.rotation.x += obj.userData.rotSpeed.x;
      obj.rotation.y += obj.userData.rotSpeed.y;
      obj.rotation.z += obj.userData.rotSpeed.z;
    }
    if (obj.userData.basePos) {
      obj.position.y = obj.userData.basePos.y + Math.sin(elapsed * obj.userData.floatSpeed) * obj.userData.floatAmp;
      obj.position.x = obj.userData.basePos.x + Math.cos(elapsed * obj.userData.floatSpeed * 0.7) * obj.userData.floatAmp * 0.5;
    }
  });

  // Rotate particle fields slowly
  particles.rotation.y += 0.0005;
  particles2.rotation.y -= 0.0003;

  // Group-level mouse parallax
  shapes.rotation.x += (targetRotation.x - shapes.rotation.x) * 0.05;
  shapes.rotation.y += (targetRotation.y - shapes.rotation.y) * 0.05;

  // Scroll-based camera drift
  const scrollFactor = Math.min(scrollY / (document.body.scrollHeight - window.innerHeight || 1), 1);
  camera.position.y = -scrollFactor * 4;
  camera.position.z = 14 + scrollFactor * 2;
  camera.lookAt(0, -scrollFactor * 2, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

// Fade in canvas once it's ready
canvas.style.opacity = '0';
canvas.style.transition = 'opacity 1.2s ease';
requestAnimationFrame(() => { canvas.style.opacity = '1'; });
})();
