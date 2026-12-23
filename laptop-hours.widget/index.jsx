// Laptop Hours: how long you were at your Mac today, this week and over the last months.
// Needs Übersicht (https://tracesof.net/uebersicht). Nothing leaves your Mac.
// The big digits are a subset of League Gothic, see OFL.txt.

// ---- Change these if you like ----
const INK = "#ffffff"; // text and squares. Bright wallpaper: try "#10141f"
const NOW = "#ffd166"; // the current hour
const SIZE = 1; // 0.8 = smaller, 1.2 = bigger
const LEFT = 48; // distance from the left edge, in px
const TOP = 40; // distance from the top edge, in px
const AWAY_AFTER = 5; // minutes without keyboard or mouse that count as away
// ----------------------------------

const WEEKS = 36;

// Runs every 20 seconds. Writes one line per minute in which the keyboard or mouse was used,
// then prints minutes per hour (H) and stretches of work (S).
export const refreshFrequency = 20000;
export const command = `
export LC_ALL=C PATH="$PATH:/usr/sbin"
dir="$HOME/Library/Application Support/Laptop Hours"
file="$dir/minutes.txt"
{ mkdir -p "$dir" && touch "$file"; } 2>/dev/null
idle=$(ioreg -c IOHIDSystem 2>/dev/null | awk '/"HIDIdleTime"/ { printf "%d", $NF / 1000000000; exit }')
now=$(( $(date +%s) / 60 ))
if [ -z "$idle" ] || [ ! -w "$file" ]; then echo "E"; exit 0; fi
last=$(tail -n 1 "$file" | cut -d " " -f 1)
if [ "$idle" -lt ${AWAY_AFTER * 60} ] && [ "$now" != "$last" ]; then echo "$now $(date "+%Y-%m-%d %H:%M")" >> "$file"; fi
awk -v from=$(( now - ${WEEKS * 7 + 7} * 1440 )) '
  NF != 3 || $1 < from || $1 <= prev { next }
  { hours[$2 " " substr($3, 1, 2)]++ }
  prev && $1 - prev <= 2 { prev = $1; next }
  { if (prev) print "S", day, clock, start, prev - start + 1; start = $1; day = $2; clock = $3; prev = $1 }
  END { if (prev) print "S", day, clock, start, prev - start + 1; for (h in hours) print "H", h, hours[h]; print "N", '$now' }
' "$file"
`;

