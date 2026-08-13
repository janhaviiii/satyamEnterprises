/**
 * Satyam Enterprises — Capabilities 3D Animated Diagrams Engine (Physics & Granite Edition v2)
 * 
 * 1. Industrial Stone Cutting: Phased bridge saw feed, plunge, kerf formation, centrifugal water spray, retraction & rapid return.
 * 2. Architectural Polishing: Planetary rotary head sweeping over rough stone, dynamically transforming rough matte granite into mirror-gloss polished stone.
 * 3. Architectural & Temple Carving: 
 *    - Mallet swings DOWN from above onto chisel anvil head (Up-to-Down physical strike).
 *    - Chisel recoil & parabolic stone chip ejection under gravity.
 *    - Unified group alignment: Rough block and temple column share exact root coordinate and rotation; zero poking out or misalignment.
 *    - 3.2-second finished temple pillar showcase pause, followed by smooth rotational alignment back to 0.
 * 4. Commercial Job Work: Exact-elevation heavy crane hoist kinematics with zero ground/trailer penetration, high-inertia lift, and damped pendulum sway.
 *
 * Granite Textures: Dark Silver Pearl & Kashmir Granite with deep charcoal biotite clusters, crystalline quartz, and micro-relief bump mapping with balanced non-bleaching lighting.
 */

