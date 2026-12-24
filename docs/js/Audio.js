import { Distortion, Drift, DroneOsc, Filter, NoiseOsc, Reverb } from './modules/index.js';

export class Audio {
  constructor() {
    this.initialized = false;
    this.initPromise = null;
    this.runningModules = [];
    this.on = false;
  }

  async toggle() {
    if (!this.initialized) {
      if (!this.initPromise) this.initPromise = this.initialize();
      await this.initPromise;
    }

    if (this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }

    this.on = !this.on;
    const now = this.audioCtx.currentTime;
    const targetGain = this.on ? 0.5 : 0;
    const gainParam = this.soundChannel.gain;
    const start = this.audioCtx.currentTime + 0.02;
    gainParam.cancelScheduledValues(now);
    gainParam.setValueAtTime(this.on && gainParam.value < 0.001 ? 0 : gainParam.value, now);
    gainParam.setValueAtTime(this.on && gainParam.value < 0.001 ? 0 : gainParam.value, start);
    gainParam.linearRampToValueAtTime(targetGain, start + 0.25);
  }

  fadeOut(durationSec = 0.08) {
    if (!this.initialized || !this.on || !this.audioCtx) {
      return Promise.resolve();
    }

    const now = this.audioCtx.currentTime;
    const gainParam = this.soundChannel.gain;

    gainParam.cancelScheduledValues(now);
    gainParam.setValueAtTime(gainParam.value, now);
    gainParam.linearRampToValueAtTime(0, now + durationSec);
    this.on = false;

    // Wait slightly longer than the ramp so the audio thread finishes at 0
    return new Promise((resolve) => {
      setTimeout(resolve, durationSec * 1000 + 20);
    });
  }

  async initialize() {
    this.audioCtx = new AudioContext();

    this.effectChannel = this.audioCtx.createGain();
    this.effectChannel.gain.value = 0;
    this.effectChannel.connect(this.audioCtx.destination);

    this.soundChannel = this.audioCtx.createGain();
    this.soundChannel.gain.value = 0;
    this.soundChannel.connect(this.audioCtx.destination);

    const noiseFilter = new Filter(this.audioCtx);
    noiseFilter.frequency = 400;
    noiseFilter.Q = 10;

    const noiseFilterDrift = new Drift(this.audioCtx);
    noiseFilterDrift.level = 20;
    this.runningModules.push(noiseFilterDrift);
    noiseFilterDrift.connect(noiseFilter.filter.frequency);

    const noise = new NoiseOsc(this.audioCtx);
    noise.gain = 0.3;
    noise.connect(noiseFilter);
    noiseFilter.connect(this.soundChannel);

    const droneLow = new DroneOsc(this.audioCtx, 55);
    const droneHi = new DroneOsc(this.audioCtx, 110);

    const droneFilter = new Filter(this.audioCtx);
    droneFilter.frequency = 1000;
    droneFilter.Q = 10;

    droneLow.connect(droneFilter);
    droneLow.gain = 0.3;

    const droneLowDrift = new Drift(this.audioCtx);
    droneLowDrift.speed = 0.05;
    droneLowDrift.level = 20;
    this.runningModules.push(droneLowDrift);
    droneLowDrift.connect(droneLow.output);

    droneHi.connect(droneFilter);
    droneHi.gain = 0.2;

    const droneHiDrift = new Drift(this.audioCtx);
    droneHiDrift.speed = 0.002;
    droneHiDrift.level = 20;
    this.runningModules.push(droneHiDrift);
    droneHiDrift.connect(droneHi.output);

    const droneFilterDrift = new Drift(this.audioCtx);
    droneFilterDrift.level = 300;
    this.runningModules.push(droneFilterDrift);
    droneFilterDrift.connect(droneFilter.filter.frequency);

    const reverb = new Reverb(this.audioCtx);
    await reverb.loadIR('/assets/r1_ortf.wav');
    reverb.mix = 0.7;
    droneFilter.connect(reverb);
    reverb.connect(this.soundChannel);

    const distFilter = new Filter(this.audioCtx);
    distFilter.frequency = 600;
    distFilter.Q = 5;
    distFilter.connect(this.soundChannel);
    distFilter.gain = 0.5;

    const distortion = new Distortion(this.audioCtx);
    distortion.setAmount(200)
    distortion.connect(distFilter);

    this.effectChannel.gain.value = 0.5;

    this.tick();
    this.initialized = true;
  }

  tick() {
    this.runningModules.forEach((module) => {
      module.update();
    });
    requestAnimationFrame(this.tick.bind(this));
  }
}