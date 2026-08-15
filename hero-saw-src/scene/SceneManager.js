import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Environment } from './Environment.js';

export class SceneManager {
  constructor(container) {
    this.container = container;
    this.width = container.clientWidth || window.innerWidth;
    this.height = container.clientHeight || window.innerHeight;

    this.initScene();
    this.initCamera();
    this.initRenderer();
    this.initControls();
    this.environment = new Environment(this.scene);

    this.onWindowResize = this.onWindowResize.bind(this);
    window.addEventListener('resize', this.onWindowResize);

    // Initial responsive camera framing
    this.updateCameraResponsiveness(false);
  }

  initScene() {
    this.scene = new THREE.Scene();
    // Studio clean warm sandstone/limestone backdrop matching Satyam Enterprises theme
    this.scene.background = new THREE.Color(0xf8f5ee);
    // Subtle distant fog for depth
    this.scene.fog = new THREE.FogExp2(0xf8f5ee, 0.015);
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(37, this.width / this.height, 0.1, 100);
    // Framed and zoomed out to leave comfortable clearance below the top navbar
    this.camera.position.set(9.2, 7.5, 11.8);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);
  }

  initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 2.3, 0);

    // Disable camera scroll zoom so mouse wheel ONLY cuts the stone without zooming out
    this.controls.enableZoom = false;

    // Disable touch rotation: on touch devices/phones, finger swipes must scroll the webpage,
    // NOT spin the 3D scene!
    this.controls.touches = {
      ONE: null,
      TWO: null
    };

    // Ensure the canvas allows native vertical pan/scroll gestures
    this.renderer.domElement.style.touchAction = 'pan-y';

    // Limit polar angle so camera doesn't go below ground
    this.controls.maxPolarAngle = Math.PI / 2 + 0.02;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 30.0;
  }

  updateCameraResponsiveness(animate = true) {
    const aspect = this.width / this.height;
    const isMobile = aspect < 1.0;

    let targetPos;
    let targetLook = new THREE.Vector3(0, 2.3, 0);

    if (isMobile) {
      // Mobile portrait mode: zoomed out to ensure top navbar never covers gantry top
      this.camera.fov = 48;
      targetPos = new THREE.Vector3(12.8, 10.2, 15.6);
      targetLook.set(0, 2.1, 0);
    } else {
      // Laptop / Desktop widescreen: comfortably zoomed out below navbar
      this.camera.fov = 37;
      targetPos = new THREE.Vector3(9.2, 7.5, 11.8);
      targetLook.set(0, 2.3, 0);
    }

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    if (!animate) {
      this.camera.position.copy(targetPos);
      this.controls.target.copy(targetLook);
      this.controls.update();
    }
  }

  setCameraPreset(presetName) {
    const aspect = this.width / this.height;
    const isMobile = aspect < 1.0;

    const presets = {
      reference: isMobile
        ? { pos: [10.2, 8.2, 12.6], target: [0, 1.8, 0], fov: 48 }
        : { pos: [6.8, 6.2, 9.6], target: [0, 1.8, 0], fov: 38 },
      closeup: {
        pos: [2.6, 2.3, 3.4],
        target: [0.65, 1.3, 0.1],
        fov: 34
      },
      front: isMobile
        ? { pos: [0, 3.2, 14.5], target: [0, 2.2, 0], fov: 46 }
        : { pos: [0, 3.2, 10.5], target: [0, 2.2, 0], fov: 36 },
      top: {
        pos: [0, 14.5, 0.1],
        target: [0, 1.0, 0],
        fov: 35
      }
    };

    const targetConfig = presets[presetName] || presets.reference;

    // Smooth transition
    this.animateCameraTo(targetConfig.pos, targetConfig.target, targetConfig.fov);
  }

  animateCameraTo(targetPos, targetLook, targetFov, duration = 800) {
    const startPos = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    const startFov = this.camera.fov;

    const endPos = new THREE.Vector3(...targetPos);
    const endTarget = new THREE.Vector3(...targetLook);
    const endFov = targetFov;

    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.lerpVectors(startPos, endPos, ease);
      this.controls.target.lerpVectors(startTarget, endTarget, ease);
      this.camera.fov = startFov + (endFov - startFov) * ease;
      this.camera.updateProjectionMatrix();
      this.controls.update();

      if (progress < 1.0) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  onWindowResize() {
    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.updateCameraResponsiveness(false);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
