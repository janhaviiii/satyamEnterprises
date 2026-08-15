import * as THREE from 'three';

/**
 * High-performance GPU particle system for:
 * 1. Coolant water mist / spray
 * 2. Stone cutting slurry & sparks
 */
export class WaterMistParticles {
  constructor(count = 600) {
    this.count = count;
    this.group = new THREE.Group();
    this.group.name = 'WaterMistParticles';

    this.initParticles();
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
      positions[i * 3 + 1] = -100; // start hidden
      positions[i * 3 + 2] = 0;

      velocities[i * 3] = 0;
      velocities[i * 3 + 1] = 0;
      velocities[i * 3 + 2] = 0;

      // 90% water mist (soft cyan/white), 10% quartz spark (bright yellow/orange)
      const isSpark = Math.random() < 0.08;
      if (isSpark) {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.8;
        colors[i * 3 + 2] = 0.2;
      } else {
        colors[i * 3] = 0.9 + Math.random() * 0.1;
        colors[i * 3 + 1] = 0.95 + Math.random() * 0.05;
        colors[i * 3 + 2] = 1.0;
      }

      sizes[i] = isSpark ? 4.0 : 8.0 + Math.random() * 8.0;
      life[i] = Math.random();
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    this.velocities = velocities;
    this.lifetimes = life;

    // Soft round particle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(230,245,255,0.7)');
    grad.addColorStop(0.8, 'rgba(200,230,255,0.15)');
    grad.addColorStop(1, 'rgba(200,230,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    this.material = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      map: texture,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.group.add(this.points);
  }

  update(cuttingInfo, delta = 0.016) {
    const { isCutting, bladeX, bladeY, bladeZ } = cuttingInfo;

    const pos = this.geometry.attributes.position.array;
    const vel = this.velocities;
    const life = this.lifetimes;

    const gravity = -6.0;

    for (let i = 0; i < this.count; i++) {
      const idx = i * 3;

      if (isCutting) {
        life[i] += delta * 2.2;

        if (life[i] >= 1.0) {
          // Re-spawn at contact point on top of the stone block
          life[i] = 0;
          pos[idx] = bladeX + (Math.random() - 0.5) * 0.2;
          pos[idx + 1] = 1.42 + Math.random() * 0.1; // right at rock top surface
          pos[idx + 2] = bladeZ + (Math.random() - 0.5) * 0.3;

          // Radial cooling spray mist
          vel[idx] = (Math.random() - 0.5) * 2.5;
          vel[idx + 1] = 1.2 + Math.random() * 2.8; // Upward mist plume
          vel[idx + 2] = (Math.random() - 0.5) * 2.8;
          vel[idx + 2] = (Math.random() - 0.5) * 3.5;
        } else {
          // Move
          pos[idx] += vel[idx] * delta;
          pos[idx + 1] += vel[idx + 1] * delta;
          pos[idx + 2] += vel[idx + 2] * delta;

          vel[idx + 1] += gravity * delta;
        }
      } else {
        // Hide particles below ground when idle
        pos[idx + 1] = -100;
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
  }
}
