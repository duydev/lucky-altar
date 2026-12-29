# Lucky Altar

[Tiếng Việt](README.md)

A pixel-art altar to Thần Tài and Ông Địa, the Vietnamese gods of wealth and land, made for fun. Light incense, strike the wooden fish, bow, draw a fortune, ring the bell and collect merit. Play it in the browser or keep it floating on your desktop as a widget. The game itself is in Vietnamese.

**Play:** https://lucky-altar.pages.dev

![Lucky Altar](web/og.png)

- No ads, no account, no server. Progress stays on your device.
- The web version is plain HTML, CSS and JavaScript with no build step.
- The desktop version uses [Tauri 2](https://tauri.app) and embeds the same web code.

## Desktop widget

- **Move:** drag it by any part of the altar.
- **Toolbar:** appears on hover. The pin toggles always-on-top, +/− resize, X hides to the tray.
- **Settings:** right-click the altar to toggle always-on-top, start at login and the daily check for new versions on GitHub.
- **Tray:** left-click brings the altar back; right-click opens a menu with transparency, about and quit.

**Download:** [latest release](https://github.com/duydev/lucky-altar/releases/latest) for Windows, Ubuntu/Linux and macOS.

Tested by hand on Windows 10. On Linux and macOS only an automated check confirms that the app starts; [reports](https://github.com/duydev/lucky-altar/issues) are very welcome.

## Run from source

Web, with [Node.js](https://nodejs.org) 22 or later. No `npm install` needed:

```sh
npm start
```

Then open http://localhost:8000.

Desktop, with [Rust](https://rustup.rs) and [Tauri's system libraries](https://tauri.app/start/prerequisites/):

```sh
cargo run --release --manifest-path src-tauri/Cargo.toml
```

## Learn more

[Architecture](docs/ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Releasing](docs/RELEASING.md) · [Palette](docs/design/palette.md)

## License

[MIT](LICENSE). The images in `source/` were made with ChatGPT and normalised by the script in this repository. The [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) font is loaded from Google Fonts under its own license (SIL OFL). The desktop app includes other open source libraries; each release lists them with their licenses in `THIRD_PARTY_LICENSES.txt`.
