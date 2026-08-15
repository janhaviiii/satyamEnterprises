import * as THREE from 'three';
import {
  createFoundationTexture,
  createPillarTexture,
  createBellowsTexture
} from '../utils/ProceduralTextures.js';

/**
 * Builds the structural foundation, concrete/slate gantry pillars, and longitudinal guide rails
 */
export class GantryFrame {
  constructor(theme = {}) {
    this.group = new THREE.Group();
    this.group.name = 'GantryFrame';

    this.tealColor = theme.tealColor || 0x5cb3aa;
    this.slateColor = theme.slateColor || 0x2e353e;

    this.initMaterials();
    this.buildFoundation();
    this.buildPillars();
    this.buildRails();
  }

  initMaterials() {
    this.foundationMat = new THREE.MeshStandardMaterial({
      map: createFoundationTexture(),
      roughness: 0.9,
      metalness: 0.1
    });

    this.pillarMat = new THREE.MeshStandardMaterial({
      map: createPillarTexture(),
      roughness: 0.75,
      metalness: 0.15,
      color: 0x363e48
    });

    this.tealMat = new THREE.MeshStandardMaterial({
      color: this.tealColor,
      roughness: 0.35,
      metalness: 0.45
    });

    this.darkRailMat = new THREE.MeshStandardMaterial({
      color: 0x1c1e22,
      roughness: 0.5,
      metalness: 0.8
    });

    this.redBellowsMat = new THREE.MeshStandardMaterial({
      map: createBellowsTexture('#cf3123', '#7a1910'),
      roughness: 0.6,
      metalness: 0.2
    });

    this.boltMat = new THREE.MeshStandardMaterial({
      color: 0xd8dcde,
      roughness: 0.3,
      metalness: 0.9
    });
  }

  setMachineColor(colorHex) {
    this.tealColor = colorHex;
    this.tealMat.color.set(colorHex);
  }

