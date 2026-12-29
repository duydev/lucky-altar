// Web page: scales the altar to the window, moves the toolbar into HTML and lets the sky fill the page.
import { paintBackground, painter } from '../background.js';
import { $, SCENE_SIZE } from '../dom.js';
import { TOOLBAR } from '../sprites.js';
import { equipped } from '../state.js';
import { fitCanvas } from './canvas.js';

/** Visible part of the scene: skips the strip kept for the desktop toolbar and the empty sides. */
const CROP = { x: 8, y: 30, width: 304, height: 290 };
/** Where the floor starts, in scene coordinates. */
const GROUND = 300;
const ZOOM = { key: 'banTho.web', min: 0.6, max: 1, step: 0.1 };

const root = document.documentElement;
let view;
let sky;
let bar;
let zoomFactor = 1;
/** CSS pixels per art pixel. */
let scale = 1;

function fit() {
  const viewportWidth = root.clientWidth;
  const dpr = devicePixelRatio || 1;
  // Phone held sideways: the toolbar goes next to the altar instead of below it.
  const wide = viewportWidth > innerHeight * 1.15 && innerHeight < 600;
  root.classList.toggle('wide', wide);

  const main = $('main');
  const style = getComputedStyle(main);
  const width = viewportWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = innerHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const others = [$('header'), bar, $('#lit'), $('.credit')];
  const used = others.reduce((sum, el) => sum + el.offsetHeight, 32);
  const freeWidth = wide ? width - 250 : width;
  const freeHeight = wide ? height : height - used;
  scale = Math.max(0.6, Math.min(freeWidth / CROP.width, freeHeight / CROP.height)) * zoomFactor;

  view.style.width = `${CROP.width * scale}px`;
  view.style.height = `${CROP.height * scale}px`;
  const stage = $('#stage');
  stage.style.width = `${SCENE_SIZE * scale}px`;
  stage.style.marginLeft = `${-CROP.x * scale}px`;
  stage.style.marginTop = `${-CROP.y * scale}px`;
  fitCanvas(scale * dpr, 8);
  paintSky();
}

function paintSky() {
  const width = Math.ceil(innerWidth / scale);
  const height = Math.ceil(Math.max(innerHeight, root.clientHeight) / scale);
  if (sky.width !== width || sky.height !== height) {
    sky.width = width;
    sky.height = height;
  }
  sky.style.width = `${width * scale}px`;
  sky.style.height = `${height * scale}px`;

  const box = view.getBoundingClientRect();
  const visible = Boolean(view.offsetParent);
  paintBackground(painter(sky.getContext('2d')), {
    kind: equipped('bg'),
    width,
    height,
    ground: visible ? Math.round(box.top / scale + GROUND - CROP.y) : height - 24,
    moon: {
      x: Math.max(14, Math.round(box.left / scale) + 12),
      y: Math.max(14, Math.round(box.top / scale) + 14),
    },
    time: performance.now(),
  });
}

function createToolbar(runAction) {
  const nav = document.createElement('nav');
  nav.id = 'bar';
  for (const { action, label } of TOOLBAR) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.innerHTML = `<img src="sprites/ic_${action}.png" alt=""><span>${label}</span>`;
    button.addEventListener('click', () => {
      button.classList.remove('go');
      void button.offsetWidth; // restart the CSS animation
      button.classList.add('go');
      runAction(action);
    });
    nav.append(button);
  }
  return nav;
}

function setHidden(hidden) {
  $('#stage').hidden = hidden;
  $('#reopen').hidden = !hidden;
}

export const web = {
  toolbarInScene: false,
  openSettings: null,
  toolbarVisible: () => false,
  sceneHasBackground: () => false,
  isPinned: () => false,
  togglePin: () => 'Ghim nổi trên màn hình là việc của bản desktop. Bản web chưa ghim được.',

  init({ runAction }) {
    root.classList.add('web');
    const stage = $('#stage');
    view = document.createElement('div');
    view.id = 'view';
    stage.before(view);
    view.append(stage);
    sky = document.createElement('canvas');
    sky.id = 'sky';
    sky.setAttribute('aria-hidden', 'true');
    document.body.prepend(sky);
    bar = createToolbar(runAction);
    view.after(bar);

    try {
      zoomFactor = Number(localStorage.getItem(ZOOM.key)) || 1;
    } catch {
      // Storage is blocked: start at full size.
    }
    $('#reopen').addEventListener('click', () => {
      setHidden(false);
      fit();
    });
    addEventListener('resize', fit);
    setInterval(paintSky, 500); // stars twinkle
    fit();
    document.fonts?.ready.then(fit);
  },

  zoom(direction) {
    const wanted = Math.min(ZOOM.max, Math.max(ZOOM.min, zoomFactor + direction * ZOOM.step));
    const next = Math.round(wanted * 10) / 10;
    if (next === zoomFactor) return false;
    zoomFactor = next;
    try {
      localStorage.setItem(ZOOM.key, String(zoomFactor));
    } catch {
      // Not remembered, still applied.
    }
    fit();
    return true;
  },

  hide() {
    setHidden(true);
    $('#reopen').focus();
  },

  backgroundPicked: paintSky,
};
