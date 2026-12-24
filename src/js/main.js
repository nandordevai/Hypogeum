import { Audio } from './Audio.js';

const audio = new Audio();
const button = document.querySelector('#droneBtn');
const droneStatus = document.querySelector('#droneStatus');
button?.addEventListener('click', toggleDrone);

async function toggleDrone() {
  await audio.toggle();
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

document.addEventListener('click', async (e) => {
  const link = e.target.closest('a[href]');
  if (!link || !audio.on) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

  if (
    link.origin !== window.location.origin ||
    link.target === '_blank' ||
    link.hasAttribute('download') ||
    (link.hash && link.pathname === window.location.pathname && link.search === window.location.search)
  ) {
    return;
  }

  e.preventDefault();
  await audio.fadeOut(0.08);
  window.location.href = link.href;
});

document.addEventListener('DOMContentLoaded', () => {
  themeModeText.textContent = localStorage.getItem('theme') ?? 'dark';
});

window.addEventListener('load', () => {
  const tagline = document.querySelector('.tagline');
  tagline.style.opacity = 1;
  tagline.style.transform = 'translateX(0)';
})

const menu = document.querySelector('.header__nav');
const indicator = document.querySelector('.header__link-bg');
const items = document.querySelectorAll('.header__nav-link');

items.forEach(item => {
  item.addEventListener('mouseenter', () => {
    indicator.style.width = `${item.offsetWidth}px`;
    indicator.style.transform = `translateX(${item.offsetLeft}px)`;
    indicator.style.opacity = '1';
  });
});

menu.addEventListener('mouseleave', () => {
  indicator.style.opacity = '0';
});