  buildFoundation() {
    // Ground floor foundation slab
    const floorGeo = new THREE.BoxGeometry(11.5, 0.3, 8.2);
    const floor = new THREE.Mesh(floorGeo, this.foundationMat);
    floor.position.set(0, -0.15, 0);
    floor.receiveShadow = true;
    this.group.add(floor);

    // Subtle chamfered border curb
    const curbGeo = new THREE.BoxGeometry(11.7, 0.12, 8.4);
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.9 });
    const curb = new THREE.Mesh(curbGeo, curbMat);
    curb.position.set(0, -0.22, 0);
    this.group.add(curb);
  }

  buildPillars() {
    // Two U-portal / portal frames on Left (X = -4.2) and Right (X = 4.2)
    const sides = [-4.2, 4.2];

    sides.forEach((xPos) => {
      const portalGroup = new THREE.Group();

      // Front column
      const colGeo = new THREE.BoxGeometry(0.7, 2.7, 0.85);
      const frontCol = new THREE.Mesh(colGeo, this.pillarMat);
      frontCol.position.set(xPos, 1.35, 1.9);
      frontCol.castShadow = true;
      frontCol.receiveShadow = true;
      portalGroup.add(frontCol);

      // Rear column
      const rearCol = new THREE.Mesh(colGeo, this.pillarMat);
      rearCol.position.set(xPos, 1.35, -1.9);
      rearCol.castShadow = true;
      rearCol.receiveShadow = true;
      portalGroup.add(rearCol);

      // Connecting bridge header beam between the two columns
      const headerGeo = new THREE.BoxGeometry(0.75, 0.7, 4.7);
      const header = new THREE.Mesh(headerGeo, this.pillarMat);
      header.position.set(xPos, 2.75, 0);
      header.castShadow = true;
      header.receiveShadow = true;
      portalGroup.add(header);

      // Base plates under pillars
      [-1.9, 1.9].forEach(zPos => {
        const footGeo = new THREE.BoxGeometry(0.9, 0.1, 1.05);
        const foot = new THREE.Mesh(footGeo, this.pillarMat);
        foot.position.set(xPos, 0.05, zPos);
        portalGroup.add(foot);
      });

      this.group.add(portalGroup);
    });
  }

  buildRails() {
    // Longitudinal rails on top of left and right portal frames
    const sides = [-4.2, 4.2];

    sides.forEach((xPos, idx) => {
      const railGroup = new THREE.Group();

      // Lower teal mounting beam with flanged I-beam profile
      const beamGeo = new THREE.BoxGeometry(0.55, 0.35, 5.2);
      const beam = new THREE.Mesh(beamGeo, this.tealMat);
      beam.position.set(xPos, 3.25, 0);
      beam.castShadow = true;
      beam.receiveShadow = true;
      railGroup.add(beam);

      // Side mounting stiffener brackets & chrome bolts along the rail length
      const numBolts = 10;
      const boltGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8);
      boltGeo.rotateZ(Math.PI / 2);

      const bracketGeo = new THREE.BoxGeometry(0.12, 0.22, 0.15);

      for (let i = 0; i < numBolts; i++) {
        const z = -2.2 + (i / (numBolts - 1)) * 4.4;

        // Outer bracket
        const sign = xPos > 0 ? 1 : -1;
        const bracket = new THREE.Mesh(bracketGeo, this.tealMat);
        bracket.position.set(xPos + sign * 0.3, 3.25, z);
        railGroup.add(bracket);

        const bolt = new THREE.Mesh(boltGeo, this.boltMat);
        bolt.position.set(xPos + sign * 0.37, 3.25, z);
        railGroup.add(bolt);
      }

      // Top precision hardened linear guide track (black)
      const trackGeo = new THREE.BoxGeometry(0.4, 0.12, 5.2);
      const track = new THREE.Mesh(trackGeo, this.darkRailMat);
      track.position.set(xPos, 3.48, 0);
      track.castShadow = true;
      railGroup.add(track);

      // Stainless steel linear guide rail strip
      const railStripGeo = new THREE.BoxGeometry(0.1, 0.04, 5.2);
      const railStrip = new THREE.Mesh(railStripGeo, this.boltMat);
      railStrip.position.set(xPos, 3.55, 0);
      railGroup.add(railStrip);

      // Front & Rear safety bumper end caps
      [-2.6, 2.6].forEach((zEnd) => {
        const capGeo = new THREE.BoxGeometry(0.62, 0.42, 0.15);
        const cap = new THREE.Mesh(capGeo, this.tealMat);
        cap.position.set(xPos, 3.35, zEnd);

        // Warning decal plate on end caps
        const plateGeo = new THREE.PlaneGeometry(0.35, 0.2);
        const warningMat = new THREE.MeshBasicMaterial({ color: 0xe0a526 });
        const plate = new THREE.Mesh(plateGeo, warningMat);
        plate.position.set(xPos, 3.35, zEnd + (zEnd > 0 ? 0.08 : -0.08));
        if (zEnd < 0) plate.rotateY(Math.PI);
        railGroup.add(cap);
        railGroup.add(plate);
      });

      // Distinctive Red accordion / triangular safety bellows seen on right carriage in reference image
      if (idx === 1) {
        // Red accordion bellows on the inner carriage side
        const bellowsShape = new THREE.Shape();
        bellowsShape.moveTo(0, 0);
        bellowsShape.lineTo(0.55, 0.45);
        bellowsShape.lineTo(0.55, -0.45);
        bellowsShape.closePath();

        const extrudeSettings = { depth: 0.45, bevelEnabled: false };
        const redBellowsGeo = new THREE.ExtrudeGeometry(bellowsShape, extrudeSettings);
        redBellowsGeo.rotateY(Math.PI / 2);
        redBellowsGeo.translate(-0.22, 0, 0);

        const redBellows = new THREE.Mesh(redBellowsGeo, this.redBellowsMat);
        redBellows.position.set(xPos - 0.48, 3.65, -0.4);
        redBellows.castShadow = true;
        railGroup.add(redBellows);
      }

      this.group.add(railGroup);
    });
  }
}