const FONT = "data:font/woff2;base64,d09GMgABAAAAAATwAAsAAAAACPwAAASiAAGZ2wAAAAAAAAAAAAAAAAAAAAAAAAAAG3oGYAA0CohMhmcBNgIkAzALGgAEIAWDegcgGzgHUZROToPgZ4JNx22Jp/RYZBgaJgsNY16HowypsR/uOR4+x9D3k5RBEapeZR3w1CyRmpwxuwk3C6QcsEZWhFlYWwNvhDpM9E3qiXhoiQAYrLOScpp0u4JfJKdL+wB+782jS9PddGqWYKkYsXgAI3ST2rpdQGMBDVj6l0ZPDxLgV3wg/bcpEtkzyBourMSadO459m2BViNaYuubr7+QVeBrmDt10tYhSxYoki1A2CtJ74iSgZVIuWjQrKXWXP9nvrdFs1apQA0/qF9Drn+L99EuNKezKRDYcz8kDhnEDVEP8AfkD2HXs0jP/3+v57lgSQVpMj1rY+JknGv9EiLwksZwwTG2XCuLNZAfGKH21zEM9II4DeI8qCnIPlE4UvpKlqR3CXCwggmmaqhzmLIcTnoAjRZAvj5GjadvIZX77gw3XbwBiDuIGvsBhRzATUMwHM4tifZJYhqih0Duuy1p28nGBCBfk2NaGCD47l0Ad3S088xwPwAhcG5tCvLp4XGALua7zLrawpv66XPUeLo5OQkxOTGCm8bGIPfqYgCCIZiCAQIoxBeHrJHtB4jaON+3hJsWRiYAIMfXjzUQlwfICTt8Q+RwdTLGp7aODInsGR1N4eFhMAXNdR2MjABf0tIHoQFfKALBfCgKICcTz9ktzcXVWrc0AvVltQMQfAwa2AasN2LMH+tgpUYhx9f310MwQ46MDEThGITd03ujozCgvyoagQF67z/Fi2YVfptDFdVjflvFGxUBm4fKauN8djI+/MUE0SBwI9THJIr5AbSwEXnWWmFn/s3HEhC/h5IMK408BcU4CTcxA6F8uRKlbHZCymWKZq7jZ5jC1ohmMhLkMN0QWLgEXcSpyfDy+BBEsbiwtxTNSdC+XEEmyrdA2JhwsjVtFw/y1OMJatCU9rRtEhXwEpEoIYhYGT5mSwPIGsuKiP/m9V0mQmbcAf7Q+qkNKkJERwmi1pzuWLWaEjsifsmW/PbNUGhVqtyhUl5GT7nUVNBbXyqbSXRqghfN8kK2X1Vl3C2iBTcli/Uz5OSjjQJFjTzZLI1UJhFJpdcLhWBp9H8tlHuGIjE7Er1kJrGxHxOE5ESn7KZaZvuBF+Wy2gtKSks6UsOqJABBSq3SxpNyit3Ckq1K6np9Xp72fIUsViFfN2eSwZjkLPMVsVhFfPNsHUAvILgKJ0qIEyQiotHqqamsjSALZ7AzcAdbwSvDS4xzqQIA4aHnHu78+HUhcqtvzTm/g9tHshfA273Li/qiNsbDvI9GCQT5yv+/8ooIPdshkD9AuwPgc4tr9f/XJm8VH4RPOnzU6lb9/UGnj5IzOgTaHUuBQN5rsi8hSgsxBjhpmAmUJp2xKc0m4pdcpNIGC+FTG3/T0TAjWxJEF9UwdWigp6+nBR0p21AlnUM3ipVUSnEM3UAVlGYuoTeJoUT0DYC7VhhVzTsRNnBpWuQd57CDpYM1Q9uM4MDhmr7OOZztcyy6aINP2/umPG4hLHjlYoLnLnY1lMAEFQhRjTLdY4H3c4ZnO+h0OCzZHFNQAhfb9qgJNxH/Q8sm7daL+jomR68sfZ/hzHn/c04g2urwEgAAAA==";

const two = n => (n < 10 ? "0" : "") + n;
const key = d => d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
const back = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n);
const long = m => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60) + " min";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const read = output => {
  const hours = {}, days = {}, stretches = [];
  let first = null, minute = 0;
  output.trim().split("\n").forEach(line => {
    const p = line.split(" ");
    if (p[0] === "H") {
      const n = Number(p[3]);
      hours[p[1] + " " + p[2]] = n;
      days[p[1]] = (days[p[1]] || 0) + n;
      if (!first || p[1] < first) first = p[1];
    }
    if (p[0] === "S") stretches.push({ day: p[1], clock: p[2], start: Number(p[3]), length: Number(p[4]) });
    if (p[0] === "N") minute = Number(p[1]);
  });
  return { hours, days, stretches, first, minute };
};

const Mono = ({ x, y, bold, end, size, children }) => (
  <text x={x} y={y} fontSize={size || 15} fontWeight={bold ? 700 : 400} textAnchor={end ? "end" : "start"} fill={INK}>{children}</text>
);
const Square = ({ x, y, w, h, share, now }) => (
  <rect x={x} y={y} width={w} height={h} fill={now ? NOW : INK} opacity={share > 0 ? (now ? 1 : 0.3 + 0.7 * Math.min(1, share)) : 0.12} />
);

export const className = `
  left: ${LEFT}px;
  top: ${TOP}px;
  @font-face { font-family: "Laptop Hours"; src: url("${FONT}") format("woff2"); }
  svg { display: block; overflow: visible; font-family: "JetBrains Mono", "SF Mono", ui-monospace, Menlo, monospace; }
`;

