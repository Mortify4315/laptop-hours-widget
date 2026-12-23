// Keeps index.jsx up to date. It is a widget of its own, so it can still repair index.jsx when that is broken.
// Only versions that passed the test on a real Mac reach the "release" branch.
import * as settings from "./lib/settings";

export const refreshFrequency = 3600000;
export const command = settings.AUTO_UPDATE === false ? "" : `
url="https://raw.githubusercontent.com/Mortify4315/laptop-hours-widget/release/laptop-hours.widget/index.jsx"
here="laptop-hours.widget/index.jsx"
[ -w "$here" ] && new=$(mktemp) || exit 0
if curl -fsSL -m 30 "$url" -o "$new" 2>/dev/null && [ "$(tail -n 1 "$new")" = "// end of laptop-hours" ] && ! cmp -s "$new" "$here"; then
  cat "$new" > "$here"
fi
rm -f "$new"
`;
export const render = () => <span />;
