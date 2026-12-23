# Laptop Hours

A desktop widget for macOS that shows how long you are at your Mac: today, by hour over the last 7 days, and by day over the last 36 weeks.

![Laptop Hours on a desktop, with sample data](preview.png)

## Install with your coding agent

Paste this into Claude Code, Codex or any agent that can run commands on your Mac:

```
Install the desktop widget from https://github.com/Mortify4315/laptop-hours-widget on this Mac by following its AGENTS.md.
```

## Install by hand

You need macOS 12 or later.

1. Install [Übersicht](https://tracesof.net/uebersicht) (free), or run `brew install --cask ubersicht`.
2. Open Übersicht, click its icon in the menu bar and open the widgets folder.
3. Copy the `laptop-hours.widget` folder from this repository into it.
4. Turn on launch at login in Übersicht's preferences, so no day is missed.

## What it counts

- Every minute in which you used the keyboard, mouse or trackpad. After 5 minutes without any of them you count as away, so watching a video without touching the Mac does not count.
- Only while Übersicht is running, and only from the day you install it. The heat maps fill up over time.
- Yellow is the current hour, and today.

## Settings

Edit the lines at the top of `laptop-hours.widget/index.jsx`: colours, size, position, and how many minutes count as away. On a bright wallpaper, set `INK` to `"#10141f"`.

## Privacy

The widget asks macOS how long ago the last input was. It does not see which app you use or what you type, needs no special permission, and sends nothing anywhere. It stores one line per active minute in `~/Library/Application Support/Laptop Hours/minutes.txt`.

## License

MIT, see [LICENSE](LICENSE). The digits are a subset of [League Gothic](https://github.com/theleagueof/league-gothic), under the SIL Open Font License, see [OFL.txt](OFL.txt).
