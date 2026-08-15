import * as THREE from 'three';

/**
 * Creates studio lighting setup matching the clean high-end industrial product render in the reference photo
 */
export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.initLights();
    this.initStudioFloor();
  }

  initLights() {
    // 1. Hemisphere Light (Soft Sky + Ground Bounce)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3d434d, 0.75);
    hemiLight.position.set(0, 20, 0);
    this.scene.add(hemiLight);

    // 2. Key Directional Sun Light (Casting crisp soft shadows)
    this.keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    this.keyLight.position.set(12, 18, 14);
    this.keyLight.castShadow = true;

    // High quality shadow map setup
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 50;

    const d = 9.0;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0003;
    this.keyLight.shadow.normalBias = 0.02;

    this.scene.add(this.keyLight);

    // 3. Fill Light (Soft light on opposite side to reveal machine structure)
    const fillLight = new THREE.DirectionalLight(0xdde5f0, 0.65);
    fillLight.position.set(-14, 10, -10);
    this.scene.add(fillLight);

    // 4. Rim / Edge Back Light (Accentuates railings, catwalk, and blade disc)
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
    rimLight.position.set(0, 15, -14);
    this.scene.add(rimLight);

    // 5. Soft Point Light directly over the cutting zone to illuminate water mist and stone engraving
    this.workZoneLight = new THREE.PointLight(0xfff5e6, 0.8, 8, 1.5);
    this.workZoneLight.position.set(0.65, 3.2, 0.3);
    this.scene.add(this.workZoneLight);
  }

  initStudioFloor() {
    // Large seamless infinite ground shadow catcher
    const shadowPlaneGeo = new THREE.PlaneGeometry(60, 60);
    const shadowPlaneMat = new THREE.ShadowMaterial({
      opacity: 0.28
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.22;
    shadowPlane.receiveShadow = true;
    this.scene.add(shadowPlane);
  }
}
