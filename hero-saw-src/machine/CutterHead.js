import * as THREE from 'three';
import {
  createBladeGuardTexture,
  createBladeDiscTexture,
  createBellowsTexture
} from '../utils/ProceduralTextures.js';

/**
 * Builds the high-precision Cutter Carriage & Diamond Saw Blade assembly
 * Supports:
 * - Full cross-axis longitudinal travel (from left direction X = -2.3 to right direction X = +2.3)
 * - Deep vertical plunge cutting
 * - Rapid blade spinning animation
 * - Alignment with stone longitudinal cut plane (Z = 0.55)
 */
export class CutterHead {
  constructor(theme = {}) {
    this.group = new THREE.Group();
    this.group.name = 'CutterHead';

    this.tealColor = theme.tealColor || 0x5cb3aa;
    this.bladeSpin = 0;
    this.isCutting = false;

    // Motion parameters
    this.startX = -2.3; // Left starting direction
    this.endX = 2.3;    // Right finish direction
    this.homeY = 2.45;  // Safe retracted height
    this.cuttingY = 1.35; // Plunged cutting height
    this.cutZ = 0.55;   // Longitudinal cut alignment on Z

    this.currentX = this.startX;
    this.currentY = this.homeY;

    this.initMaterials();
    this.buildCarriageMount();
    this.buildVerticalSlide();
  }

