import { createHotspots, runAction } from './actions.js';
import { updateHud } from './hud.js';
import { platform } from './platform/index.js';
import { startScene } from './scene.js';
import { greetNewDay } from './screens.js';
import { loadSprites } from './sprites.js';

createHotspots();
greetNewDay();
updateHud();
platform.init({ runAction });
setInterval(updateHud, 1000); // incense burns out on its own
// The page stays hidden until the saved numbers, the pictures and the font are in (see base.css).
Promise.all([loadSprites(), document.fonts.ready]).then(() => {
  startScene();
  document.body.classList.remove('loading');
});
