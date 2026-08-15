import * as THREE from 'three';

/**
 * Procedural texture generators for ultra-fast, zero-download photorealistic stone & metal surfaces
 */

export function createGraniteTexture(type = 'grey', size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  let baseColor = [165, 168, 172];
  let speckleColors = [
    { r: 245, g: 248, b: 250, weight: 0.38, size: 2.2 }, // Quartz crystals
    { r: 35, g: 38, b: 42, weight: 0.32, size: 2.0 },    // Biotite / Mica
    { r: 125, g: 128, b: 132, weight: 0.20, size: 3.2 }, // Feldspar
    { r: 210, g: 205, b: 198, weight: 0.10, size: 1.8 }  // Light mineral
  ];

  if (type === 'black') {
    baseColor = [28, 30, 34];
    speckleColors = [
      { r: 12, g: 14, b: 16, weight: 0.45, size: 2.0 },
      { r: 70, g: 74, b: 80, weight: 0.28, size: 2.5 },
      { r: 225, g: 190, b: 95, weight: 0.18, size: 1.6 }, // Gold specks
      { r: 175, g: 180, b: 190, weight: 0.09, size: 1.2 }
    ];
  } else if (type === 'marble') {
    baseColor = [244, 246, 248];
    speckleColors = [
      { r: 218, g: 222, b: 226, weight: 0.50, size: 3.5 },
      { r: 168, g: 174, b: 182, weight: 0.30, size: 2.2 },
      { r: 130, g: 135, b: 142, weight: 0.20, size: 1.6 }
    ];
  } else if (type === 'red') {
    baseColor = [150, 65, 58];
    speckleColors = [
      { r: 195, g: 88, b: 78, weight: 0.36, size: 2.6 },
      { r: 42, g: 28, b: 28, weight: 0.34, size: 2.0 },
      { r: 230, g: 220, b: 212, weight: 0.20, size: 2.0 },
      { r: 115, g: 42, b: 38, weight: 0.10, size: 3.0 }
    ];
  }

  // Base wash
  ctx.fillStyle = `rgb(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]})`;
  ctx.fillRect(0, 0, size, size);

  // Per-pixel high-density multi-scale granite speckling
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  const rand = (seed) => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  let s = 9876543;
  for (let i = 0; i < data.length; i += 4) {
    s++;
    const rVal = rand(s);
    let chosen = speckleColors[0];
    let accum = 0;
    for (const sc of speckleColors) {
      accum += sc.weight;
      if (rVal < accum) {
        chosen = sc;
        break;
      }
    }
    const variation = (rand(s * 2) - 0.5) * 30;
    data[i] = Math.min(255, Math.max(0, chosen.r + variation));
    data[i + 1] = Math.min(255, Math.max(0, chosen.g + variation));
    data[i + 2] = Math.min(255, Math.max(0, chosen.b + variation));
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Soft overlay clusters to simulate mineral veins & depth
  ctx.globalAlpha = 0.16;
  for (let j = 0; j < 400; j++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const rad = 3 + Math.random() * 24;
    const isDark = Math.random() > 0.45;
    ctx.fillStyle = isDark ? '#1a1a1a' : '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createGraniteBumpTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const imgData = ctx.createImageData(size, size);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const val = Math.floor(Math.random() * 150 + 60);
    d[i] = val;
    d[i + 1] = val;
    d[i + 2] = val;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createFoundationTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Dark charcoal slate/asphalt base
  ctx.fillStyle = '#26292c';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 40;
    const val = Math.min(255, Math.max(0, 38 + noise));
    data[i] = val * 0.94;
    data[i + 1] = val;
    data[i + 2] = val * 1.04;
    data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle cross grid / seams
  ctx.strokeStyle = 'rgba(12, 14, 16, 0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

export function createPillarTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Dark slate stone with fine vertical strata lines
  ctx.fillStyle = '#313840';
  ctx.fillRect(0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const noise = (Math.random() - 0.5) * 22;
      const band = Math.sin(x * 0.12) * 8;
      const v = Math.min(255, Math.max(0, 52 + noise + band));
      data[idx] = v * 0.92;
      data[idx + 1] = v * 1.0;
      data[idx + 2] = v * 1.1;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createBladeGuardTexture(size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Stainless steel background with subtle directional satin sheen
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#caced2');
  grad.addColorStop(0.3, '#f2f5f8');
  grad.addColorStop(0.7, '#d8dce0');
  grad.addColorStop(1, '#b4b8bc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric stamped rings and radial cooling hole pattern as seen in reference image
  const centerX = size / 2;
  const centerY = size / 2;

  // Concentric circular embossed ridges
  for (let r = 70; r < size * 0.46; r += 32) {
    ctx.strokeStyle = 'rgba(70, 75, 80, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, r - 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radiating cooling dots/perforations (identical to the photo)
  const numRays = 48;
  for (let ray = 0; ray < numRays; ray++) {
    const angle = (ray / numRays) * Math.PI * 2;
    for (let r = 90; r < size * 0.44; r += 18) {
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;

      ctx.fillStyle = '#2c3034';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(x - 0.8, y - 0.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createBladeDiscTexture(size = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.47;

  ctx.clearRect(0, 0, size, size);

  // Outer segmented diamond teeth ring with realistic laser-welded gullets
  const numSegments = 72;
  for (let i = 0; i < numSegments; i++) {
    const angle1 = (i / numSegments) * Math.PI * 2;
    const angle2 = ((i + 0.80) / numSegments) * Math.PI * 2;

    const segGrad = ctx.createLinearGradient(
      cx + Math.cos(angle1) * radius,
      cy + Math.sin(angle1) * radius,
      cx + Math.cos(angle1) * (radius - 24),
      cy + Math.sin(angle1) * (radius - 24)
    );
    segGrad.addColorStop(0, '#c8c2b8');
    segGrad.addColorStop(0.5, '#aba499');
    segGrad.addColorStop(1, '#8c867c');

    ctx.fillStyle = segGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, angle1, angle2);
    ctx.arc(cx, cy, radius - 24, angle2, angle1, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#5a5650';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Steel blade core disc
  const steelGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, radius - 24);
  steelGrad.addColorStop(0, '#626870');
  steelGrad.addColorStop(0.25, '#c8ced4');
  steelGrad.addColorStop(0.65, '#edf1f5');
  steelGrad.addColorStop(1, '#9da3aa');

  ctx.fillStyle = steelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 24, 0, Math.PI * 2);
  ctx.fill();

  // Radial expansion slots
  ctx.strokeStyle = '#2b2f33';
  ctx.lineWidth = 3.5;
  for (let s = 0; s < 16; s++) {
    const a = (s / 16) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * (radius - 25);
    const y1 = cy + Math.sin(a) * (radius - 25);
    const x2 = cx + Math.cos(a) * (radius - 80);
    const y2 = cy + Math.sin(a) * (radius - 80);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = '#2b2f33';
    ctx.beginPath();
    ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Polished Copper/Bronze center arbor collar flange
  const flangeGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 65);
  flangeGrad.addColorStop(0, '#f5af6b');
  flangeGrad.addColorStop(0.6, '#cb7933');
  flangeGrad.addColorStop(1, '#663910');

  ctx.fillStyle = flangeGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 65, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#4a2809';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Center hex drive nut
  ctx.fillStyle = '#1e2226';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createBellowsTexture(color = '#1f2022', ribColor = '#101112', size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  const numFolds = 16;
  const foldH = size / numFolds;
  for (let i = 0; i < numFolds; i++) {
    ctx.fillStyle = (i % 2 === 0) ? color : ribColor;
    ctx.fillRect(0, i * foldH, size, foldH);

    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, i * foldH);
    ctx.lineTo(size, i * foldH);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createCatwalkPlateTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#b0b5ba';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#e2e7ec';
  ctx.strokeStyle = '#6e747a';
  ctx.lineWidth = 1;

  const step = 20;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const offsetX = ((y / step) % 2 === 0) ? 0 : step / 2;
      const px = x + offsetX;
      ctx.save();
      ctx.translate(px, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3, -7, 6, 14);
      ctx.strokeRect(-3, -7, 6, 14);
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}