export const render = ({ output, error }) => {
  if (!output && !error) return <div />;
  if (error || output.trim() === "E" || output.indexOf("N ") < 0) {
    return <svg width={620} height={30}><Mono x={0} y={20}>Laptop Hours can't read your activity</Mono></svg>;
  }
  const d = read(output), today = new Date(d.minute * 60000), nowKey = key(today) + " " + two(today.getHours());
  const sum = (from, to) => { let n = 0; for (let i = from; i < to; i++) n += d.days[key(back(today, i))] || 0; return n; };
  const week = sum(0, 7), before = sum(7, 14), total = sum(0, 1);
  const active = [0, 1, 2, 3, 4, 5, 6].filter(i => d.days[key(back(today, i))]).length;
  // Only compare with the week before when that whole week was recorded.
  const change = before && d.first <= key(back(today, 13)) ? Math.round((week / before - 1) * 100) : null;
  const recent = d.stretches.filter(s => s.day >= key(back(today, 6)));
  const best = recent.reduce((a, s) => (!a || s.length > a.length ? s : a), null);
  const begin = d.stretches.filter(s => s.day === key(today))[0];
  const facts = [
    ["last 7 days", long(week) + (change === null ? "" : (change < 0 ? " ▼ " : " ▲ ") + Math.abs(change) + "%")],
    ["daily average", long(active ? Math.round(week / active) : 0)],
    ["longest stretch", best ? long(best.length) + ", " + DAYS[new Date(best.start * 60000).getDay()] : "-"],
    ["started today", begin ? begin.clock : "-"]
  ];
  const big = Math.floor(total / 60) + ":" + two(total % 60);

  // Calendar: one column per week, Monday on top, this week last.
  const row = (today.getDay() + 6) % 7, cells = [], names = [];
  let shown = -1;
  for (let w = 0; w < WEEKS; w++) {
    for (let r = 0; r < 7; r++) {
      const ago = (WEEKS - 1 - w) * 7 + row - r;
      if (ago < 0) continue;
      const day = back(today, ago);
      if (r === 0 && day.getMonth() !== shown) {
        // The first column is usually the tail of a month: drop its name if the next one would touch it.
        if (names.length && w - names[names.length - 1].w < 3) names.pop();
        names.push({ w, text: MONTHS[day.getMonth()] });
        shown = day.getMonth();
      }
      cells.push(<Square key={ago} x={44 + w * 16} y={398 + r * 16} w={13} h={13} share={(d.days[key(day)] || 0) / 600} now={ago === 0 && total > 0} />);
    }
  }

  return (
    <svg width={620 * SIZE} height={536 * SIZE} viewBox="0 0 620 536">
      {big.split("").reduce((a, c) => {
        // Every digit gets the same width, so the number does not wobble.
        const w = c === ":" ? 28 : 52;
        a.list.push(<text key={a.x} x={a.x + w / 2} y={128} fontFamily="Laptop Hours" fontSize={176} textAnchor="middle" fill={INK}>{c}</text>);
        a.x += w;
        return a;
      }, { x: -4, list: [] }).list}
      <Mono x={2} y={160}>today</Mono>

      {facts.map((f, i) => (
        <g key={f[0]}>
          <Mono x={304} y={36 + i * 31}>{f[0]}</Mono>
          <Mono x={617} y={36 + i * 31} bold end>{f[1]}</Mono>
        </g>
      ))}

      {[6, 5, 4, 3, 2, 1, 0].map((ago, r) => {
        const day = back(today, ago), k = key(day);
        return (
          <g key={ago}>
            <Mono x={2} y={209 + r * 20} size={13} bold={ago === 0}>{DAYS[day.getDay()]}</Mono>
            {Array.from({ length: 24 }, (_, h) => (
              <Square key={h} x={44 + h * 24} y={196 + r * 20} w={21} h={17} share={(d.hours[k + " " + two(h)] || 0) / 60} now={k + " " + two(h) === nowKey} />
            ))}
          </g>
        );
      })}
      {[0, 6, 12, 18].map(h => <Mono key={h} x={44 + h * 24} y={352} size={13}>{two(h)}</Mono>)}

      {["Mon", "Thu", "Sun"].map((n, i) => <Mono key={n} x={2} y={409 + i * 48} size={13}>{n}</Mono>)}
      {cells}
      {names.map(n => <Mono key={n.w} x={44 + n.w * 16} y={528} size={13}>{n.text}</Mono>)}
    </svg>
  );
};
