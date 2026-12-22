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
  const currentTheme = root.getAttribute('data-theme') || 'dark';
  const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', nextTheme);
  themeModeText.textContent = nextTheme;
  try {
    localStorage.setItem('theme', nextTheme);
  } catch (e) {}
});


document.addEventListener('DOMContentLoaded', () => {
  console.log(localStorage.getItem('theme'))
  themeModeText.textContent = localStorage.getItem('theme') ?? 'dark';
});