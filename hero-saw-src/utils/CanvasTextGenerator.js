import * as THREE from 'three';

/**
 * Creates and dynamically updates crisp canvas textures for:
 * 1. Machine Beam branding (replaces "METRO B-10")
 * 2. Stone block inscription (custom text carved on stone front face)
 */

export class CanvasTextGenerator {
  constructor() {
    // Machine beam canvas
    this.beamCanvas = document.createElement('canvas');
    this.beamCanvas.width = 1024;
    this.beamCanvas.height = 256;
    this.beamCtx = this.beamCanvas.getContext('2d');
    this.beamTexture = new THREE.CanvasTexture(this.beamCanvas);
    this.beamTexture.anisotropy = 8;

    // Stone block front-face banner canvas (aspect ratio ~ 3.5:1)
    this.stoneCanvas = document.createElement('canvas');
    this.stoneCanvas.width = 1536;
    this.stoneCanvas.height = 512;
    this.stoneCtx = this.stoneCanvas.getContext('2d');
    this.stoneTexture = new THREE.CanvasTexture(this.stoneCanvas);
    this.stoneTexture.anisotropy = 8;
  }

  /**
   * Generates machine beam signage (custom email branding & website invite)
   */
  updateBeamText(text = 'janhaviwebdev@gmail.com', subtitle = 'contact to build your own website') {
    const ctx = this.beamCtx;
    const w = this.beamCanvas.width;
    const h = this.beamCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Steel background matching the beam color
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c2c7cb');
    grad.addColorStop(0.3, '#d8dcde');
    grad.addColorStop(0.7, '#e2e6e9');
    grad.addColorStop(1, '#b4b9bd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal brushed metal grain lines
    ctx.strokeStyle = 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Plate border bevel
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Corner rivet screws
    const rivets = [
      [30, 30], [w - 30, 30],
      [30, h - 30], [w - 30, h - 30]
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.arc(rx, ry, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx - 4, ry);
      ctx.lineTo(rx + 4, ry);
      ctx.stroke();
    }

    // Bold Industrial Branding Text (Email)
    const textToDraw = text || 'janhaviwebdev@gmail.com';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    let fontSize = 66;
    ctx.font = `800 ${fontSize}px "Segoe UI", Roboto, -apple-system, sans-serif`;
    while (ctx.measureText(textToDraw).width > w - 160 && fontSize > 24) {
      fontSize -= 2;
      ctx.font = `800 ${fontSize}px "Segoe UI", Roboto, -apple-system, sans-serif`;
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(textToDraw, 62, h * 0.40 + 2);

    // Main text
    ctx.fillStyle = '#14181f';
    ctx.fillText(textToDraw, 60, h * 0.40);

    // Subtitle / model spec badge ("contact to build your own website")
    if (subtitle) {
      let subSize = 27;
      ctx.font = `600 ${subSize}px "Segoe UI", Roboto, sans-serif`;
      while (ctx.measureText(subtitle).width > w - 160 && subSize > 16) {
        subSize -= 1.5;
        ctx.font = `600 ${subSize}px "Segoe UI", Roboto, sans-serif`;
      }
      ctx.fillStyle = '#485056';
      ctx.fillText(subtitle, 62, h * 0.74);
    }

    // Safety red accent badge
    ctx.fillStyle = '#d93829';
    ctx.fillRect(w - 70, 40, 16, h - 80);

    this.beamTexture.needsUpdate = true;
    return this.beamTexture;
  }

  /**
   * Generates front-facing stone inscription canvas texture with chiselled 3D appearance
   */
  updateStoneText(text = 'Satyam Enterprises', graniteType = 'black', fontChoice = 'serif') {
    const ctx = this.stoneCtx;
    const w = this.stoneCanvas.width;
    const h = this.stoneCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Base color tones
    let baseHex = '#9da1a5';
    let textShadow = 'rgba(0,0,0,0.85)';
    let textHighlight = 'rgba(255,255,255,0.7)';
    let textFill = '#222426';

    if (graniteType === 'black') {
      baseHex = '#202225';
      textShadow = 'rgba(0,0,0,0.95)';
      textHighlight = 'rgba(255,220,120,0.45)';
      textFill = '#e6c35c'; // Brilliant gold leaf on black granite
    } else if (graniteType === 'marble') {
      baseHex = '#eaf0f4';
      textShadow = 'rgba(0,0,0,0.3)';
      textHighlight = 'rgba(255,255,255,0.95)';
      textFill = '#262c33';
    } else if (graniteType === 'red') {
      baseHex = '#92403a';
      textShadow = 'rgba(0,0,0,0.75)';
      textHighlight = 'rgba(255,210,200,0.5)';
      textFill = '#faecd4'; // Antique ivory on red granite
    }

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    // Speckle noise so banner seamlessly matches stone texture
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 45;
      d[i] = Math.min(255, Math.max(0, d[i] + n));
      d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
      d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);

    // Elegant carved rectangular plaque frame
    ctx.strokeStyle = textShadow;
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 24, w - 60, h - 48);

    ctx.strokeStyle = textHighlight;
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 30, w - 72, h - 60);

    // Corner decorative rosettes / accents
    const corners = [
      [50, 44], [w - 50, 44],
      [50, h - 44], [w - 50, h - 44]
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = textFill;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inscribed Name on front face
    const upper = (text || 'Satyam Enterprises').toUpperCase();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const fontFamily = fontChoice === 'serif'
      ? '"Cinzel", "Times New Roman", Georgia, serif'
      : '"Arial Black", "Montserrat", sans-serif';

    let fontSize = 110;
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    while (ctx.measureText(upper).width > w - 240 && fontSize > 36) {
      fontSize -= 4;
      ctx.font = `bold ${fontSize}px ${fontFamily}`;
    }

    const centerY = h * 0.44;

    // Chisel / Engraved 3D bevel effect
    // 1. Deep shadow
    ctx.fillStyle = textShadow;
    ctx.fillText(upper, w / 2 + 5, centerY + 5);

    // 2. Light highlight
    ctx.fillStyle = textHighlight;
    ctx.fillText(upper, w / 2 - 3, centerY - 3);

    // 3. Main inscribed face
    ctx.fillStyle = textFill;
    ctx.fillText(upper, w / 2, centerY);

    // Subtitle badge
    ctx.font = `700 32px ${fontFamily}`;
    ctx.letterSpacing = '3px';
    ctx.fillStyle = textHighlight;
    ctx.fillText('NATURAL STONE • 5-AXIS PRECISION CUT', w / 2 - 1, h * 0.78 - 1);
    ctx.fillStyle = textFill;
    ctx.fillText('NATURAL STONE • 5-AXIS PRECISION CUT', w / 2, h * 0.78);

    this.stoneTexture.needsUpdate = true;
    return this.stoneTexture;
  }
}
