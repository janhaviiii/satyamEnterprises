import * as THREE from 'three';

/**
 * Incandescent Stone Cutting Spark Particle System
 * Features:
 * - High-energy sparks erupting directly from the TOP of the rock
 * - Vertical fountain and tangential ejection from diamond teeth
 * - Realistic particle bounce across the top surface of the granite block
 * - Dynamic fiery contact illumination on the rock surface
 */
export class SparkSystem {
  constructor(count = 1200) {
    this.count = count;
    this.group = new THREE.Group();
    this.group.name = 'SparkSystem';

    this.enabled = true;
    this.intensity = 2.8; // Default Extreme Sparks Intensity

    // Rock geometry bounds
    this.rockTopY = 1.45; // Top surface elevation of the rock
    this.rockMinX = -2.0;
    this.rockMaxX = 2.0;
    this.rockMinZ = -0.35;
    this.rockMaxZ = 1.35;

    this.initParticles();
    this.initContactLight();
  }

  initParticles() {
    this.geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const velocities = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const life = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -100; // start hidden below
      positions[i * 3 + 2] = 0;

      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;

      // Fiery glowing colors (Electric gold / blazing orange)
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.75;
      colors[i * 3 + 2] = 0.2;

      sizes[i] = 20.0 + Math.random() * 26.0;
      life[i] = Math.random();
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    this.velocities = velocities;
    this.lifetimes = life;

    // High-visibility incandescent spark texture with opaque core and glowing halo
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');     // White-hot center
    grad.addColorStop(0.2, 'rgba(255, 245, 120, 1.0)');   // Electric yellow core
    grad.addColorStop(0.55, 'rgba(255, 115, 15, 0.95)');  // Blazing flame orange
    grad.addColorStop(0.85, 'rgba(220, 40, 0, 0.65)');    // Crimson rim
    grad.addColorStop(1, 'rgba(150, 20, 0, 0.0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);

    // Normal blending for crisp contrast against both light studio backdrop and dark rock
    this.material = new THREE.PointsMaterial({
      size: 0.44,
      vertexColors: true,
      map: texture,
      transparent: true,
      opacity: 1.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.group.add(this.points);
  }

  initContactLight() {
    // Dynamic flickering fire light right on the top of the rock
    this.sparkLight = new THREE.PointLight(0xff7711, 0, 5.0, 1.6);
    this.sparkLight.position.set(0, this.rockTopY + 0.1, 0.55);
    this.group.add(this.sparkLight);
  }

  setEnabled(state) {
    this.enabled = !!state;
    if (!this.enabled) {
      const pos = this.geometry.attributes.position.array;
      for (let i = 0; i < this.count; i++) {
        pos[i * 3 + 1] = -100;
      }
      this.geometry.attributes.position.needsUpdate = true;
      if (this.sparkLight) this.sparkLight.intensity = 0;
    }
  }

  setIntensity(val) {
    this.intensity = Math.max(0.2, Math.min(3.5, val));
    this.material.size = 0.44 * Math.sqrt(this.intensity);
  }

  update(cuttingInfo, delta = 0.016) {
    if (!this.enabled) {
      if (this.sparkLight) this.sparkLight.intensity = 0;
      return;
    }

    const { isCutting, bladeX, bladeZ } = cuttingInfo;

    const pos = this.geometry.attributes.position.array;
    const vel = this.velocities;
    const life = this.lifetimes;
    const col = this.geometry.attributes.color.array;

    const rockTop = this.rockTopY; // 1.45
    const gravity = -10.5;

    if (isCutting) {
      // Dynamic flickering contact flash right on top of the rock
      this.sparkLight.position.set(bladeX, rockTop + 0.08, bladeZ);
      this.sparkLight.intensity = (2.6 + Math.random() * 1.8) * this.intensity;
      this.sparkLight.color.setHex(Math.random() > 0.4 ? 0xff8811 : 0xffcc33);

      for (let i = 0; i < this.count; i++) {
        const idx = i * 3;
        life[i] += delta * (2.1 + Math.random() * 2.2);

        if (life[i] >= 1.0) {
          life[i] = 0;

          // 50% fountain straight out of the top surface of the rock!
          // 50% tangential grinding stream from the blade teeth
          const isTopFountain = (i % 2 === 0);

          if (isTopFountain) {
            // Erupting directly from the top rock cut kerf
            pos[idx] = bladeX + (Math.random() - 0.5) * 0.25;
            pos[idx + 1] = rockTop + 0.02 + Math.random() * 0.06; // right on top of rock!
            pos[idx + 2] = bladeZ + (Math.random() - 0.5) * 0.08;

            // Vertical eruption shooting straight up into the air from the top of the rock!
            vel[idx] = (Math.random() - 0.5) * 3.5;
            vel[idx + 1] = (3.8 + Math.random() * 6.5) * this.intensity; // strong upward fountain
            vel[idx + 2] = (Math.random() - 0.4) * 3.0; // spray outward
          } else {
            // Tangential high-velocity ejection from blade rotation
            pos[idx] = bladeX + (Math.random() - 0.5) * 0.15;
            pos[idx + 1] = rockTop + Math.random() * 0.18; // top and upper entry
            pos[idx + 2] = bladeZ + (Math.random() - 0.5) * 0.10;

            const speed = (6.0 + Math.random() * 9.0) * this.intensity;
            const spreadAngle = (Math.random() - 0.5) * 0.8;

            // Shoot backwards along cut kerf and upward
            vel[idx] = -Math.cos(spreadAngle) * speed * 0.85;
            vel[idx + 1] = 2.2 + Math.random() * 4.5;
            vel[idx + 2] = (Math.random() - 0.3) * 3.5;
          }

          // White-hot core
          col[idx] = 1.0;
          col[idx + 1] = 0.98;
          col[idx + 2] = 0.85;
        } else {
          // Flight physics
          pos[idx] += vel[idx] * delta;
          pos[idx + 1] += vel[idx + 1] * delta;
          pos[idx + 2] += vel[idx + 2] * delta;

          vel[idx + 1] += gravity * delta;
          vel[idx] *= 0.98;
          vel[idx + 2] *= 0.98;

          // Bounce off the TOP surface of the rock (X between -2.0 and +2.0, Z between -0.35 and 1.35)
          const isOnRock = (pos[idx] >= this.rockMinX && pos[idx] <= this.rockMaxX &&
                            pos[idx + 2] >= this.rockMinZ && pos[idx + 2] <= this.rockMaxZ);

          if (isOnRock && pos[idx + 1] < rockTop && vel[idx + 1] < 0) {
            // Bounce and skid across the top of the rock!
            vel[idx + 1] = -vel[idx + 1] * 0.45;
            vel[idx] *= 0.75;
            pos[idx + 1] = rockTop;
          } else if (!isOnRock && pos[idx + 1] < 0.35 && vel[idx + 1] < 0) {
            // Bounce on cart / floor level
            vel[idx + 1] = -vel[idx + 1] * 0.35;
            pos[idx + 1] = 0.35;
          }

          // Incandescent cooling color ramp: White -> Electric Yellow -> Intense Flame Orange -> Red Ember
          const t = life[i];
          if (t < 0.25) {
            col[idx] = 1.0;
            col[idx + 1] = 0.95;
            col[idx + 2] = 0.6;
          } else if (t < 0.6) {
            const f = (t - 0.25) / 0.35;
            col[idx] = 1.0;
            col[idx + 1] = 0.95 - f * 0.45; // -> 0.50 (Flame orange)
            col[idx + 2] = 0.6 * (1 - f);
          } else {
            const f = (t - 0.6) / 0.4;
            col[idx] = 1.0 - f * 0.3; // -> 0.7 (Deep red ember)
            col[idx + 1] = 0.5 * (1 - f);
            col[idx + 2] = 0.0;
          }
        }
      }
    } else {
      // Idle / spin down: hide light and sparks below ground
      this.sparkLight.intensity = 0;
      for (let i = 0; i < this.count; i++) {
        pos[i * 3 + 1] = -100;
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
  }
}
