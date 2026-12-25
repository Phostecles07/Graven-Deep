# Graven Deep

A pixel art action RPG in one HTML file, with a Windows app that updates itself from this private repository.

**Playing on Windows:** download `Graven-Deep.exe` from [Releases](../../releases), run it, and choose "Turn on updates" on the title screen once. After that the game looks for a new version every time it starts.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/`, `font/`, `vendor/` | The game's source. Edit this. |
| `game/` | The built game and its `version.json`. The Windows app downloads these two files from `main`. |
| `desktop/` | The Windows app: window, updater, key storage. |
| `build/` | Packaging for the exe. |
| `test/` | Updater tests, and a check that runs the real exe on Windows. |

## Releasing

- **A game change:** edit `src/`, run `bash build.sh`, and commit `src/` together with `game/`. Merging to `main` publishes it. No new exe is needed.
- **A change to the Windows app:** also raise `version` in `desktop/package.json`. Merging to `main` builds a new exe under Releases. If the game then needs that app, raise its major version and set `shell` in `game/version.json` to match.
- **To undo a bad version:** revert the change and run `bash build.sh` again. The build number must always go up, because the app never goes back to a lower one.

## The key

The app reads this repository with a fine-grained GitHub key that has read-only access to contents. The player pastes it once. It is encrypted by Windows and kept outside this repository. Never commit a key.

three.js is included under the MIT licence, see `vendor/three-LICENSE`.
