import { Audio } from './Audio.js';

const audio = new Audio();
audio.initialize();
const button = document.querySelector('#droneBtn');
const droneStatus = document.querySelector('#droneStatus');
button?.addEventListener('pointerdown', toggleDrone);

function toggleDrone() {
  audio.toggle();
  droneStatus.innerHTML = audio.on ? 'ON&nbsp; ' : 'OFF';
}

const themeBtn = document.getElementById('themeBtn');
const themeModeText = document.getElementById('themeMode');
const root = document.documentElement;

themeBtn.addEventListener('click', () => {
  const isLight = root.classList.toggle('light-mode');
  let currentTheme = isLight ? 'LIGHT' : 'DARK';
  themeModeText.textContent = currentTheme;
  localStorage.setItem('theme', currentTheme);
});

root.classList.toggle('light-mode', localStorage.getItem('theme') === 'LIGHT');

document.addEventListener('DOMContentLoaded', () => {
  themeModeText.textContent = localStorage.getItem('theme') ?? 'DARK';
});