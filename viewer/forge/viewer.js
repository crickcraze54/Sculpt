import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const params = new URLSearchParams(location.search);
const id = params.get('id');
const gender = params.get('gender') === 'f' ? 'f' : 'm';
const statusEl = document.getElementById('status');
const statusText = document.getElementById('status-text');
const canvas = document.getElementById('stage');

if (!id) {
  statusText.textContent = 'No exercise specified.';
} else {
  init();
}

function init() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf3f5f9);

  // Three.js's `fov` is vertical; on a narrow portrait phone (aspect < 1) a fixed vertical
  // fov leaves very little horizontal field of view, cropping a horizontal body (bench
  // press, floor work) or wide equipment. Target a minimum ~50° horizontal fov instead.
  const MIN_HFOV = 50;
  function fovForAspect(aspect) {
    if (aspect >= 1) return 42;
    const hfov = MIN_HFOV * (Math.PI / 180);
    return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / aspect));
  }
  const camera = new THREE.PerspectiveCamera(fovForAspect(innerWidth / innerHeight), innerWidth / innerHeight, 0.05, 50);
  const DEFAULT_CAM = new THREE.Vector3(2.7, 1.25, 3.1);
  camera.position.copy(DEFAULT_CAM);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdd3e6, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 2);
  key.castShadow = true;
  scene.add(key);
  // No manual floor mesh here: model_<gender>.glb already bakes in its own studio floor disc.

  const controls = new OrbitControls(camera, renderer.domElement);
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.75, 0);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = true;
  controls.minDistance = 1;
  controls.maxDistance = 8;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.update();

  let mixer = null, actions = [], clock = new THREE.Clock(), playing = true, speed = 1;
  const SPEEDS = [1, 0.5, 1.5, 2];

  // Per-exercise GLBs are intentionally minimal (skeleton + equipment + animation only,
  // no skinned mesh) so the visible human body is shared across all exercises from a
  // single model_<gender>.glb. Load both and combine under one root so the exercise's
  // animation clips (which target bone names by name, not by file) drive the shared body.
  const loader = new GLTFLoader();
  const loadGLB = (url) => new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));

  Promise.all([loadGLB(`./models/model_${gender}.glb`), loadGLB(`./models/${id}_${gender}.glb`)])
    .then(([bodyGltf, exerciseGltf]) => {
      const rig = new THREE.Group();
      rig.add(bodyGltf.scene);
      bodyGltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

      // Pull only the equipment meshes out of the exercise GLB (it carries the same
      // named skeleton as the body file, but with no skinned mesh of its own).
      const equipment = [];
      exerciseGltf.scene.traverse((o) => { if (o.isMesh) equipment.push(o); });
      for (const mesh of equipment) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        rig.attach(mesh); // preserves world transform while reparenting
      }
      scene.add(rig);

      if (exerciseGltf.animations?.length) {
        mixer = new THREE.AnimationMixer(rig);
        actions = exerciseGltf.animations.map((clip) => {
          const a = mixer.clipAction(clip);
          a.play();
          return a;
        });
      }
      statusEl.classList.add('hidden');
    })
    .catch((err) => {
      statusText.textContent = 'This 3D demonstration could not be loaded. Use the written technique instead.';
      console.error('Forge viewer load error:', err);
    });

  let running = true;
  function animate() {
    if (!running) return;
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    if (mixer && playing) mixer.update(dt * speed);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    clock.getDelta(); // drop the paused interval so playback doesn't jump on resume
    if (running) animate();
  });

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = fovForAspect(camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  document.getElementById('hud').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'play') {
      playing = !playing;
      b.textContent = playing ? 'Pause' : 'Play';
      b.classList.toggle('active', playing);
    } else if (act === 'restart') {
      actions.forEach((a) => { a.reset().play(); });
    } else if (act === 'speed') {
      const i = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length;
      speed = SPEEDS[i];
      b.textContent = speed + '×';
    } else if (act === 'view') {
      const dist = camera.position.distanceTo(controls.target) || 2.8;
      const presets = { front: [0, 0.3, 1], side: [1, 0.3, 0], back: [0, 0.3, -1] };
      const [x, y, z] = presets[b.dataset.view];
      camera.position.set(controls.target.x + x * dist, controls.target.y + y * dist * 0.6 + 0.4, controls.target.z + z * dist);
      controls.update();
    } else if (act === 'reset') {
      camera.position.copy(DEFAULT_CAM);
      controls.target.copy(DEFAULT_TARGET);
      controls.update();
    }
  });

  document.getElementById('fsbtn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  });

  function dispose() {
    running = false;
    mixer?.stopAllAction();
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
            m[key]?.dispose?.();
          }
          m.dispose();
        }
      }
    });
    renderer.dispose();
  }
  addEventListener('pagehide', dispose);
}
