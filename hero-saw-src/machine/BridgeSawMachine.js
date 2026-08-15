import * as THREE from 'three';
import { GantryFrame } from './GantryFrame.js';
import { Crossbeam } from './Crossbeam.js';
import { CutterHead } from './CutterHead.js';
import { StoneBlock } from './StoneBlock.js';
import { WaterMistParticles } from '../effects/WaterMistParticles.js';
import { SparkSystem } from '../effects/SparkSystem.js';
import { CanvasTextGenerator } from '../utils/CanvasTextGenerator.js';

/**
 * Top-level Bridge Saw Machine replica controller
 */
export class BridgeSawMachine {
  constructor(options = {}) {
    this.group = new THREE.Group();
    this.group.name = 'BridgeSawMachine';

    this.textGenerator = new CanvasTextGenerator();

    this.machineName = options.machineName || 'janhaviwebdev@gmail.com';
    this.machineSubtitle = options.machineSubtitle || 'contact to build your own website';
    this.stoneText = options.stoneText || 'Satyam Enterprises';
    this.graniteType = options.graniteType || 'black';
    this.machineColor = options.machineColor || 0x5cb3aa;

    // Initialize texts
    this.textGenerator.updateBeamText(this.machineName, this.machineSubtitle);
    this.textGenerator.updateStoneText(this.stoneText, this.graniteType);

    // Build sub-assemblies
    this.frame = new GantryFrame({ tealColor: this.machineColor });
    this.group.add(this.frame.group);

    this.crossbeam = new Crossbeam(this.textGenerator, { tealColor: this.machineColor });
    this.group.add(this.crossbeam.group);

    this.cutterHead = new CutterHead({ tealColor: this.machineColor });
    this.group.add(this.cutterHead.group);

    this.stoneBlock = new StoneBlock(this.textGenerator, {
      graniteType: this.graniteType,
      stoneText: this.stoneText
    });
    this.group.add(this.stoneBlock.group);

    // Water coolant spray mist
    this.particles = new WaterMistParticles(500);
    this.group.add(this.particles.group);

    // High-energy extreme incandescent cutting spark shower
    this.sparks = new SparkSystem(1200);
    this.sparks.setIntensity(2.8); // Extreme spark intensity as requested
    this.group.add(this.sparks.group);
  }

  setMachineName(name) {
    this.machineName = name;
    this.crossbeam.updateBeamText(name);
  }

  setStoneText(text) {
    this.stoneText = text;
    this.stoneBlock.updateStoneText(text);
  }

  setGraniteType(type) {
    this.graniteType = type;
    this.stoneBlock.setGraniteType(type);
  }

  setMachineColor(hex) {
    this.machineColor = hex;
    this.frame.setMachineColor(hex);
    this.crossbeam.setMachineColor(hex);
    this.cutterHead.setMachineColor(hex);
  }

  setSparksEnabled(state) {
    this.sparks.setEnabled(state);
  }

  setSparkIntensity(val) {
    this.sparks.setIntensity(val);
  }

  update(scrollProgress, delta = 0.016) {
    // 1. Update saw blade cutter head with full longitudinal travel
    const cuttingInfo = this.cutterHead.update(scrollProgress, delta);

    // 2. Update stone block split along length
    this.stoneBlock.update(scrollProgress, cuttingInfo.bladeX);

    // 3. Update coolant spray mist
    this.particles.update(cuttingInfo, delta);

    // 4. Update incandescent sparks shower
    this.sparks.update(cuttingInfo, delta);

    return cuttingInfo;
  }
}
