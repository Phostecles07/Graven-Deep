# Graven Deep

A pixel art action RPG in one HTML file, with a Windows app that updates itself from this repository.

**Playing on Windows:** download `Graven-Deep.exe` from [Releases](../../releases), and run it. The game looks for a new version every time it starts, and progress is kept.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/`, `font/`, `vendor/` | The game's source. Edit this. |
| `art/` | The item pictures. Edit `items.js`, then run `node art/make_items.js`. |
| `game/` | The built game and its `version.json`. The Windows app downloads these two files from `main`. |
| `game/music/` | The soundtrack. Pages on the web load it from beside the game; the Windows app downloads it from `main` once and keeps it. Raise `MUSIC_V` in `src/01c_music.js` when a file changes. |
| `desktop/` | The Windows app: window, updater, key storage. |
| `build/` | Packaging for the exe. |
| `test/` | Updater tests, and a check that runs the real exe on Windows. |

## Releasing

- **A game change:** edit `src/`, run `bash build.sh`, and commit `src/` together with `game/`. Merging to `main` publishes it: installed copies update themselves, and the exe under Releases is rebuilt with the new game.
- **A change to the Windows app:** also raise `version` in `desktop/package.json`. Merging to `main` makes a new release, which players have to download. If the game then needs that app, raise its major version and set `shell` in `game/version.json` to match.
- **To undo a bad version:** revert the change and run `bash build.sh` again. The build number must always go up, because the app never goes back to a lower one.

## If the repository is private

The app then needs a fine-grained GitHub key with read-only access to this repository's contents, pasted once on the Updates screen. Windows encrypts it. Never commit a key.

## The endgame copy

`npm run exe:endgame` in `build/` makes a separate `Graven-Deep-Endgame.exe`. It opens with two filled save files, keeps its own progress, and never updates.

three.js is included under the MIT licence, see `vendor/three-LICENSE`.
