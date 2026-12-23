# Laptop Hours: instructions for agents

You are probably here because someone asked you to install this widget on their Mac. Do the steps in order, run the checks yourself, and stop only where a step says to ask.

The product is the folder `laptop-hours.widget`, which runs inside the free app Übersicht. There is nothing to build.

| File | What |
|---|---|
| `index.jsx` | The widget: counts and draws. Replaced by updates. |
| `update.jsx` | Downloads a new `index.jsx` from the `release` branch once an hour. Shows nothing. |
| `lib/settings.js` | The person's settings. Never touched by updates. |

If a check fails, trust what you see on the Mac over this file.

## Install

Never use `sudo`, and never change privacy or security settings. Nothing here needs either.

Step 3 reuses the variables `widgets` and `new`. If your tool starts a new shell for every command, set them again or use the full paths.

### 1. Check the Mac

```bash
sw_vers -productVersion
ioreg -c IOHIDSystem | awk '/"HIDIdleTime"/ { print $NF / 1000000000; exit }'
```

The version must be 12 or later. The second command must print a number: the seconds since the last input. If it prints nothing, see Troubleshooting.

### 2. Install Übersicht, if it is missing

```bash
ls -d /Applications/*bersicht.app ~/Applications/*bersicht.app 2>/dev/null
```

If that prints nothing, use Homebrew when it is there:

```bash
brew install --cask ubersicht
```

Without Homebrew, do not install Homebrew just for this. Download the app from its maker:

```bash
tmp=$(mktemp -d)
curl -fL -o "$tmp/u.zip" https://tracesof.net/uebersicht/releases/Uebersicht-1.6.82.app.zip
ditto -xk "$tmp/u.zip" "$tmp" && mv "$tmp"/*bersicht.app /Applications/
```

Then start it once, so it creates its widgets folder. The first time, macOS asks whether to open an app downloaded from the internet, and `open` waits for the answer. Tell the person to click **Open** before you run this. Übersicht then asks if it may check for its own updates: that choice is theirs.

```bash
open /Applications/*bersicht.app && sleep 5
```

### 3. Copy the widget

```bash
widgets="$HOME/Library/Application Support/Übersicht/widgets"
ls "$widgets"
```

If that folder does not exist, or the person already uses Übersicht with another folder, ask which one is set in Übersicht's preferences and use it as `widgets`.

```bash
src=$(mktemp -d)
curl -fL https://github.com/Mortify4315/laptop-hours-widget/archive/refs/heads/release.tar.gz | tar -xz -C "$src"
new="$src/laptop-hours-widget-release/laptop-hours.widget"
mkdir -p "$widgets/laptop-hours.widget/lib"
[ -f "$widgets/laptop-hours.widget/lib/settings.js" ] || cp "$new/lib/settings.js" "$widgets/laptop-hours.widget/lib/"
cp "$new/index.jsx" "$new/update.jsx" "$widgets/laptop-hours.widget/"
osascript -e 'tell application id "tracesOf.Uebersicht" to refresh'
```

If `osascript` is refused, quit and reopen Übersicht instead.

If you installed Übersicht in step 2, delete its sample files `GettingStarted.jsx` and `logo.png` from `"$widgets"`. If it was there before, leave every other widget alone.

### 4. Check that it counts

Ask the person to touch the trackpad, wait 30 seconds, then run:

```bash
tail -n 1 "$HOME/Library/Application Support/Laptop Hours/minutes.txt"; date "+%Y-%m-%d %H:%M"
```

The date and time in both lines must match, give or take a minute.

### 5. Ask the person to look at the desktop

It sits in the top left corner and is about 620 by 540 px. Ask if it is there, easy to read, and in a good place. Change the installed `lib/settings.js` if not:

| Wish | Constant |
|---|---|
| Bright wallpaper, white text is hard to read | `INK = "#10141f"` |
| Smaller or bigger | `SIZE`, for example `0.8` or `1.2` |
| Somewhere else | `LEFT` and `TOP`, in px |
| Other accent colour | `NOW` |
| Longer or shorter pause before they count as away | `AWAY_AFTER`, in minutes |

Übersicht reloads the widget when the file is saved.

### 6. Start at login

The widget only counts while Übersicht runs. Ask the person to turn on launch at login in Übersicht's preferences (menu bar icon, then Preferences).

### 7. Report

Tell the person, in their language:

- It counts from now on, so the heat maps start empty and fill up over days.
- 5 minutes without keyboard, mouse or trackpad counts as away. Watching a video does not count.
- The hours never leave the Mac, and it does not record apps or typing.
- It updates itself: once an hour it checks GitHub for a new version that passed the automatic test. `AUTO_UPDATE = false` in `lib/settings.js` turns that off.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Laptop Hours can't read your activity" | Run the `ioreg` command from step 1. If it prints nothing, look at `ioreg -c IOHIDSystem \| grep -i idle` and adjust the `idle=` line in `index.jsx`. If it does print a number, check that `~/Library/Application Support/Laptop Hours/minutes.txt` is writable. |
| No widget at all | Check that Übersicht is running and that the file is in the folder set in its preferences. In the menu bar icon, check that the widget is not hidden. |
| A red error on the desktop | It names the file and line. Most often `lib/settings.js` was edited badly. |
| Hours are missing | Übersicht was not running, or there was no input for `AWAY_AFTER` minutes. |

If you had to change `index.jsx` to make it work, set `AUTO_UPDATE = false`, because the next update would undo your change. Tell the person what you changed, so they can pass it on to the author. Do not open an issue or pull request unless they ask.

## Update

It updates itself. To force it, repeat steps 3 to 5: settings and recorded hours are kept.

## Uninstall

Delete `laptop-hours.widget` from the widgets folder. Ask before you delete `~/Library/Application Support/Laptop Hours`: it holds all recorded hours. Remove Übersicht only if the person wants that too.

## Changing the code

- A push to `main` runs `tests/mac.sh` on a real Mac in GitHub Actions. Only if it passes on the Intel Mac does the `release` branch move (the Apple silicon run is extra, because those machines are often not available), and every installed widget picks that up within an hour. Never push to `release` by hand.
- `update.jsx` does not update itself, so keep it small and right. `index.jsx` must end with the line `// end of laptop-hours`, or the updater ignores it.
- A new setting needs a default in the destructuring at the top of `index.jsx`, because installed `lib/settings.js` files do not get it.
- `command` runs in `bash` every 20 seconds with macOS tools only (`ioreg`, `awk`, `tail`, `cut`, `date`). Keep it working with bash 3.2 and BSD awk, and print nothing to stderr: Übersicht treats that as an error.
- One line in `minutes.txt` is `<epoch minute> <YYYY-MM-DD> <HH:MM>` in local time. Übersicht runs the widget once per display, so duplicate lines can appear and are skipped when reading.
- `render` gets the lines `H` (minutes per hour), `S` (stretches without a break) and `N` (the current minute), or a single `E` when the activity cannot be read.
