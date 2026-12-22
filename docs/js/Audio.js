import { Distortion, Drift, DroneOsc, Filter, NoiseOsc, Reverb } from './modules/index.js';

export class Audio {
  constructor() {
    this.initialized = false;
    this.runningModules = [];
    this.on = false;
  }

  async toggle() {
    if (!this.initialized) await this.initialize();

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    this.on = !this.on;
    const gain = this.on ? 0.5 : 0;
    this.soundChannel.gain.setTargetAtTime(gain, this.audioCtx.currentTime, 0.25);
  }

  async initialize() {
    this.audioCtx = new AudioContext();

    this.effectChannel = this.audioCtx.createGain();
    this.effectChannel.gain.value = 0.5;
    this.effectChannel.connect(this.audioCtx.destination);

    this.soundChannel = this.audioCtx.createGain();
    this.soundChannel.gain.value = 0;
    this.soundChannel.connect(this.audioCtx.destination);

    const noiseFilter = new Filter(this.audioCtx);
    noiseFilter.frequency = 300;
    noiseFilter.Q = 10;

    const noiseFilterDrift = new Drift(this.audioCtx);
    noiseFilterDrift.level = 200;
    this.runningModules.push(noiseFilterDrift);
    noiseFilterDrift.connect(noiseFilter.filter.frequency);

    const noise = new NoiseOsc(this.audioCtx);
    noise.connect(noiseFilter);
    noiseFilter.connect(this.soundChannel);

    const drone = new DroneOsc(this.audioCtx);

    const droneFilter = new Filter(this.audioCtx);
    droneFilter.frequency = 1000;
    droneFilter.Q = 10;
    drone.connect(droneFilter);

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

    // this.tick();
    this.initialized = true;
  }

  tick() {
    this.runningModules.forEach((module) => {
      module.update();
    });
    requestAnimationFrame(this.tick.bind(this));
  }
}