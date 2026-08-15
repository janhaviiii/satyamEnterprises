/**
 * Zero-asset Web Audio API procedural sound engine for industrial stone cutter:
 * - Electric spindle motor whine
 * - Diamond saw blade spinning air turbulence
 * - High-friction stone grinding and water spray hiss
 */
export class SoundEffects {
  constructor() {
    this.audioCtx = null;
    this.isEnabled = false;
    this.isMuted = true;

    this.motorOsc = null;
    this.motorGain = null;

    this.bladeOsc = null;
    this.bladeGain = null;

    this.cutNoise = null;
    this.cutGain = null;
  }

  init() {
    if (this.audioCtx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();

      // 1. Heavy Motor Hum (low frequency sine + sub-oscillator)
      this.motorOsc = this.audioCtx.createOscillator();
      this.motorOsc.type = 'sawtooth';
      this.motorOsc.frequency.setValueAtTime(65, this.audioCtx.currentTime);

      const motorFilter = this.audioCtx.createBiquadFilter();
      motorFilter.type = 'lowpass';
      motorFilter.frequency.setValueAtTime(220, this.audioCtx.currentTime);

      this.motorGain = this.audioCtx.createGain();
      this.motorGain.gain.setValueAtTime(0, this.audioCtx.currentTime);

      this.motorOsc.connect(motorFilter);
      motorFilter.connect(this.motorGain);
      this.motorGain.connect(this.audioCtx.destination);
      this.motorOsc.start();

      // 2. High Speed Blade Whine
      this.bladeOsc = this.audioCtx.createOscillator();
      this.bladeOsc.type = 'triangle';
      this.bladeOsc.frequency.setValueAtTime(320, this.audioCtx.currentTime);

      this.bladeGain = this.audioCtx.createGain();
      this.bladeGain.gain.setValueAtTime(0, this.audioCtx.currentTime);

      this.bladeOsc.connect(this.bladeGain);
      this.bladeGain.connect(this.audioCtx.destination);
      this.bladeOsc.start();

      // 3. Stone Cutting Friction & Water Spray (Filtered White Noise)
      const bufferSize = this.audioCtx.sampleRate * 2;
      const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const cutFilter = this.audioCtx.createBiquadFilter();
      cutFilter.type = 'bandpass';
      cutFilter.frequency.setValueAtTime(1400, this.audioCtx.currentTime);
      cutFilter.Q.setValueAtTime(1.2, this.audioCtx.currentTime);

      this.cutGain = this.audioCtx.createGain();
      this.cutGain.gain.setValueAtTime(0, this.audioCtx.currentTime);

      whiteNoise.connect(cutFilter);
      cutFilter.connect(this.cutGain);
      this.cutGain.connect(this.audioCtx.destination);
      whiteNoise.start();

      this.isEnabled = true;
    } catch (e) {
      console.warn('Web Audio not available:', e);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (!this.isMuted && !this.audioCtx) {
      this.init();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return !this.isMuted;
  }

  update(scrollProgress, isCutting) {
    if (!this.isEnabled || this.isMuted || !this.audioCtx) return;

    const now = this.audioCtx.currentTime;

    if (scrollProgress > 0.02 && scrollProgress < 0.98) {
      // Motor active
      const motorVol = Math.min(scrollProgress * 2.5, 0.12);
      this.motorGain.gain.setTargetAtTime(motorVol, now, 0.08);
      this.motorOsc.frequency.setTargetAtTime(65 + scrollProgress * 30, now, 0.08);

      // Blade whir
      const bladeVol = Math.min(scrollProgress * 2.0, 0.08);
      this.bladeGain.gain.setTargetAtTime(bladeVol, now, 0.08);
      this.bladeOsc.frequency.setTargetAtTime(280 + scrollProgress * 220, now, 0.08);

      // Stone friction & spray
      if (isCutting) {
        this.cutGain.gain.setTargetAtTime(0.18, now, 0.05);
      } else {
        this.cutGain.gain.setTargetAtTime(0, now, 0.1);
      }
    } else {
      // Idle / spin down
      this.motorGain.gain.setTargetAtTime(0, now, 0.2);
      this.bladeGain.gain.setTargetAtTime(0, now, 0.2);
      this.cutGain.gain.setTargetAtTime(0, now, 0.1);
    }
  }
}
