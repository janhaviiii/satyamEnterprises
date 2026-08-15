import * as THREE from 'three';
import {
  createGraniteTexture,
  createGraniteBumpTexture
} from '../utils/ProceduralTextures.js';

/**
 * Builds the heavy granite stone block on its turntable cart bed with:
 * - High-res procedural stone texture & bump map
 * - Inscribed name on the FRONT side (+Z) of the stone block for direct front visibility
 * - Longitudinal cutting along the length (X-axis)
 * - Progressive kerf opening and front slab separation
 */
export class StoneBlock {
  constructor(textGenerator, options = {}) {
    this.textGenerator = textGenerator;
    this.group = new THREE.Group();
    this.group.name = 'StoneBlock';

    this.graniteType = options.graniteType || 'grey';
    this.stoneText = options.stoneText || 'ROYAL GRANITE CO.';

    // Stone dimensions
    this.blockLength = 4.0; // Length along X
    this.blockHeight = 1.15; // Height along Y
    this.totalDepth = 1.8;  // Total depth along Z
    this.cutZ = 0.55;       // Longitudinal cut line at Z = 0.55

    this.initMaterials();
    this.buildTurntableCart();
    this.buildStoneBlock();
  }

  initMaterials() {
    this.graniteMap = createGraniteTexture(this.graniteType);
    this.graniteBump = createGraniteBumpTexture();

    // Natural stone material for top, bottom, and outer sides
    this.stoneMat = new THREE.MeshStandardMaterial({
      map: this.graniteMap,
      bumpMap: this.graniteBump,
      bumpScale: 0.04,
      roughness: 0.85,
      metalness: 0.05
    });

    // Inscribed front-side surface material (+Z)
    this.inscribedMat = new THREE.MeshStandardMaterial({
      map: this.textGenerator.stoneTexture,
      bumpMap: this.graniteBump,
      bumpScale: 0.02,
      roughness: 0.70,
      metalness: 0.1
    });

    // Freshly cut internal granite face along the cut plane
    this.cutFaceMat = new THREE.MeshStandardMaterial({
      map: this.graniteMap,
      bumpMap: this.graniteBump,
      bumpScale: 0.02,
      roughness: 0.40, // Wet diamond-cut polished sheen
      metalness: 0.15,
      color: 0xcccccc
    });

    // Dark kerf cut slot
    this.kerfMat = new THREE.MeshBasicMaterial({ color: 0x0f1012 });

    // Cart base materials
    this.cartTealMat = new THREE.MeshStandardMaterial({
      color: 0x48968e,
      roughness: 0.4,
      metalness: 0.5
    });

    this.steelMat = new THREE.MeshStandardMaterial({
      color: 0x44484d,
      roughness: 0.3,
      metalness: 0.8
    });
  }

  setGraniteType(type) {
    this.graniteType = type;
    this.graniteMap = createGraniteTexture(type);
    this.stoneMat.map = this.graniteMap;
    this.stoneMat.needsUpdate = true;
    this.cutFaceMat.map = this.graniteMap;
    this.cutFaceMat.needsUpdate = true;
    this.updateStoneText(this.stoneText);
  }

  updateStoneText(text) {
    this.stoneText = text;
    this.textGenerator.updateStoneText(text, this.graniteType);
  }

  buildTurntableCart() {
    this.cartGroup = new THREE.Group();

    // Rectangular trolley frame underneath the stone block
    const cartBaseGeo = new THREE.BoxGeometry(4.4, 0.22, 2.4);
    const cartBase = new THREE.Mesh(cartBaseGeo, this.cartTealMat);
    cartBase.position.set(0, 0.11, 0.55);
    cartBase.castShadow = true;
    cartBase.receiveShadow = true;
    this.cartGroup.add(cartBase);

    // Turntable center ring
    const tableRingGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.08, 32);
    const tableRing = new THREE.Mesh(tableRingGeo, this.steelMat);
    tableRing.position.set(0, 0.26, 0.55);
    this.cartGroup.add(tableRing);

    // Bogie ground rails underneath
    [-0.45, 1.55].forEach(z => {
      const railGeo = new THREE.BoxGeometry(5.2, 0.05, 0.08);
      const rail = new THREE.Mesh(railGeo, this.steelMat);
      rail.position.set(0, 0.025, z);
      this.cartGroup.add(rail);

      [-1.8, 0, 1.8].forEach(x => {
        const wheelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.07, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        const wheel = new THREE.Mesh(wheelGeo, this.steelMat);
        wheel.position.set(x, 0.08, z);
        this.cartGroup.add(wheel);
      });
    });