(function () {
  'use strict';

  // ==========================================
  // SHARED PROCEDURAL GRANITE TEXTURE FACTORY
  // ==========================================
  const StoneTextureFactory = {
    cache: {},

    // 1. High-Contrast Natural Granite Matrix (Diffuse Map)
    // Rich charcoal-silver granite with dark biotite mica clusters, feldspar granules, and quartz flecks
    getGraniteDiffuse() {
      if (this.cache.graniteDiffuse) return this.cache.graniteDiffuse;

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Rich medium-dark granite base (prevents washed-out white look)
      ctx.fillStyle = '#5c626d';
      ctx.fillRect(0, 0, 512, 512);

      // Medium feldspar grain clusters
      for (let i = 0; i < 9000; i++) {
        const v = Math.floor(95 + Math.random() * 45);
        ctx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 6})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
      }

      // Deep charcoal/black biotite & hornblende mica clusters (adds strong visual contrast)
      for (let i = 0; i < 9500; i++) {
        const dark = Math.floor(18 + Math.random() * 25);
        ctx.fillStyle = `rgb(${dark}, ${dark + 2}, ${dark + 4})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2.8, 2.8);
      }

      // Crystalline silver-white quartz granules
      for (let i = 0; i < 9000; i++) {
        const light = Math.floor(215 + Math.random() * 35);
        ctx.fillStyle = `rgb(${light}, ${light}, ${light})`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }

      // Subtle warm pink-ochre iron oxide mineral veining (characteristic of Chunar & Mirzapur granite)
      for (let y = 0; y < 512; y += 8) {
        const wave = Math.sin(y * 0.02) * 12 + Math.cos(y * 0.05) * 6;
        ctx.fillStyle = 'rgba(175, 125, 95, 0.28)';
        ctx.fillRect(0, y + wave, 512, 4);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      this.cache.graniteDiffuse = tex;
      return tex;
    },

    // 2. High-Contrast Granite Bump / Micro-Relief Map
    getGraniteBump() {
      if (this.cache.graniteBump) return this.cache.graniteBump;

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 512, 512);

      // Pitted mineral crystal facets
      for (let i = 0; i < 24000; i++) {
        const val = Math.floor(Math.random() * 255);
        ctx.fillStyle = `rgba(${val}, ${val}, ${val}, 0.45)`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2.2, 2.2);
      }

      // Grain relief bands
      for (let y = 0; y < 512; y += 4) {
        const val = 100 + Math.floor(Math.sin(y * 0.04) * 45 + Math.random() * 25);
        ctx.fillStyle = `rgb(${val}, ${val}, ${val})`;
        ctx.fillRect(0, y, 512, 3);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      this.cache.graniteBump = tex;
      return tex;
    },

    // 3. Mirror-Polished High-Gloss Granite Texture
    getPolishedGraniteDiffuse() {
      if (this.cache.polishedGraniteDiffuse) return this.cache.polishedGraniteDiffuse;

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Deep buffed crystalline base
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#9da3ae');
      grad.addColorStop(0.5, '#878d98');
      grad.addColorStop(1, '#6f7580');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Crisp polished quartz and mica flecks
      for (let i = 0; i < 8500; i++) {
        const dark = Math.floor(20 + Math.random() * 25);
        ctx.fillStyle = `rgba(${dark}, ${dark + 2}, ${dark + 4}, 0.8)`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }
      for (let i = 0; i < 9000; i++) {
        const light = Math.floor(235 + Math.random() * 20);
        ctx.fillStyle = `rgba(${light}, ${light}, ${light}, 0.7)`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }

      // Circular diamond polishing buffing arcs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      for (let r = 35; r < 360; r += 20) {
        ctx.beginPath();
        ctx.arc(256, 256, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      this.cache.polishedGraniteDiffuse = tex;
      return tex;
    },

    // 4. Traditional Indian Temple Chiseled Texture ('Danti' Chisel Tool Marks)
    getChiseledTexture() {
      if (this.cache.chiseledDiffuse) return this.cache.chiseledDiffuse;

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Medium-dark stone base
      ctx.fillStyle = '#545963';
      ctx.fillRect(0, 0, 512, 512);

      // Chisel blade stepped parallel grooves with deep shadow contrast
      for (let x = 0; x < 512; x += 10) {
        const grad = ctx.createLinearGradient(x, 0, x + 10, 0);
        grad.addColorStop(0, 'rgba(25, 28, 35, 0.7)');
        grad.addColorStop(0.45, 'rgba(220, 225, 235, 0.55)');
        grad.addColorStop(1, 'rgba(45, 50, 60, 0.55)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, 10, 512);
      }

      // Hand-tooled stone fracture flecks
      for (let i = 0; i < 8000; i++) {
        const v = Math.floor(175 + Math.random() * 65);
        ctx.fillStyle = `rgba(${v}, ${v}, ${v + 4}, 0.5)`;
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      this.cache.chiseledDiffuse = tex;
      return tex;
    }
  };


  // ==========================================
  // DIAGRAM 1: INDUSTRIAL STONE CUTTING
  // ==========================================
  class StoneCuttingDiagram {
    constructor(container) {
      this.container = container;
      this.time = 0;
      this.init();
    }

    init() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xf8f5ee, 0.035);

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
      this.camera.position.set(3.4, 2.7, 4.4);
      this.camera.lookAt(0, 0.25, 0);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.container.appendChild(this.renderer.domElement);

      // Balanced lighting
      const ambient = new THREE.AmbientLight(0xfff8ee, 0.65);
      this.scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
      keyLight.position.set(4, 7, 5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 512;
      keyLight.shadow.mapSize.height = 512;
      this.scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xb4753c, 0.85);
      rimLight.position.set(-5, 3, -4);
      this.scene.add(rimLight);

      this.buildModel();
    }

    buildModel() {
      this.root = new THREE.Group();
      this.root.position.set(0, -0.35, 0);
      this.scene.add(this.root);

      const bed = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.2, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.85, metalness: 0.3 })
      );
      bed.position.y = -0.1;
      bed.receiveShadow = true;
      this.root.add(bed);

      const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.2 });
      for (let sideX of [-1.55, 1.55]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 3.0), railMat);
        rail.position.set(sideX, 0.04, 0);
        this.root.add(rail);
      }

      const graniteDiffuse = StoneTextureFactory.getGraniteDiffuse();
      const graniteBump = StoneTextureFactory.getGraniteBump();
      const polishedCutDiffuse = StoneTextureFactory.getPolishedGraniteDiffuse();

      const roughGraniteMat = new THREE.MeshStandardMaterial({
        color: 0x6e7480,
        map: graniteDiffuse,
        bumpMap: graniteBump,
        bumpScale: 0.05,
        roughness: 0.88,
        metalness: 0.1
      });

      const cutFaceMat = new THREE.MeshStandardMaterial({
        map: polishedCutDiffuse,
        roughness: 0.18,
        metalness: 0.32
      });

      this.leftSlab = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.85, 2.2),
        [cutFaceMat, roughGraniteMat, roughGraniteMat, roughGraniteMat, roughGraniteMat, roughGraniteMat]
      );
      this.leftSlab.position.set(-0.47, 0.43, 0);
      this.leftSlab.castShadow = true;
      this.leftSlab.receiveShadow = true;
      this.root.add(this.leftSlab);

      this.rightSlab = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.85, 2.2),
        [roughGraniteMat, cutFaceMat, roughGraniteMat, roughGraniteMat, roughGraniteMat, roughGraniteMat]
      );
      this.rightSlab.position.set(0.47, 0.43, 0);
      this.rightSlab.castShadow = true;
      this.rightSlab.receiveShadow = true;
      this.root.add(this.rightSlab);

      this.sawCarriage = new THREE.Group();
      this.sawCarriage.position.set(0, 1.45, -0.85);
      this.root.add(this.sawCarriage);

      const girder = new THREE.Mesh(
        new THREE.BoxGeometry(3.3, 0.28, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x2e8f8a, roughness: 0.45, metalness: 0.65 })
      );
      this.sawCarriage.add(girder);

      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.65, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.6, metalness: 0.7 })
      );
      col.position.set(0, -0.3, 0);
      this.sawCarriage.add(col);

      this.spindle = new THREE.Group();
      this.spindle.position.set(0, -0.5, 0);
      this.sawCarriage.add(this.spindle);

      const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.98, roughness: 0.08 });
      for (let px of [-0.18, 0.18]) {
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 16), chromeMat);
        piston.position.set(px, 0.2, 0);
        this.spindle.add(piston);
      }

      const shroud = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.72, 0.12, 28, 1, false, 0, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xc8d0db, metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide })
      );
      shroud.rotateZ(Math.PI / 2);
      this.spindle.add(shroud);

      this.bladeDisc = new THREE.Group();
      this.spindle.add(this.bladeDisc);

      const discCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.64, 0.64, 0.018, 48),
        new THREE.MeshStandardMaterial({ color: 0xbac1cb, metalness: 0.95, roughness: 0.18 })
      );
      discCore.rotateZ(Math.PI / 2);
      this.bladeDisc.add(discCore);

      const toothMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.95, roughness: 0.2, emissive: 0x78350f, emissiveIntensity: 0.35 });
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.06, 0.03), toothMat);
        tooth.position.set(0, Math.sin(a) * 0.65, Math.cos(a) * 0.65);
        tooth.rotation.x = -a;
        this.bladeDisc.add(tooth);
      }

      this.laser = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.003, 1.8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
      );
      this.laser.position.set(0, -0.5, 0);
      this.spindle.add(this.laser);

      const pCount = 80;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      this.sprayVels = [];
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = 0;
        pPos[i * 3 + 1] = 0;
        pPos[i * 3 + 2] = 0;
        this.sprayVels.push({ x: 0, y: 0, z: 0, life: 1.0 });
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      this.sprayParticles = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: 0xc8e8ff, size: 0.048, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      );
      this.sprayParticles.position.set(0, 0.43, 0);
      this.root.add(this.sprayParticles);
    }

    update(dt) {
      this.time += dt;

      const loopDuration = 6.0;
      const t = (this.time % loopDuration) / loopDuration;

      this.bladeDisc.rotation.x -= 38.0 * dt;

      let carriageZ = -0.85;
      let spindleY = -0.45;
      let isCutting = false;
      let separation = 0;

      if (t < 0.12) {
        const p = t / 0.12;
        spindleY = THREE.MathUtils.lerp(-0.45, -0.72, p);
        carriageZ = -0.85;
        isCutting = p > 0.4;
      } else if (t < 0.65) {
        const p = (t - 0.12) / 0.53;
        carriageZ = THREE.MathUtils.lerp(-0.85, 0.85, p);
        spindleY = -0.72;
        isCutting = true;
      } else if (t < 0.74) {
        carriageZ = 0.85;
        spindleY = -0.72;
        isCutting = true;
        const p = (t - 0.65) / 0.09;
        separation = Math.min(0.065, p * 0.065);
      } else if (t < 0.85) {
        const p = (t - 0.74) / 0.11;
        spindleY = THREE.MathUtils.lerp(-0.72, -0.45, p);
        carriageZ = 0.85;
        separation = 0.065;
        isCutting = false;
      } else {
        const p = (t - 0.85) / 0.15;
        const smoothP = (1 - Math.cos(p * Math.PI)) / 2;
        carriageZ = THREE.MathUtils.lerp(0.85, -0.85, smoothP);
        spindleY = -0.45;
        separation = THREE.MathUtils.lerp(0.065, 0, smoothP);
        isCutting = false;
      }

      this.sawCarriage.position.z = carriageZ;
      this.spindle.position.y = spindleY;
      this.leftSlab.position.x = -0.47 - separation;
      this.rightSlab.position.x = 0.47 + separation;

      this.sprayParticles.visible = isCutting;
      if (isCutting) {
        this.sprayParticles.position.z = carriageZ;
        const pos = this.sprayParticles.geometry.attributes.position.array;
        for (let i = 0; i < this.sprayVels.length; i++) {
          const v = this.sprayVels[i];
          v.life += dt * 3.5;
          if (v.life > 1.0) {
            pos[i * 3] = (Math.random() - 0.5) * 0.04;
            pos[i * 3 + 1] = 0;
            pos[i * 3 + 2] = -0.05;
            v.x = (Math.random() - 0.5) * 0.04;
            v.y = Math.random() * 0.06 + 0.02;
            v.z = -(Math.random() * 0.08 + 0.03);
            v.life = 0;
          } else {
            pos[i * 3] += v.x;
            pos[i * 3 + 1] += v.y;
            pos[i * 3 + 2] += v.z;
            v.y -= 0.002;
          }
        }
        this.sprayParticles.geometry.attributes.position.needsUpdate = true;
      }

      this.renderer.render(this.scene, this.camera);
    }

    resize() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }


  // ==========================================
  // DIAGRAM 2: ARCHITECTURAL POLISHING
  // ==========================================
  class StonePolishingDiagram {
    constructor(container) {
      this.container = container;
      this.time = 0;
      this.init();
    }

    init() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xf8f5ee, 0.035);

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
      this.camera.position.set(3.2, 3.5, 4.0);
      this.camera.lookAt(0, 0.28, 0);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.localClippingEnabled = true;
      this.container.appendChild(this.renderer.domElement);

      const ambient = new THREE.AmbientLight(0xfff8ee, 0.65);
      this.scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
      keyLight.position.set(4, 8, 4);
      keyLight.castShadow = true;
      this.scene.add(keyLight);

      const warmRim = new THREE.DirectionalLight(0xd97706, 0.9);
      warmRim.position.set(-5, 4, -3);
      this.scene.add(warmRim);

      this.buildModel();
    }

    buildModel() {
      this.root = new THREE.Group();
      this.root.position.set(0, -0.3, 0);
      this.scene.add(this.root);

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.22, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.85, metalness: 0.3 })
      );
      plinth.position.y = -0.11;
      plinth.receiveShadow = true;
      this.root.add(plinth);

      const graniteDiffuse = StoneTextureFactory.getGraniteDiffuse();
      const graniteBump = StoneTextureFactory.getGraniteBump();
      const polishedDiffuse = StoneTextureFactory.getPolishedGraniteDiffuse();

      this.polishClipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), -1.1);
      this.roughClipPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.1);

      // 1. Rough Quarry Granite Slab (Dark, matte, heavily pitted)
      const roughMat = new THREE.MeshStandardMaterial({
        color: 0x5a606b,
        map: graniteDiffuse,
        bumpMap: graniteBump,
        bumpScale: 0.08,
        roughness: 0.98,
        metalness: 0.05,
        clippingPlanes: [this.roughClipPlane],
        clipShadows: true
      });

      this.roughBlock = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.38, 2.2),
        roughMat
      );
      this.roughBlock.position.set(0, 0.19, 0);
      this.roughBlock.castShadow = true;
      this.roughBlock.receiveShadow = true;
      this.root.add(this.roughBlock);

      // 2. Polished Mirror Granite Slab (Glassy, buffed clearcoat reflection)
      const mirrorMat = new THREE.MeshPhysicalMaterial({
        color: 0xbac0cb,
        map: polishedDiffuse,
        roughness: 0.04,
        metalness: 0.25,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        clippingPlanes: [this.polishClipPlane],
        clipShadows: true
      });

      this.polishedBlock = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.38, 2.2),
        mirrorMat
      );
      this.polishedBlock.position.set(0, 0.19, 0);
      this.polishedBlock.castShadow = true;
      this.polishedBlock.receiveShadow = true;
      this.root.add(this.polishedBlock);

      this.waterGleam = new THREE.Mesh(
        new THREE.RingGeometry(0.1, 0.54, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      this.waterGleam.rotation.x = -Math.PI / 2;
      this.waterGleam.position.set(0, 0.382, 0);
      this.root.add(this.waterGleam);

      this.polisherArm = new THREE.Group();
      this.polisherArm.position.set(0, 1.8, -0.9);
      this.root.add(this.polisherArm);

      const pistonMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.95, roughness: 0.1 });
      this.hydraulicPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.5, 16), pistonMat);
      this.hydraulicPiston.position.set(0, -0.55, 0);
      this.polisherArm.add(this.hydraulicPiston);

      const motor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.5, 24),
        new THREE.MeshStandardMaterial({ color: 0x2e8f8a, roughness: 0.45, metalness: 0.65 })
      );
      motor.position.set(0, -0.95, 0);
      this.polisherArm.add(motor);

      this.polishingDisc = new THREE.Group();
      this.polishingDisc.position.set(0, -1.25, 0);
      this.polisherArm.add(this.polishingDisc);

      const masterPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
      );
      this.polishingDisc.add(masterPlate);

      this.satellites = [];
      const buffMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.2 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const sat = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), buffMat);
        sat.position.set(Math.cos(a) * 0.35, -0.04, Math.sin(a) * 0.35);
        this.polishingDisc.add(sat);
        this.satellites.push(sat);
      }
    }

    update(dt) {
      this.time += dt;

      const duration = 7.0;
      const t = (this.time % duration) / duration;

      this.polishingDisc.rotation.y += 14.0 * dt;
      for (let i = 0; i < this.satellites.length; i++) {
        this.satellites[i].rotation.y -= 26.0 * dt;
      }

      let headZ = -0.95;
      let headX = 0;
      let sweepFrontZ = -1.1;

      if (t < 0.72) {
        const p = t / 0.72;
        headZ = THREE.MathUtils.lerp(-0.95, 0.95, p);
        headX = Math.sin(p * Math.PI * 6) * 0.85;
        sweepFrontZ = headZ + 0.15;

        const vib = Math.sin(this.time * 65.0) * 0.003;
        this.hydraulicPiston.position.y = -0.55 + vib;
      } else {
        const p = (t - 0.72) / 0.28;
        const smoothP = (1 - Math.cos(p * Math.PI)) / 2;
        headZ = THREE.MathUtils.lerp(0.95, -0.95, smoothP);
        headX = THREE.MathUtils.lerp(headX, 0, smoothP);
        sweepFrontZ = THREE.MathUtils.lerp(1.1, -1.1, smoothP);
        this.hydraulicPiston.position.y = -0.52;
      }

      this.polisherArm.position.x = headX;
      this.polisherArm.position.z = headZ;

      this.polishClipPlane.constant = sweepFrontZ;
      this.roughClipPlane.constant = -sweepFrontZ;

      this.waterGleam.position.x = headX;
      this.waterGleam.position.z = headZ;
      this.waterGleam.rotation.z = this.time * 3.0;

      this.renderer.render(this.scene, this.camera);
    }

    resize() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }


  // ==========================================
  // DIAGRAM 3: ARCHITECTURAL & TEMPLE CARVING
  // ==========================================
  // 1. UP-TO-DOWN Physical Hammer Strike: Mallet swings DOWN from above onto the chisel anvil.
  // 2. Exact Group Alignment: Both rough block and temple pillar live in a single unified group,
  //    guaranteeing perfect alignment with ZERO poking-out corners or rotation mismatch.
  // 3. 3.2-second finished temple pillar showcase pause, with smooth rotational reset back to 0.
  // 4. Dark Silver Granite Texture: Deep charcoal-silver body that never looks washed out white!
  class StoneCarvingDiagram {
    constructor(container) {
      this.container = container;
      this.time = 0;
      this.init();
    }

    init() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xf8f5ee, 0.035);

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
      this.camera.position.set(3.0, 2.7, 4.0);
      this.camera.lookAt(0, 0.45, 0);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.localClippingEnabled = true;
      this.container.appendChild(this.renderer.domElement);

      // Calibrated soft studio lighting (avoids chalky white burnout)
      const ambient = new THREE.AmbientLight(0xfff8ee, 0.55);
      this.scene.add(ambient);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
      dirLight.position.set(4, 7, 5);
      dirLight.castShadow = true;
      this.scene.add(dirLight);

      const warmRim = new THREE.DirectionalLight(0xb4753c, 0.85);
      warmRim.position.set(-4, 3, -4);
      this.scene.add(warmRim);

      this.buildModel();
    }

    buildModel() {
      this.root = new THREE.Group();
      this.root.position.set(0, -0.4, 0);
      this.scene.add(this.root);

      // Clipping plane at the top surface of the workbench turntable (Y = 0.35 in root, world Y = -0.05)
      // Keeps everything with world Y >= -0.05; completely clips off any pillar geometry passing below!
      this.standClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05);

      // Sculptor's heavy timber turntable stand
      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.25, 0.35, 24),
        new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9 })
      );
      stand.position.y = 0.175;
      stand.receiveShadow = true;
      stand.castShadow = true;
      this.root.add(stand);

      // Heavy industrial masonry pedestal underneath timber turntable (solid workshop foundation)
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.4, 0.55, 24),
        new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.95, metalness: 0.1 })
      );
      pedestal.position.y = -0.275;
      pedestal.receiveShadow = true;
      this.root.add(pedestal);

      // Solid floor plinth base
      const baseFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.6, 0.30, 24),
        new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.95 })
      );
      baseFloor.position.y = -0.70;
      baseFloor.receiveShadow = true;
      this.root.add(baseFloor);

      // High-Contrast Granite Textures
      const graniteDiffuse = StoneTextureFactory.getGraniteDiffuse();
      const graniteBump = StoneTextureFactory.getGraniteBump();
      const chiseledDiffuse = StoneTextureFactory.getChiseledTexture();

      // Fine honed temple stone (with clipping plane to guarantee zero protrusion below platform)
      const fineTempleStoneMat = new THREE.MeshStandardMaterial({
        color: 0x948b7f,
        map: graniteDiffuse,
        bumpMap: graniteBump,
        bumpScale: 0.035,
        roughness: 0.65,
        metalness: 0.14,
        clippingPlanes: [this.standClipPlane],
        clipShadows: true
      });

      // Rough chiseled quarry block (Deep charcoal-silver granite body)
      const roughChiseledMat = new THREE.MeshStandardMaterial({
        color: 0x585d66,
        map: chiseledDiffuse,
        bumpMap: graniteBump,
        bumpScale: 0.08,
        roughness: 0.94,
        metalness: 0.06
      });

      // UNIFIED CARVING PIECE ASSEMBLY:
      // Holds both temple carving AND rough block, guaranteeing 100% synchronized alignment!
      this.carvingPiece = new THREE.Group();
      this.carvingPiece.position.set(0, 0.35, 0); // Sits flush on top of timber stand
      this.root.add(this.carvingPiece);

      // 1. Temple Carving Column Hierarchy (Total height: 1.25)
      this.templeCarving = new THREE.Group();
      this.carvingPiece.add(this.templeCarving);

      // Base Plinth step 1: 1.10 x 0.14 x 1.10
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.14, 1.10), fineTempleStoneMat);
      step1.position.y = 0.07;
      this.templeCarving.add(step1);

      // Base Plinth step 2: 0.95 x 0.12 x 0.95
      const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.95), fineTempleStoneMat);
      step2.position.y = 0.20;
      this.templeCarving.add(step2);

      // Fluted circular shaft: height 0.65
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.65, 24), fineTempleStoneMat);
      shaft.position.y = 0.585;
      this.templeCarving.add(shaft);

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const flute = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.65, 0.035), fineTempleStoneMat);
        flute.position.set(Math.cos(a) * 0.36, 0.585, Math.sin(a) * 0.36);
        this.templeCarving.add(flute);
      }

      // Stepped Kalasha Lotus Capital
      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.18, 24), fineTempleStoneMat);
      capCrown.position.y = 1.00;
      this.templeCarving.add(capCrown);

      const capTop = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.08), fineTempleStoneMat);
      capTop.position.y = 1.16;
      this.templeCarving.add(capTop);

      // 2. Rough Chiseled Stone Block:
      // Dimensions 1.34 x 1.34 x 1.30 COMPLETELY encase the entire temple column inside!
      // Center at Y = 1.30 / 2 = 0.65 -> bottom is at Y = 0 (flush on stand), top is at Y = 1.30 (covering capTop).
      // ZERO temple geometry pokes out when this block is present!
      this.roughShell = new THREE.Mesh(
        new THREE.BoxGeometry(1.34, 1.30, 1.34),
        roughChiseledMat
      );
      this.roughShell.position.set(0, 0.65, 0);
      this.roughShell.castShadow = true;
      this.carvingPiece.add(this.roughShell);

      // 3. Sculptor's Chisel ('Tanki')
      // Placed firmly on the block edge with tip at (0.52, 1.15, 0)
      // Angle -0.72 rad points down & left into stone; anvil cap sits at (0.885, 1.565, 0)
      this.chisel = new THREE.Group();
      this.chisel.position.set(0.52, 1.15, 0);
      this.chisel.rotation.z = -0.72; // ~41.25 degrees
      this.root.add(this.chisel);

      const chiselShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.2 })
      );
      chiselShaft.position.y = 0.26;
      this.chisel.add(chiselShaft);

      // Flat striking anvil cap (where hammer makes contact)
      const anvilCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.03, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.98, roughness: 0.1 })
      );
      anvilCap.position.y = 0.52;
      this.chisel.add(anvilCap);

      const chiselTip = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.08, 6),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.98, roughness: 0.1 })
      );
      chiselTip.rotation.x = Math.PI;
      chiselTip.position.y = -0.04;
      this.chisel.add(chiselTip);

      // 4. Sculptor's Mallet ('Hathodi') - HANDLE DOWN, HEAD UP!
      // Pivot placed DOWN at (1.35, 1.05, 0).
      // Handle extends UPWARDS along +Y (length 0.72) to the head.
      // Heavy forged head sits at the TOP of the handle at local (0, 0.72, 0).
      this.hammer = new THREE.Group();
      this.hammer.position.set(1.35, 1.05, 0);
      this.root.add(this.hammer);

      // Handle extends along +Y from pivot (0, 0, 0) up to (0, 0.72, 0)
      const hHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.032, 0.72, 12),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
      );
      hHandle.position.set(0, 0.36, 0);
      this.hammer.add(hHandle);

      // Ergonomic grip sleeve at the bottom of the handle (where sculptor holds)
      const hGrip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.20, 12),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
      );
      hGrip.position.set(0, 0.10, 0);
      this.hammer.add(hGrip);

      // Heavy forged cylindrical hammer head mounted at the TOP of handle (Y = +0.72)
      const hHead = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.22, 16),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.2 })
      );
      hHead.position.set(0, 0.72, 0);
      hHead.rotation.z = Math.PI / 2;
      this.hammer.add(hHead);

      // 5. Parabolic Stone Chip Projectiles
      const chipCount = 45;
      const chipGeo = new THREE.BufferGeometry();
      const chipPos = new Float32Array(chipCount * 3);
      this.chipVels = [];
      for (let i = 0; i < chipCount; i++) {
        chipPos[i * 3] = 0;
        chipPos[i * 3 + 1] = 0;
        chipPos[i * 3 + 2] = 0;
        this.chipVels.push({ x: 0, y: 0, z: 0, life: 1.0 });
      }
      chipGeo.setAttribute('position', new THREE.BufferAttribute(chipPos, 3));
      this.chips = new THREE.Points(
        chipGeo,
        new THREE.PointsMaterial({ color: 0xdde2ea, size: 0.045, transparent: true, opacity: 0.9 })
      );
      this.chips.position.set(0.52, 1.15, 0);
      this.root.add(this.chips);
    }

    triggerStoneChips() {
      const pos = this.chips.geometry.attributes.position.array;
      for (let i = 0; i < this.chipVels.length; i++) {
        pos[i * 3] = 0;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = 0;
        this.chipVels[i] = {
          x: (Math.random() - 0.25) * 0.09,
          y: Math.random() * 0.08 + 0.025,
          z: (Math.random() - 0.5) * 0.09,
          life: 0
        };
      }
      this.chips.geometry.attributes.position.needsUpdate = true;
    }

    update(dt) {
      this.time += dt;

      // 12.0 Seconds Master Cycle:
      // 0.0s to 6.5s (Phase 1): Active Carving (Hammer strikes DOWN from above onto chisel anvil)
      // 6.5s to 9.6s (Phase 2): 3.1-SECOND 360-DEGREE FINISHED MASTERPIECE SHOWCASE (Smoothly returns to 0)
      // 9.6s to 12.0s (Phase 3): Finished piece lowered, fresh quarry block delivered from above, 100% aligned
      const totalDuration = 12.0;
      const t = this.time % totalDuration;

      if (t < 6.5) {
        // ACTIVE CARVING: Rhythm 2.2 strikes per second
        const strikeCycle = (this.time * 2.2) % 1.0;

        // Kinematic Downward Strike Arc (Handle DOWN, Head UP):
        // hitAngle = +0.672 rad: Head plunges DOWN to (0.885, 1.614) onto anvil top!
        // raisedAngle = -0.52 rad: Hammer tilted back to the right in backswing!
        const hitAngle = 0.672;
        const raisedAngle = -0.52;

        let swingAngle = 0;
        let chiselRecoil = 0;

        if (strikeCycle < 0.62) {
          // 1. Backswing: Mallet cocks back to the right
          const p = strikeCycle / 0.62;
          swingAngle = THREE.MathUtils.lerp(hitAngle, raisedAngle, Math.sin(p * Math.PI / 2));
        } else if (strikeCycle < 0.80) {
          // 2. DOWNWARD ACCELERATING STRIKE: Mallet swings forward & plunges DOWN onto anvil!
          const p = (strikeCycle - 0.62) / 0.18;
          swingAngle = THREE.MathUtils.lerp(raisedAngle, hitAngle, Math.pow(p, 2.6));
          if (strikeCycle > 0.77 && strikeCycle < 0.80) {
            this.triggerStoneChips(); // Eject chips right at downward impact!
          }
        } else {
          // 3. Elastic rebound off the steel anvil
          const p = (strikeCycle - 0.80) / 0.20;
          swingAngle = hitAngle - Math.sin(p * Math.PI) * 0.12; // upward bounce
          chiselRecoil = Math.sin(p * Math.PI) * 0.025; // Chisel elastic compression
        }

        this.hammer.position.set(1.35, 1.05, 0);
        this.hammer.rotation.z = swingAngle;

        this.chisel.visible = true;
        this.hammer.visible = true;
        this.chisel.position.set(0.52 + chiselRecoil * 0.66, 1.15 - chiselRecoil * 0.75, 0);

        // Flying stone chip projectiles
        const cPos = this.chips.geometry.attributes.position.array;
        for (let i = 0; i < this.chipVels.length; i++) {
          const v = this.chipVels[i];
          if (v.life < 1.0) {
            cPos[i * 3] += v.x;
            cPos[i * 3 + 1] += v.y;
            cPos[i * 3 + 2] += v.z;
            v.y -= 0.0035; // gravity
            v.life += dt * 3.2;
          }
        }
        this.chips.geometry.attributes.position.needsUpdate = true;

        // Progressive Carving: Rough block scales down smoothly, revealing the column
        const carveProgress = Math.min(1.0, t / 5.8);
        const s = Math.max(0.001, 1.0 - carveProgress * 0.98);
        this.roughShell.scale.set(s, s, s);
        this.roughShell.position.set(0, 0.65, 0);
        this.roughShell.visible = carveProgress < 0.99;

        // Assembly locked strictly at alignment 0 during carving
        this.carvingPiece.rotation.y = 0;
        this.templeCarving.position.y = 0;
      } else if (t < 9.6) {
        // 3.1-SECOND FINISHED MASTERPIECE 360-DEGREE SHOWCASE
        // Rough block is hidden, tools rest gracefully, carved temple column completes full 360° turn!
        this.roughShell.visible = false;
        this.templeCarving.position.y = 0;

        // Tools ease into resting/admiring pose (handle down, head poised up)
        this.hammer.position.set(1.42, 1.08, 0);
        this.hammer.rotation.z = -0.25;
        this.chisel.position.set(0.68, 1.30, 0);

        // Smooth full 360° rotation (smoothstep ease-in-out)
        const showcaseP = (t - 6.5) / 3.1;
        const easeRot = showcaseP * showcaseP * (3 - 2 * showcaseP);
        this.carvingPiece.rotation.y = easeRot * Math.PI * 2;
      } else {
        // CLEAN RESET & FRESH QUARRY BLOCK DELIVERY:
        // Column is ALREADY perfectly back at 0°!
        this.carvingPiece.rotation.y = 0;

        if (t < 10.3) {
          // Finished column descends into workbench plinth (clipped at plinth top surface!)
          const descendP = (t - 9.6) / 0.7;
          this.templeCarving.position.y = -descendP * 1.4;
          this.templeCarving.visible = true;
          this.roughShell.visible = false;
        } else {
          // Pillar is fully inside: HIDE IT IMMEDIATELY so it can never poke through!
          this.templeCarving.visible = false;
          this.templeCarving.position.y = 0; // Safely reset while invisible

          // Fresh raw quarry block descends smoothly from overhead onto the plinth
          this.roughShell.visible = true;
          this.roughShell.scale.set(1.0, 1.0, 1.0); // Full scale, no clipping possible!

          const dropP = (t - 10.3) / 1.2;
          const easeDrop = 1.0 - Math.pow(1.0 - Math.min(1.0, dropP), 2);
          const blockY = THREE.MathUtils.lerp(3.2, 0.65, easeDrop);
          this.roughShell.position.set(0, blockY, 0);

          // Once block has landed firmly, reveal the column inside the opaque block
          if (t > 11.5) {
            this.templeCarving.visible = true;
          }

          // Tools move back into ready position
          const toolP = Math.min(1.0, Math.max(0, (t - 11.2) / 0.8));
          this.chisel.position.set(
            THREE.MathUtils.lerp(0.68, 0.52, toolP),
            THREE.MathUtils.lerp(1.30, 1.15, toolP),
            0
          );
          this.hammer.position.set(
            THREE.MathUtils.lerp(1.42, 1.35, toolP),
            THREE.MathUtils.lerp(1.08, 1.05, toolP),
            0
          );
          this.hammer.rotation.z = THREE.MathUtils.lerp(-0.25, -0.52, toolP);
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    resize() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }


  // ==========================================
  // DIAGRAM 4: COMMERCIAL JOB WORK & HEAVY LOGISTICS
  // ==========================================
  class StoneJobWorkDiagram {
    constructor(container) {
      this.container = container;
      this.time = 0;
      this.init();
    }

    init() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0xf8f5ee, 0.035);

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 50);
      this.camera.position.set(3.8, 3.2, 4.4);
      this.camera.lookAt(0, 0.45, 0);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.localClippingEnabled = true;
      this.container.appendChild(this.renderer.domElement);

      const ambient = new THREE.AmbientLight(0xfff8ee, 0.65);
      this.scene.add(ambient);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
      dirLight.position.set(5, 8, 4);
      dirLight.castShadow = true;
      this.scene.add(dirLight);

      const rimLight = new THREE.DirectionalLight(0x2e8f8a, 0.9);
      rimLight.position.set(-5, 4, -4);
      this.scene.add(rimLight);

      this.buildModel();
    }

    buildModel() {
      this.root = new THREE.Group();
      this.root.position.set(0, -0.4, 0);
      this.scene.add(this.root);

      // Floor (Top surface at Y = 0.0)
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.18, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.9 })
      );
      floor.position.y = -0.09;
      floor.receiveShadow = true;
      this.root.add(floor);

      const woodMat = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9 });

      // Staging Plinth on left (Origin): Top surface is at Y = 0.25
      const staging = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 2.0), woodMat);
      staging.position.set(-1.15, 0.125, 0);
      staging.receiveShadow = true;
      this.root.add(staging);

      // Transit Flatbed Trailer on right (Destination): Bed at Y = 0.12, Skids top at Y = 0.32
      const trailerMat = new THREE.MeshStandardMaterial({ color: 0x2e8f8a, roughness: 0.5, metalness: 0.6 });
      const trailer = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 2.2), trailerMat);
      trailer.position.set(1.15, 0.12, 0);
      trailer.castShadow = true;
      this.root.add(trailer);

      for (let z of [-0.65, 0.65]) {
        const skid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.15), woodMat);
        skid.position.set(1.15, 0.28, z);
        this.root.add(skid);
      }

      // Overhead Gantry Crane Girder
      const girderMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.7 });
      const gBeam = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 0.45), girderMat);
      gBeam.position.set(0, 2.3, 0);
      this.root.add(gBeam);

      const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 });
      for (let sideX of [-1.95, 1.95]) {
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.3, 0.2), colMat);
        p1.position.set(sideX, 1.15, -0.9);
        this.root.add(p1);
        const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.3, 0.2), colMat);
        p2.position.set(sideX, 1.15, 0.9);
        this.root.add(p2);
      }

      // Motorized Crane Trolley (Horizontal traverse along X)
      this.craneTrolley = new THREE.Group();
      this.craneTrolley.position.set(-1.15, 2.3, 0);
      this.root.add(this.craneTrolley);

      const hoistBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.4, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.8 })
      );
      hoistBox.position.y = 0.2;
      this.craneTrolley.add(hoistBox);

      // Hoist Assembly
      this.hoistAssembly = new THREE.Group();
      this.hoistAssembly.position.set(0, 0, 0);
      this.craneTrolley.add(this.hoistAssembly);

      const cableMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.98, roughness: 0.1 });
      this.cable1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 8), cableMat);
      this.cable1.position.set(-0.15, -0.5, 0);
      this.hoistAssembly.add(this.cable1);

      this.cable2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 8), cableMat);
      this.cable2.position.set(0.15, -0.5, 0);
      this.hoistAssembly.add(this.cable2);

      this.hookBlock = new THREE.Group();
      this.hookBlock.position.set(0, -1.0, 0);
      this.hoistAssembly.add(this.hookBlock);

      const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.28, 0.25), girderMat);
      this.hookBlock.add(hBody);

      const hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.1, 0.035, 12, 24, Math.PI * 1.5),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.95, roughness: 0.2 })
      );
      hook.rotation.z = -Math.PI / 2;
      hook.position.set(0, -0.2, 0);
      this.hookBlock.add(hook);

      const chainMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.25 });
      for (let cx of [-0.48, 0.48]) {
        for (let cz of [-0.48, 0.48]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), chainMat);
          leg.position.set(cx * 0.45, -0.42, cz * 0.45);
          leg.rotation.z = cx > 0 ? -0.32 : 0.32;
          this.hookBlock.add(leg);
        }
      }

      // Massive Quarried Granite Monolith (Height H = 0.70)
      const graniteDiffuse = StoneTextureFactory.getGraniteDiffuse();
      const graniteBump = StoneTextureFactory.getGraniteBump();

      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x686e7a,
        map: graniteDiffuse,
        bumpMap: graniteBump,
        bumpScale: 0.05,
        roughness: 0.88,
        metalness: 0.1
      });

      this.stoneMonolith = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.70, 1.4),
        stoneMat
      );
      this.stoneMonolith.position.set(0, -0.92, 0);
      this.stoneMonolith.castShadow = true;
      this.hookBlock.add(this.stoneMonolith);

      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x823b26, roughness: 0.5 })
      );
      badge.position.set(0, -0.92, 0.705);
      this.hookBlock.add(badge);
    }

    update(dt) {
      this.time += dt;

      // Exact-Elevation Crane Dynamics:
      // To touch staging top (Y = 0.25): hookBlockY = -0.78
      // To touch trailer skids (Y = 0.32): hookBlockY = -0.71
      // Transit clearance: hookBlockY = -0.18
      const duration = 8.0;
      const t = (this.time % duration) / duration;

      let trolleyX = -1.15;
      let hookBlockY = -0.78;
      let sway = 0;

      if (t < 0.22) {
        trolleyX = -1.15;
        const liftP = t / 0.22;
        const smoothP = (1 - Math.cos(liftP * Math.PI)) / 2;
        hookBlockY = THREE.MathUtils.lerp(-0.78, -0.18, smoothP);
      } else if (t < 0.58) {
        const travP = (t - 0.22) / 0.36;
        const smoothP = (1 - Math.cos(travP * Math.PI)) / 2;
        trolleyX = THREE.MathUtils.lerp(-1.15, 1.15, smoothP);
        hookBlockY = -0.18;
        const accel = Math.sin(travP * Math.PI * 2);
        sway = accel * 0.075;
      } else if (t < 0.78) {
        trolleyX = 1.15;
        const lowerP = (t - 0.58) / 0.20;
        const smoothP = (1 - Math.cos(lowerP * Math.PI)) / 2;
        hookBlockY = THREE.MathUtils.lerp(-0.18, -0.71, smoothP);
        sway = Math.sin((t - 0.58) * 15.0) * 0.015 * (1 - lowerP);
      } else {
        const retP = (t - 0.78) / 0.22;
        const smoothP = (1 - Math.cos(retP * Math.PI)) / 2;
        trolleyX = THREE.MathUtils.lerp(1.15, -1.15, smoothP);
        hookBlockY = THREE.MathUtils.lerp(-0.71, -0.78, retP);
      }

      this.craneTrolley.position.x = trolleyX;
      this.hookBlock.position.y = hookBlockY;
      this.hookBlock.rotation.z = sway;

      const ropeH = Math.max(0.2, -hookBlockY);
      this.cable1.scale.y = ropeH;
      this.cable1.position.y = -ropeH / 2;
      this.cable2.scale.y = ropeH;
      this.cable2.position.y = -ropeH / 2;

      this.renderer.render(this.scene, this.camera);
    }

    resize() {
      const w = this.container.clientWidth || 320;
      const h = this.container.clientHeight || 230;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }


  // ==========================================
  // CAPABILITY 3D MANAGER (IntersectionObserver 60 FPS)
  // ==========================================
  class Capability3DManager {
    constructor() {
      this.diagrams = {};
      this.visibleDiagrams = new Set();
      this.clock = new THREE.Clock();
      this.animating = false;
      this.init();
    }

    init() {
      const cuttingEl = document.getElementById('cap-3d-cutting');
      const polishingEl = document.getElementById('cap-3d-polishing');
      const carvingEl = document.getElementById('cap-3d-carving');
      const jobworkEl = document.getElementById('cap-3d-jobwork');

      if (cuttingEl) this.diagrams['cutting'] = new StoneCuttingDiagram(cuttingEl);
      if (polishingEl) this.diagrams['polishing'] = new StonePolishingDiagram(polishingEl);
      if (carvingEl) this.diagrams['carving'] = new StoneCarvingDiagram(carvingEl);
      if (jobworkEl) this.diagrams['jobwork'] = new StoneJobWorkDiagram(jobworkEl);

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            const id = entry.target.dataset.diagramId;
            if (entry.isIntersecting) {
              this.visibleDiagrams.add(id);
              if (!this.animating) this.startLoop();
            } else {
              this.visibleDiagrams.delete(id);
              if (this.visibleDiagrams.size === 0) this.stopLoop();
            }
          });
        }, { threshold: 0.05 });

        [cuttingEl, polishingEl, carvingEl, jobworkEl].forEach(el => {
          if (el) observer.observe(el);
        });
      } else {
        Object.keys(this.diagrams).forEach(k => this.visibleDiagrams.add(k));
        this.startLoop();
      }

      window.addEventListener('resize', () => {
        Object.values(this.diagrams).forEach(d => d.resize());
      });
    }

    startLoop() {
      if (this.animating) return;
      this.animating = true;
      this.clock.start();
      const loop = () => {
        if (!this.animating) return;
        requestAnimationFrame(loop);
        const dt = Math.min(this.clock.getDelta(), 0.08);
        this.visibleDiagrams.forEach(id => {
          if (this.diagrams[id]) this.diagrams[id].update(dt);
        });
      };
      requestAnimationFrame(loop);
    }

    stopLoop() {
      this.animating = false;
    }
  }

  window.StoneTextureFactory = StoneTextureFactory;
  window.Capability3DManager = Capability3DManager;
})();
