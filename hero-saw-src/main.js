import { SceneManager } from './scene/SceneManager.js';
import { BridgeSawMachine } from './machine/BridgeSawMachine.js';
import { CutController } from './interaction/CutController.js';
import { SoundEffects } from './effects/SoundEffects.js';

// DOM Elements
const container = document.getElementById('canvas-container');
const heroSection = document.getElementById('hero');
const scrollCue = document.getElementById('hero-scroll-cue');

// 1. Initialize Scene & 3D Machine
const sceneManager = new SceneManager(container);
window.sceneManager = sceneManager;

// Configure default machine with Satyam Enterprises on stone and developer contact on beam
const machine = new BridgeSawMachine({
  machineName: 'janhaviwebdev@gmail.com',
  machineSubtitle: 'contact to build your own website',
  stoneText: 'Satyam Enterprises',
  graniteType: 'black',
  machineColor: 0x5cb3aa
});
sceneManager.scene.add(machine.group);

// Set extreme spark shower intensity
machine.setSparksEnabled(true);
machine.setSparkIntensity(2.8);

// 2. Initialize Sound Engine (Optional procedural audio on interaction)
const soundEffects = new SoundEffects();
let audioStarted = false;
window.addEventListener('click', () => {
  if (!audioStarted) {
    soundEffects.init();
    audioStarted = true;
  }
}, { once: true });

// 3. Initialize Pinned Scroll Controller
let currentCutProgress = 0;
const cutController = new CutController({
  heroContainer: heroSection,
  onProgressChange: (progress) => {
    currentCutProgress = progress;
    // Fade out scroll cue once user starts scrolling
    if (scrollCue) {
      if (progress > 0.04) {
        scrollCue.style.opacity = '0';
        scrollCue.style.pointerEvents = 'none';
      } else {
        scrollCue.style.opacity = '1';
      }
    }
  }
});
cutController.setHeroContainer(heroSection);

// 4. Smooth Animation Loop
let lastTime = performance.now();

function animate(currentTime) {
  requestAnimationFrame(animate);

  const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
  lastTime = currentTime;

  // Update cutting progression from page scroll
  const progress = cutController.update(delta);

  // Update machine motion, stone split, water mist, and extreme sparks
  const cuttingInfo = machine.update(progress, delta);

  // Update optional synthesized sound
  if (audioStarted) {
    soundEffects.update(progress, cuttingInfo.isCutting);
  }

  // Render 3D scene
  sceneManager.render();
}

requestAnimationFrame(animate);
