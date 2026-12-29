# Architecture

One game, two shells. `web/` holds the whole game and is published as is. `src-tauri/` embeds the same folder in a native window. There is no bundler: browsers load the ES modules directly.

## Web (`web/js/`)

| Module                    | Role                                                       |
| ------------------------- | ---------------------------------------------------------- |
| `main.js`                 | Starts everything                                          |
| `content.js`              | Fortunes, quotes and shop items; no logic                  |
| `state.js`                | Progress, save format, buying, daily streak                |
| `actions.js`              | What each click does, and where the clickable areas are    |
| `scene.js`                | Draws the altar on a 320 × 320 canvas                      |
| `effects.js`              | Animations, smoke, coins and sparks                        |
| `background.js`           | Walls and night sky, used by the scene and by the web page |
| `hud.js`                  | Counters, floating text, speech bubbles, toasts            |
| `dialog.js`, `screens.js` | The dialog, and what it shows                              |
| `audio.js`                | Synthesised sounds                                         |
| `platform/`               | Everything that differs between web and desktop            |

`platform/index.js` picks `web.js` or `desktop.js` and documents the interface both provide. Other modules use that interface and never check where they run.

- **Web:** crops the scene, puts the toolbar in HTML, and paints the sky over the whole page.
- **Desktop:** draws the toolbar on the canvas on hover, and forwards window actions to Rust.

Styles follow the same split: `base.css`, `web.css`, `desktop.css`.

## Desktop (`src-tauri/src/`)

| Module        | Role                                                |
| ------------- | --------------------------------------------------- |
| `main.rs`     | Setup and window events                             |
| `settings.rs` | Pin, transparency, size and position, saved as JSON |
| `window.rs`   | Placing and resizing the window                     |
| `tray.rs`     | Tray icon and menu                                  |
| `updater.rs`  | Finding and installing new versions                 |
| `commands.rs` | Functions the page can call                         |

Rust owns the window settings. The page asks for a change through a command; Rust applies it and sends a `desktop:settings-changed` event. The tray, the pin button and the settings dialog therefore always agree. Start at login is the exception: it is read from the system each time, because it can be changed elsewhere.

Updates come from `latest.json` in the newest GitHub Release, written by `tools/update-manifest.js`. The page asks Rust to look once a day, unless the player turned that off. Packages are only installed if their signature matches the public key in `tauri.conf.json`.

`HUD_HEIGHT` exists in both `window.rs` and `platform/desktop.js` and must match.

## Where data is stored

- **Progress:** `localStorage`, key `banTho.v1`. The web and desktop versions do not share it.
- **Window settings:** `settings.json` in the `vn.io.duydev.lucky-altar` folder of the user's config directory (`%APPDATA%` on Windows).

## Vocabulary

Sprites and saved fields keep their Vietnamese names.

| Name              | Meaning                        |
| ----------------- | ------------------------------ |
| Thần Tài, Ông Địa | God of wealth, god of the land |
| công đức          | Merit, the game's currency     |
| mõ, dùi mõ        | Wooden fish, its striker       |
| nhang, bát hương  | Incense, incense bowl          |
| quẻ, xăm          | Fortune, fortune sticks        |
| lạy               | Bow                            |
| cóc               | Money toad                     |
