// The game runs as a web page and as a floating desktop widget. Whatever differs between the two
// lives behind this object; the rest of the code never checks where it is running.
//
// A platform provides:
//   init({ runAction })    set up the page; called once, before the first frame
//   isPinned()             whether to mark the pin icon as active
//   toolbarInScene         true if the toolbar is drawn on the canvas instead of in HTML
//   toolbarVisible()       whether to draw it in this frame
//   sceneHasBackground()   whether the scene paints its own wall
//   backgroundPicked()     the player chose a background in the shop
//   openSettings           opens platform settings, or null if there are none
//
// Desktop only, behind toolbar buttons the web page does not show:
//   zoom(direction)        resize one step (-1 or 1); false (or a promise of it) at the limit
//   togglePin()            returns the message to show
//   hide()                 put the altar away
import { desktop } from './desktop.js';
import { web } from './web.js';

export const platform = window.__TAURI__ ? desktop : web;
