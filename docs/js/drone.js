// TODO: import drone from The Zone

// Web Audio API Ambient Drone Generator (28Hz Sub-Drone + Layers)
const droneBtn = document.getElementById('droneBtn');
const droneStatus = document.getElementById('droneStatus');
let audioCtx = null;
let droneGain = null;
let oscillators = [];
let isPlayingDrone = false;

function initDrone() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  droneGain = audioCtx.createGain();
  droneGain.gain.setValueAtTime(0, audioCtx.currentTime);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(80, audioCtx.currentTime);
  filter.Q.setValueAtTime(4, audioCtx.currentTime);

  // Sub fundamental oscillator (28Hz)
  const subOsc = audioCtx.createOscillator();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(28, audioCtx.currentTime);

  const subGain = audioCtx.createGain();
  subGain.gain.setValueAtTime(0.5, audioCtx.currentTime);

  // First overtone oscillator (42Hz / subtle fifth-ish resonance)
  const overOsc = audioCtx.createOscillator();
  overOsc.type = 'triangle';
  overOsc.frequency.setValueAtTime(42, audioCtx.currentTime);

  const overGain = audioCtx.createGain();
  overGain.gain.setValueAtTime(0.25, audioCtx.currentTime);

  // Low-frequency modulator (undulating drone, 0.1Hz)
  const lfo = audioCtx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime);
  const lfoGain = audioCtx.createGain();
  lfoGain.gain.setValueAtTime(0.12, audioCtx.currentTime);

  // Connect nodes
  lfo.connect(lfoGain);
  lfoGain.connect(subGain.gain);

  subOsc.connect(subGain);
  overOsc.connect(overGain);

  subGain.connect(filter);
  overGain.connect(filter);

  filter.connect(droneGain);
  droneGain.connect(audioCtx.destination);

  subOsc.start();
  overOsc.start();
  lfo.start();

  oscillators = [subOsc, overOsc, lfo];
}

droneBtn.addEventListener('click', () => {
  if (!audioCtx) {
    initDrone();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  if (!isPlayingDrone) {
    droneGain.gain.setTargetAtTime(0.6, audioCtx.currentTime, 2.5);
    droneBtn.classList.add('drone-toggle--active');
    droneStatus.textContent = '[ON]';
    isPlayingDrone = true;
  } else {
    droneGain.gain.setTargetAtTime(0, audioCtx.currentTime, 1.0);
    droneBtn.classList.remove('drone-toggle--active');
    droneStatus.textContent = '[OFF]';
    isPlayingDrone = false;
  }
});