  initMaterials() {
    this.tealMat = new THREE.MeshStandardMaterial({
      color: this.tealColor,
      roughness: 0.35,
      metalness: 0.45
    });

    this.stainlessMat = new THREE.MeshStandardMaterial({
      color: 0xe2e5e8,
      roughness: 0.25,
      metalness: 0.8
    });

    this.chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf5f7fa,
      roughness: 0.15,
      metalness: 0.95
    });

    this.darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x32353a,
      roughness: 0.5,
      metalness: 0.7
    });

    this.copperMat = new THREE.MeshStandardMaterial({
      color: 0xc87d4a,
      roughness: 0.35,
      metalness: 0.75
    });

    this.bellowsMat = new THREE.MeshStandardMaterial({
      map: createBellowsTexture('#222427', '#111213'),
      roughness: 0.7,
      metalness: 0.1
    });

    // Guard with exact concentric rings and radial perforation pattern
    this.guardTexture = createBladeGuardTexture(1024);
    this.guardMat = new THREE.MeshStandardMaterial({
      map: this.guardTexture,
      roughness: 0.28,
      metalness: 0.78,
      side: THREE.DoubleSide
    });

    // Segmented diamond saw blade
    this.bladeTexture = createBladeDiscTexture(1024);
    this.bladeMat = new THREE.MeshStandardMaterial({
      map: this.bladeTexture,
      roughness: 0.22,
      metalness: 0.88,
      side: THREE.DoubleSide
    });
  }

  setMachineColor(colorHex) {
    this.tealColor = colorHex;
    this.tealMat.color.set(colorHex);
  }

  buildCarriageMount() {
    // Upper carriage that slides horizontally along the crossbeam girder
    this.carriage = new THREE.Group();
    this.carriage.position.set(this.startX, 3.65, 0.45);

    // Main teal body housing
    const bodyGeo = new THREE.BoxGeometry(1.2, 0.95, 0.45);
    const body = new THREE.Mesh(bodyGeo, this.tealMat);
    body.castShadow = true;
    body.receiveShadow = true;
    this.carriage.add(body);

    // Front badge / logo plate
    const badgeGeo = new THREE.PlaneGeometry(0.35, 0.25);
    const badgeMat = new THREE.MeshBasicMaterial({ color: 0xeb9c26 });
    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(0, 0, 0.23);
    this.carriage.add(badge);

    // Triangle logo inside badge
    const triGeo = new THREE.BufferGeometry();
    const triVerts = new Float32Array([
      0, 0.08, 0.001,
      -0.08, -0.06, 0.001,
      0.08, -0.06, 0.001
    ]);
    triGeo.setAttribute('position', new THREE.BufferAttribute(triVerts, 3));
    const triMat = new THREE.MeshBasicMaterial({ color: 0xd92d20 });
    const tri = new THREE.Mesh(triGeo, triMat);
    tri.position.set(0, 0, 0.231);
    this.carriage.add(tri);

    // Dual vertical guide columns / elevator pistons
    [-0.32, 0.32].forEach(x => {
      const colGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.9, 16);
      const col = new THREE.Mesh(colGeo, this.chromeMat);
      col.position.set(x, -0.65, 0.1);
      col.castShadow = true;
      this.carriage.add(col);

      // Ribbed accordion boot
      const sleeveGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.85, 16);
      const sleeve = new THREE.Mesh(sleeveGeo, this.bellowsMat);
      sleeve.position.set(x, -0.45, 0.1);
      this.carriage.add(sleeve);
    });

    this.group.add(this.carriage);
  }

  buildVerticalSlide() {
    // Vertical slide assembly that moves DOWN into the stone at Z = this.cutZ
    this.slideGroup = new THREE.Group();
    this.slideGroup.position.set(this.startX, this.homeY, this.cutZ);

    // Lower connection block
    const blockGeo = new THREE.BoxGeometry(1.0, 0.45, 0.5);
    const block = new THREE.Mesh(blockGeo, this.tealMat);
    block.position.set(0, 0.45, 0);
    block.castShadow = true;
    this.slideGroup.add(block);

    // Spindle motor assembly
    const spindleGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.55, 24);
    const spindle = new THREE.Mesh(spindleGeo, this.darkMetalMat);
    spindle.position.set(0, 0.85, 0);
    this.slideGroup.add(spindle);

    // Blade Guard Housing
    this.buildBladeGuard();

    // Circular Diamond Saw Blade Disc
    this.buildSawBlade();

    // Coolant water tubes & brass nozzles
    this.buildCoolantSystem();

    this.group.add(this.slideGroup);
  }

  buildBladeGuard() {
    this.guardGroup = new THREE.Group();

    const guardShape = new THREE.Shape();
    const R = 1.25;

    guardShape.moveTo(-R, 0);
    guardShape.lineTo(-R, 0.6);
    guardShape.lineTo(-0.6, 1.05);
    guardShape.lineTo(0.6, 1.05);
    guardShape.lineTo(R, 0.6);
    guardShape.lineTo(R, 0);
    guardShape.absarc(0, 0, R, 0, Math.PI, true);

    const extrudeSettings = {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03
    };

    const guardGeo = new THREE.ExtrudeGeometry(guardShape, extrudeSettings);
    guardGeo.translate(0, 0, -0.12);

    const guardMesh = new THREE.Mesh(guardGeo, this.guardMat);
    guardMesh.castShadow = true;
    guardMesh.receiveShadow = true;
    this.guardGroup.add(guardMesh);

    // Flange trim
    const trimGeo = new THREE.BoxGeometry(0.12, 0.12, 0.3);
    [-R, R].forEach(x => {
      const trim = new THREE.Mesh(trimGeo, this.chromeMat);
      trim.position.set(x, 0.3, 0);
      this.guardGroup.add(trim);
    });

    // Front inspection hatch
    const hatchGeo = new THREE.BoxGeometry(0.22, 0.3, 0.03);
    const hatch = new THREE.Mesh(hatchGeo, this.stainlessMat);
    hatch.position.set(0.65, 0.35, 0.14);
    this.guardGroup.add(hatch);

    this.slideGroup.add(this.guardGroup);
  }

  buildSawBlade() {
    this.bladePivot = new THREE.Group();
    this.bladePivot.position.set(0, 0, 0);

    // Circular Diamond Saw Blade Disc (in XY plane, slicing along X)
    const bladeGeo = new THREE.CylinderGeometry(1.18, 1.18, 0.025, 48);
    bladeGeo.rotateX(Math.PI / 2);

    this.bladeMesh = new THREE.Mesh(bladeGeo, this.bladeMat);
    this.bladeMesh.castShadow = true;
    this.bladePivot.add(this.bladeMesh);

    // Copper / Bronze arbor collar flange
    const flangeGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24);
    flangeGeo.rotateX(Math.PI / 2);
    const flange = new THREE.Mesh(flangeGeo, this.copperMat);
    flange.position.set(0, 0, 0.02);
    this.bladePivot.add(flange);

    // Hex nut
    const nutGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.09, 6);
    nutGeo.rotateX(Math.PI / 2);
    const nut = new THREE.Mesh(nutGeo, this.chromeMat);
    nut.position.set(0, 0, 0.04);
    this.bladePivot.add(nut);

    this.slideGroup.add(this.bladePivot);
  }

  buildCoolantSystem() {
    this.coolantGroup = new THREE.Group();

    const pipeGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.65, 8);
    pipeGeo.rotateZ(Math.PI / 4);

    const leftPipe = new THREE.Mesh(pipeGeo, this.copperMat);
    leftPipe.position.set(-0.85, -0.4, 0.14);
    this.coolantGroup.add(leftPipe);

    const rightPipe = new THREE.Mesh(pipeGeo, this.copperMat);
    rightPipe.rotation.z = -Math.PI / 4;
    rightPipe.position.set(0.85, -0.4, 0.14);
    this.coolantGroup.add(rightPipe);

    const nozzleGeo = new THREE.ConeGeometry(0.03, 0.06, 8);
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });

    const leftNozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    leftNozzle.position.set(-0.62, -0.62, 0.14);
    leftNozzle.rotation.z = -Math.PI / 4;
    this.coolantGroup.add(leftNozzle);

    const rightNozzle = new THREE.Mesh(nozzleGeo, nozzleMat);
    rightNozzle.position.set(0.62, -0.62, 0.14);
    rightNozzle.rotation.z = Math.PI / 4;
    this.coolantGroup.add(rightNozzle);

    this.slideGroup.add(this.coolantGroup);
  }

  /**
   * Updates blade rotation, vertical plunge depth, and full longitudinal axis travel
   */
  update(scrollProgress, delta = 0.016) {
    // Phases:
    // 0.00 - 0.15: Idle / Spin-up at start position (X = -2.3, Y = homeY)
    // 0.15 - 0.28: Plunge blade vertically down to stone (X = -2.1, Y: homeY -> cuttingY)
    // 0.28 - 0.80: Full axis linear cut travel across length (X: -2.1 -> +2.1, Y = cuttingY)
    // 0.80 - 0.90: Through-cut finish at far end (X = +2.3)
    // 0.90 - 1.00: Retract blade vertically up (X = +2.3, Y: cuttingY -> homeY)

    let targetX = this.startX;
    let targetY = this.homeY;
    let spinSpeed = 0;

    if (scrollProgress < 0.15) {
      // Phase 1: Standby & Spin-up
      const t = scrollProgress / 0.15;
      spinSpeed = t * 25.0;
      targetX = this.startX;
      targetY = this.homeY;
      this.isCutting = false;
    } else if (scrollProgress < 0.28) {
      // Phase 2: Plunge down into stone at left entry
      const t = (scrollProgress - 0.15) / 0.13;
      spinSpeed = 28.0;
      targetX = this.startX + t * 0.2; // -2.3 -> -2.1
      targetY = this.homeY - t * (this.homeY - this.cuttingY);
      this.isCutting = t > 0.7;
    } else if (scrollProgress < 0.80) {
      // Phase 3: Active Linear Cut Traverse across full block length!
      const t = (scrollProgress - 0.28) / 0.52;
      spinSpeed = 35.0;
      targetX = -2.1 + t * 4.2; // Traverses from -2.1 all the way to +2.1!
      targetY = this.cuttingY;
      this.isCutting = true;
    } else if (scrollProgress < 0.90) {
      // Phase 4: Cut finished through end of block
      const t = (scrollProgress - 0.80) / 0.10;
      spinSpeed = 25.0;
      targetX = 2.1 + t * 0.2; // 2.1 -> 2.3
      targetY = this.cuttingY;
      this.isCutting = false;
    } else {
      // Phase 5: Retract up at right side
      const t = (scrollProgress - 0.90) / 0.10;
      spinSpeed = (1 - t) * 20.0;
      targetX = this.endX;
      targetY = this.cuttingY + t * (this.homeY - this.cuttingY);
      this.isCutting = false;
    }

    // Smooth lerp
    this.currentX += (targetX - this.currentX) * 0.25;
    this.currentY += (targetY - this.currentY) * 0.25;

    this.carriage.position.x = this.currentX;
    this.slideGroup.position.x = this.currentX;
    this.slideGroup.position.y = this.currentY;
    this.slideGroup.position.z = this.cutZ;

    // Rapid diamond blade spin
    if (spinSpeed > 0.1) {
      this.bladePivot.rotation.z -= spinSpeed * delta;
    }

    return {
      isCutting: this.isCutting,
      bladeY: this.currentY - 1.18, // bottom cutting edge of blade
      bladeX: this.currentX,
      bladeZ: this.cutZ
    };
  }
}
