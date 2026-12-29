// Web page: scales the altar to the window, moves the toolbar into HTML and lets the sky fill the page.
import { paintBackground, painter } from '../background.js';
import { COMMIT } from '../build.js';
import { $, SCENE_SIZE } from '../dom.js';
import { TOOLBAR } from '../sprites.js';
import { equipped } from '../state.js';
import { VERSION } from '../version.js';
import { fitCanvas } from './canvas.js';

/** Visible part of the scene: skips the strip kept for the desktop toolbar and the empty sides. */
const CROP = { x: 8, y: 30, width: 304, height: 290 };
/** Where the floor starts, in scene coordinates. */
const GROUND = 300;
/** Buttons that only make sense for a floating window: the page already fits the screen by itself. */
const DESKTOP_ONLY = new Set(['pin', 'minus', 'plus', 'close']);

const root = document.documentElement;
let view;
/** Invisible element as tall as the smallest viewport (svh). */
let probe;
let fittedFor = '';
let sky;
let bar;
/** CSS pixels per art pixel. */
let scale = 1;

/** Height that stays put while Safari slides its bars or the page is pulled to reload. */
const stableHeight = () => probe.offsetHeight || innerHeight;
const viewportKey = () => `${root.clientWidth}x${stableHeight()}`;

/** Resizes the altar only for a real change: rotation or a new window size. */
function onResize() {
  if (viewportKey() === fittedFor) paintSky();
  else fit();
}

function fit() {
  fittedFor = viewportKey();
  const viewportWidth = root.clientWidth;
  const dpr = devicePixelRatio || 1;
  // Phone held sideways: the toolbar goes next to the altar instead of below it.
  const viewportHeight = stableHeight();
  const wide = viewportWidth > viewportHeight * 1.15 && viewportHeight < 600;
  root.classList.toggle('wide', wide);

  const main = $('main');
  const style = getComputedStyle(main);
  const width = viewportWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = viewportHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const others = [$('header'), bar, $('#lit'), $('.site')];
  const used = others.reduce((sum, el) => sum + el.offsetHeight, 32);
  const freeWidth = wide ? width - 250 : width;
  const freeHeight = wide ? height : height - used;
  scale = Math.max(0.6, Math.min(freeWidth / CROP.width, freeHeight / CROP.height));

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
  for (const { action, label } of TOOLBAR.filter((item) => !DESKTOP_ONLY.has(item.action))) {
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

export const web = {
  toolbarInScene: false,
  openSettings: null,
  toolbarVisible: () => false,
  sceneHasBackground: () => false,
  isPinned: () => false,

  init({ runAction }) {
    root.classList.add('web');
    $('#version').textContent = COMMIT ? `v${VERSION} · ${COMMIT}` : `v${VERSION}`;
    const stage = $('#stage');
    view = document.createElement('div');
    view.id = 'view';
    stage.before(view);
    view.append(stage);
    sky = document.createElement('canvas');
    sky.id = 'sky';
    sky.setAttribute('aria-hidden', 'true');
    document.body.prepend(sky);
    probe = document.createElement('div');
    probe.id = 'probe';
    probe.setAttribute('aria-hidden', 'true');
    document.body.append(probe);
    bar = createToolbar(runAction);
    view.after(bar);

    addEventListener('resize', onResize);
    setInterval(paintSky, 500); // stars twinkle
    fit();
    document.fonts?.ready.then(fit);
  },

  backgroundPicked: paintSky,
};
