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
loadSprites().then(startScene);