    this.group.add(this.cartGroup);
  }

  buildStoneBlock() {
    const baseElevation = 0.3 + this.blockHeight / 2; // Y = 0.875

    this.blockAssembly = new THREE.Group();

    // 1. REAR BASE BLOCK (Behind the cut line: Z from -0.35 to 0.55, depth = 0.9)
    const rearDepth = 0.9;
    const rearCenterZ = this.cutZ - rearDepth / 2; // 0.55 - 0.45 = 0.10
    const rearGeo = new THREE.BoxGeometry(this.blockLength, this.blockHeight, rearDepth);

    // Materials [+X, -X, +Y, -Y, +Z, -Z]
    const rearMaterials = [
      this.stoneMat,   // +X: right end
      this.stoneMat,   // -X: left end
      this.stoneMat,   // +Y: top
      this.stoneMat,   // -Y: bottom
      this.cutFaceMat, // +Z: front face (cut face along cut line)
      this.stoneMat    // -Z: rear face
    ];

    this.rearBlock = new THREE.Mesh(rearGeo, rearMaterials);
    this.rearBlock.position.set(0, baseElevation, rearCenterZ);
    this.rearBlock.castShadow = true;
    this.rearBlock.receiveShadow = true;
    this.blockAssembly.add(this.rearBlock);

    // 2. FRONT SLAB BLOCK (In front of cut line: Z from 0.55 to 1.35, depth = 0.8)
    // The FRONT SIDE (+Z face) proudly displays the custom engraved text!
    const frontDepth = 0.8;
    this.defaultFrontCenterZ = this.cutZ + frontDepth / 2; // 0.55 + 0.40 = 0.95
    const frontGeo = new THREE.BoxGeometry(this.blockLength, this.blockHeight, frontDepth);

    // Materials [+X, -X, +Y, -Y, +Z, -Z]
    const frontMaterials = [
      this.stoneMat,     // +X: right end
      this.stoneMat,     // -X: left end
      this.stoneMat,     // +Y: top
      this.stoneMat,     // -Y: bottom
      this.inscribedMat, // +Z: FRONT SIDE FACE (Visible directly from front / camera!)
      this.cutFaceMat    // -Z: rear face (cut face facing the saw)
    ];

    this.frontBlock = new THREE.Mesh(frontGeo, frontMaterials);
    this.frontBlock.position.set(0, baseElevation, this.defaultFrontCenterZ);
    this.frontBlock.castShadow = true;
    this.frontBlock.receiveShadow = true;
    this.blockAssembly.add(this.frontBlock);

    // 3. Progressive Cut Kerf Mesh (Dark slit along length that opens as blade travels along X)
    const kerfGeo = new THREE.BoxGeometry(this.blockLength, this.blockHeight + 0.02, 0.035);
    this.kerfMesh = new THREE.Mesh(kerfGeo, this.kerfMat);
    this.kerfMesh.position.set(0, baseElevation, this.cutZ);
    this.kerfMesh.scale.set(0.001, 1, 1);
    this.blockAssembly.add(this.kerfMesh);

    this.group.add(this.blockAssembly);
  }

  /**
   * Updates stone block cut progress based on scroll
   */
  update(scrollProgress, bladeX) {
    // 0.00 - 0.25: Standby / approach
    // 0.25 - 0.80: Saw blade cuts all the way across along X
    // 0.80 - 1.00: Slab finishes cut and separates forward along Z

    if (scrollProgress < 0.25) {
      this.frontBlock.position.z = this.defaultFrontCenterZ;
      this.kerfMesh.scale.x = 0.001;
      this.cutFaceMat.color.set(0x888888);
    } else if (scrollProgress < 0.80) {
      const cutRatio = (scrollProgress - 0.25) / 0.55;
      // Progressive kerf expands along the length with blade
      this.kerfMesh.scale.x = Math.max(0.01, cutRatio);
      // Slight cut vibration / opening
      this.frontBlock.position.z = this.defaultFrontCenterZ + cutRatio * 0.04;
      this.cutFaceMat.color.set(0xaaaaaa);
    } else {
      // Cut finished: Slab separates cleanly forward along Z!
      const finishRatio = (scrollProgress - 0.80) / 0.20;
      const separation = 0.04 + finishRatio * 0.18; // smooth 0.22 forward shift
      this.frontBlock.position.z = this.defaultFrontCenterZ + separation;
      this.kerfMesh.scale.x = 1.0;
      this.cutFaceMat.color.set(0xd5d5d5);
    }
  }
}
