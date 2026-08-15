import * as THREE from 'three';
import {
  createBellowsTexture,
  createCatwalkPlateTexture
} from '../utils/ProceduralTextures.js';

/**
 * Builds the Main Bridge Crossbeam with:
 * - Dynamic brand plate ("METRO B-10" or customizable name)
 * - Protective bellows along the beam
 * - Top maintenance catwalk with safety railings
 * - Electric drive motors and blue hydraulic/electric power enclosure
 */
export class Crossbeam {
  constructor(textGenerator, theme = {}) {
    this.textGenerator = textGenerator;
    this.group = new THREE.Group();
    this.group.name = 'Crossbeam';

    this.tealColor = theme.tealColor || 0x5cb3aa;
    this.initMaterials();
    this.buildMainGirder();
    this.buildCatwalkAndRailings();
    this.buildTopEquipment();
    this.buildEndCarriages();
  }

  initMaterials() {
    this.steelMat = new THREE.MeshStandardMaterial({
      color: 0xd2d7db,
      roughness: 0.35,
      metalness: 0.65
    });

    this.darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x484e55,
      roughness: 0.45,
      metalness: 0.7
    });

    this.tealMat = new THREE.MeshStandardMaterial({
      color: this.tealColor,
      roughness: 0.35,
      metalness: 0.45
    });

    this.blueMat = new THREE.MeshStandardMaterial({
      color: 0x22489c,
      roughness: 0.3,
      metalness: 0.3
    });

    this.pipeRailingMat = new THREE.MeshStandardMaterial({
      color: 0xe0e4e8,
      roughness: 0.25,
      metalness: 0.85
    });

    this.catwalkMat = new THREE.MeshStandardMaterial({
      map: createCatwalkPlateTexture(),
      roughness: 0.5,
      metalness: 0.7
    });

    this.bellowsMat = new THREE.MeshStandardMaterial({
      map: createBellowsTexture('#25272a', '#141517'),
      roughness: 0.7,
      metalness: 0.1
    });

    // Signage material on beam front
    this.signMat = new THREE.MeshBasicMaterial({
      map: this.textGenerator.beamTexture,
      transparent: false
    });
  }

  setMachineColor(colorHex) {
    this.tealColor = colorHex;
    this.tealMat.color.set(colorHex);
  }

  updateBeamText(name, subtitle) {
    this.textGenerator.updateBeamText(name, subtitle);
  }

  buildMainGirder() {
    // Main heavy box girder
    const girderGeo = new THREE.BoxGeometry(8.2, 0.85, 0.8);
    const girder = new THREE.Mesh(girderGeo, this.steelMat);
    girder.position.set(0, 3.65, 0);
    girder.castShadow = true;
    girder.receiveShadow = true;
    this.group.add(girder);

    // Front Dynamic Brand Plaque (METRO B-10 or custom name)
    // Positioned on the right side of the front beam face so it remains completely visible at rest
    const plaqueGeo = new THREE.PlaneGeometry(2.8, 0.65);
    const plaque = new THREE.Mesh(plaqueGeo, this.signMat);
    plaque.position.set(1.4, 3.65, 0.405);
    this.group.add(plaque);

    // Bellows / accordion protective rack along the top of the crossbeam
    const bellowsGeo = new THREE.BoxGeometry(7.8, 0.18, 0.65);
    const topBellows = new THREE.Mesh(bellowsGeo, this.bellowsMat);
    topBellows.position.set(0, 4.16, 0);
    topBellows.castShadow = true;
    this.group.add(topBellows);

    // Bottom guide linear rails under the girder where the saw carriage traverses
    const bottomRailGeo = new THREE.BoxGeometry(7.6, 0.08, 0.5);
    const bottomRail = new THREE.Mesh(bottomRailGeo, this.darkSteelMat);
    bottomRail.position.set(0, 3.18, 0);
    this.group.add(bottomRail);
  }

  buildCatwalkAndRailings() {
    const catwalkGroup = new THREE.Group();

    // Catwalk floor platform
    const platformGeo = new THREE.BoxGeometry(7.4, 0.05, 0.7);
    const platform = new THREE.Mesh(platformGeo, this.catwalkMat);
    platform.position.set(0, 4.3, -0.4);
    platform.castShadow = true;
    platform.receiveShadow = true;
    catwalkGroup.add(platform);

    // Handrails / Safety Railings (horizontal bars and vertical posts)
    // Vertical stanchions
    const postGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8);
    const numPosts = 10;
    const postZ = -0.72;

    for (let i = 0; i < numPosts; i++) {
      const x = -3.5 + (i / (numPosts - 1)) * 7.0;
      const post = new THREE.Mesh(postGeo, this.pipeRailingMat);
      post.position.set(x, 4.7, postZ);
      post.castShadow = true;
      catwalkGroup.add(post);
    }

    // Side safety posts (left and right end gates)
    [-3.5, 3.5].forEach(x => {
      const sidePost = new THREE.Mesh(postGeo, this.pipeRailingMat);
      sidePost.position.set(x, 4.7, -0.05);
      sidePost.castShadow = true;
      catwalkGroup.add(sidePost);

      // Side top rail
      const sideRailGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8);
      sideRailGeo.rotateX(Math.PI / 2);
      const sideRailTop = new THREE.Mesh(sideRailGeo, this.pipeRailingMat);
      sideRailTop.position.set(x, 5.05, -0.38);
      catwalkGroup.add(sideRailTop);

      const sideRailMid = new THREE.Mesh(sideRailGeo, this.pipeRailingMat);
      sideRailMid.position.set(x, 4.7, -0.38);
      catwalkGroup.add(sideRailMid);
    });

    // Top horizontal handrail pipe
    const topRailGeo = new THREE.CylinderGeometry(0.022, 0.022, 7.1, 8);
    topRailGeo.rotateZ(Math.PI / 2);
    const topRail = new THREE.Mesh(topRailGeo, this.pipeRailingMat);
    topRail.position.set(0, 5.05, postZ);
    topRail.castShadow = true;
    catwalkGroup.add(topRail);

    // Middle horizontal safety rail pipe
    const midRailGeo = new THREE.CylinderGeometry(0.016, 0.016, 7.1, 8);
    midRailGeo.rotateZ(Math.PI / 2);
    const midRail = new THREE.Mesh(midRailGeo, this.pipeRailingMat);
    midRail.position.set(0, 4.7, postZ);
    catwalkGroup.add(midRail);

    // Kickplate along bottom edge of catwalk
    const kickplateGeo = new THREE.BoxGeometry(7.1, 0.1, 0.02);
    const kickplate = new THREE.Mesh(kickplateGeo, this.pipeRailingMat);
    kickplate.position.set(0, 4.38, postZ);
    catwalkGroup.add(kickplate);

    this.group.add(catwalkGroup);
  }

  buildTopEquipment() {
    const equipGroup = new THREE.Group();

    // 1. Blue Electrical/Hydraulic Control Unit Box (seen left of center on catwalk)
    const blueBoxGeo = new THREE.BoxGeometry(0.65, 0.55, 0.5);
    const blueBox = new THREE.Mesh(blueBoxGeo, this.blueMat);
    blueBox.position.set(-0.2, 4.6, -0.4);
    blueBox.castShadow = true;
    equipGroup.add(blueBox);

    // Blue box accent / latch / cable glands
    const latchGeo = new THREE.BoxGeometry(0.08, 0.1, 0.04);
    const latch = new THREE.Mesh(latchGeo, this.pipeRailingMat);
    latch.position.set(-0.2, 4.6, -0.14);
    equipGroup.add(latch);

    // Blue hydraulic accumulator bottle
    const bottleGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.35, 16);
    const bottleMat = new THREE.MeshStandardMaterial({ color: 0x3d70d9, metalness: 0.5, roughness: 0.3 });
    const bottle = new THREE.Mesh(bottleGeo, bottleMat);
    bottle.position.set(0.7, 4.5, -0.4);
    equipGroup.add(bottle);

    // 2. Central Motor Housing / Ventilated Cage
    const cageWidth = 1.1;
    const cageHeight = 0.95;
    const cageDepth = 0.85;

    // Slotted/grated cage box
    const cageGeo = new THREE.BoxGeometry(cageWidth, cageHeight, cageDepth);
    const cageMat = new THREE.MeshStandardMaterial({
      color: 0x727980,
      metalness: 0.7,
      roughness: 0.4,
      wireframe: false
    });
    const motorCage = new THREE.Mesh(cageGeo, cageMat);
    motorCage.position.set(0.65, 5.0, 0.05);
    motorCage.castShadow = true;
    equipGroup.add(motorCage);

    // Louvers / vents on cage front and sides
    const louverGeo = new THREE.BoxGeometry(0.8, 0.03, 0.02);
    const louverMat = new THREE.MeshStandardMaterial({ color: 0x22262a });
    for (let l = 0; l < 8; l++) {
      const louver = new THREE.Mesh(louverGeo, louverMat);
      louver.position.set(0.65, 4.65 + l * 0.08, 0.48);
      equipGroup.add(louver);
    }

    // Heavy electric drive motor inside/on top
    const motorBodyGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.65, 24);
    motorBodyGeo.rotateZ(Math.PI / 2);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x2a3845, metalness: 0.8, roughness: 0.3 });
    const motor = new THREE.Mesh(motorBodyGeo, motorMat);
    motor.position.set(0.65, 4.95, 0.05);
    equipGroup.add(motor);

    this.group.add(equipGroup);
  }

  buildEndCarriages() {
    // End carriages that slide along the longitudinal rails at X = -4.2 and X = 4.2
    [-4.2, 4.2].forEach(x => {
      const truckGroup = new THREE.Group();

      // Carriage block
      const carriageGeo = new THREE.BoxGeometry(0.7, 0.7, 1.4);
      const carriage = new THREE.Mesh(carriageGeo, this.tealMat);
      carriage.position.set(x, 3.65, 0);
      carriage.castShadow = true;
      truckGroup.add(carriage);

      // Steel wheel covers / bearing brackets
      const wheelCoverGeo = new THREE.BoxGeometry(0.76, 0.3, 1.45);
      const wheelCover = new THREE.Mesh(wheelCoverGeo, this.darkSteelMat);
      wheelCover.position.set(x, 3.35, 0);
      truckGroup.add(wheelCover);

      // Drive motor / encoder on left truck
      if (x < 0) {
        const driveMotorGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.45, 16);
        driveMotorGeo.rotateZ(Math.PI / 2);
        const driveMotor = new THREE.Mesh(driveMotorGeo, this.steelMat);
        driveMotor.position.set(x - 0.45, 3.65, 0.2);
        truckGroup.add(driveMotor);
      }

      this.group.add(truckGroup);
    });
  }
}
