// Builds animated SVG cards from the owner's public GitHub data.
// Run by .github/workflows/snake.yml; writes to dist/.
import { mkdirSync, writeFileSync } from "node:fs";

const login = process.env.GH_USER;
const token = process.env.GITHUB_TOKEN;
const out = process.argv[2] || "dist";

const query = `query($login:String!){
  user(login:$login){
    name login
    followers{ totalCount }
    pullRequests{ totalCount }
    issues{ totalCount }
    repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100){
      totalCount
      nodes{ stargazerCount languages(first:10, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name color } } } }
    }
    contributionsCollection{
      totalCommitContributions totalPullRequestContributions restrictedContributionsCount
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-cards" },
  body: JSON.stringify({ query, variables: { login } }),
});
const json = await res.json();
if (!json.data?.user) throw new Error(JSON.stringify(json.errors || json));
const u = json.data.user;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n));
const C = { bg: "#0d1117", panel: "#101820", border: "#1f2937", green: "#00FF99", purple: "#8B5CF6", indigo: "#6366F1", text: "#e6edf3", muted: "#8b949e" };
const FONT = "'Segoe UI', Ubuntu, 'Helvetica Neue', Sans-Serif";
const reduce = `@media (prefers-reduced-motion: reduce){ *{ animation:none !important; opacity:1 !important; stroke-dashoffset:0 !important; transform:none !important } }`;

// ── Activity graph: last 31 days ──
const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays).slice(-31);
{
  const W = 900, H = 300, L = 50, R = 20, T = 60, B = 40;
  const max = Math.max(4, ...days.map((d) => d.contributionCount));
  const x = (i) => L + (i * (W - L - R)) / (days.length - 1);
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const pts = days.map((d, i) => [x(i), y(d.contributionCount)]);
  let line = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
    line += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  const area = `${line} L${x(days.length - 1)},${H - B} L${L},${H - B} Z`;
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const v = Math.round(max * f), yy = y(v);
    return `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="${C.border}" stroke-dasharray="3 5"/><text x="${L - 10}" y="${yy + 4}" text-anchor="end" class="ax">${v}</text>`;
  }).join("");
  const labels = days.map((d, i) => (i % 5 === 0 || i === days.length - 1)
    ? `<text x="${x(i)}" y="${H - B + 22}" text-anchor="middle" class="ax">${d.date.slice(8)}/${d.date.slice(5, 7)}</text>` : "").join("");
  const dots = pts.map(([px, py], i) =>
    `<circle cx="${px}" cy="${py}" r="4" class="dot" style="animation-delay:${(0.6 + i * 0.06).toFixed(2)}s"><title>${days[i].date}: ${days[i].contributionCount}</title></circle>`).join("");
  const total = days.reduce((s, d) => s + d.contributionCount, 0);
  writeFileSync(`${out}/activity-graph.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.indigo}" stop-opacity=".55"/><stop offset="1" stop-color="${C.indigo}" stop-opacity="0"/></linearGradient>
  <linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="${C.green}"/><stop offset="1" stop-color="${C.purple}"/></linearGradient>
  <filter id="g"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<style>
  .t{ font:600 18px ${FONT}; fill:${C.text} } .s{ font:400 13px ${FONT}; fill:${C.muted} } .ax{ font:400 11px ${FONT}; fill:${C.muted} }
  .line{ stroke-dasharray:4000; stroke-dashoffset:4000; animation:draw 2.4s ease-out forwards }
  .area{ opacity:0; animation:fade 1.2s ease-out 1.4s forwards }
  .dot{ fill:#fff; stroke:${C.purple}; stroke-width:2; opacity:0; transform-box:fill-box; transform-origin:center; animation:pop .4s ease-out forwards }
  .live{ animation:blink 1.2s steps(2,start) infinite }
  @keyframes draw{ to{ stroke-dashoffset:0 } } @keyframes fade{ to{ opacity:1 } }
  @keyframes pop{ 0%{ opacity:0; transform:scale(0) } 70%{ opacity:1; transform:scale(1.5) } 100%{ opacity:1; transform:scale(1) } }
  @keyframes blink{ to{ visibility:hidden } }
  ${reduce}
</style>
<rect width="${W}" height="${H}" rx="12" fill="${C.bg}"/>
<circle cx="26" cy="30" r="5" fill="${C.green}" class="live" filter="url(#g)"/>
<text x="40" y="36" class="t">Contributions — last 31 days</text>
<text x="${W - R}" y="36" text-anchor="end" class="s">${total} contributions</text>
${grid}${labels}
<path d="${area}" fill="url(#a)" class="area"/>
<path d="${line}" fill="none" stroke="url(#l)" stroke-width="3" stroke-linecap="round" class="line" filter="url(#g)"/>
${dots}
</svg>`);
}

// ── Stats card ──
{
  const cc = u.contributionsCollection;
  const stars = u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);
  const rows = [
    ["★", "Total stars", stars, C.green],
    ["⌥", "Commits (last year)", cc.totalCommitContributions + cc.restrictedContributionsCount, C.purple],
    ["⇄", "Pull requests", u.pullRequests.totalCount, C.indigo],
    ["◎", "Issues", u.issues.totalCount, C.green],
    ["▣", "Public repos", u.repositories.totalCount, C.purple],
    ["♥", "Followers", u.followers.totalCount, C.indigo],
  ];
  const W = 450, H = 200;
  const body = rows.map(([ic, label, v, col], i) => {
    const yy = 70 + i * 21;
    return `<g class="row" style="animation-delay:${(0.15 * i).toFixed(2)}s"><text x="28" y="${yy}" fill="${col}" class="ic">${ic}</text><text x="50" y="${yy}" class="lb">${label}</text><text x="${W - 28}" y="${yy}" text-anchor="end" class="v">${fmt(v)}</text></g>`;
  }).join("");
  writeFileSync(`${out}/stats.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>
  .t{ font:600 18px ${FONT}; fill:${C.green} } .lb{ font:400 14px ${FONT}; fill:${C.text} } .v{ font:700 14px ${FONT}; fill:${C.text} } .ic{ font:700 14px ${FONT} }
  .row{ opacity:0; animation:in .6s ease-out forwards } @keyframes in{ from{ opacity:0; transform:translateX(-12px) } to{ opacity:1; transform:none } }
  .ring{ fill:none; stroke:${C.border}; stroke-width:6 } .arc{ fill:none; stroke:url(#r); stroke-width:6; stroke-linecap:round; stroke-dasharray:220; stroke-dashoffset:220; animation:arc 1.8s ease-out .4s forwards; transform:rotate(-90deg); transform-origin:center; transform-box:fill-box }
  @keyframes arc{ to{ stroke-dashoffset:40 } }
  ${reduce}
</style>
<defs><linearGradient id="r"><stop offset="0" stop-color="${C.green}"/><stop offset="1" stop-color="${C.purple}"/></linearGradient></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.border}"/>
<text x="28" y="38" class="t">${esc(u.name || u.login)}'s GitHub stats</text>
${body}
</svg>`);
}

// ── Top languages ──
{
  const sizes = new Map();
  for (const r of u.repositories.nodes) for (const e of r.languages.edges) {
    const k = e.node.name, cur = sizes.get(k) || { size: 0, color: e.node.color || C.muted };
    cur.size += e.size; sizes.set(k, cur);
  }
  const langs = [...sizes.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 8);
  const sum = langs.reduce((s, [, v]) => s + v.size, 0) || 1;
  const W = 450, H = 70 + Math.ceil(langs.length / 2) * 26 + 10;
  let off = 0;
  const bar = langs.map(([, v], i) => {
    const w = ((W - 56) * v.size) / sum, seg = `<rect x="${28 + off}" y="52" width="${w}" height="10" fill="${v.color}" class="seg" style="animation-delay:${(0.1 * i).toFixed(2)}s"/>`;
    off += w; return seg;
  }).join("");
  const legend = langs.map(([n, v], i) => {
    const col = i % 2, row = Math.floor(i / 2), xx = 28 + col * 205, yy = 92 + row * 26;
    return `<g class="row" style="animation-delay:${(0.6 + 0.08 * i).toFixed(2)}s"><circle cx="${xx + 5}" cy="${yy - 4}" r="5" fill="${v.color}"/><text x="${xx + 16}" y="${yy}" class="lb">${esc(n)} <tspan class="p">${((100 * v.size) / sum).toFixed(1)}%</tspan></text></g>`;
  }).join("");
  writeFileSync(`${out}/top-langs.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<style>
  .t{ font:600 18px ${FONT}; fill:${C.green} } .lb{ font:400 13px ${FONT}; fill:${C.text} } .p{ fill:${C.muted} }
  .seg{ transform-box:fill-box; transform-origin:left; transform:scaleX(0); animation:grow .8s ease-out forwards } @keyframes grow{ to{ transform:scaleX(1) } }
  .row{ opacity:0; animation:in .5s ease-out forwards } @keyframes in{ to{ opacity:1 } }
  ${reduce}
</style>
<defs><clipPath id="c"><rect x="28" y="52" width="${W - 56}" height="10" rx="5"/></clipPath></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.border}"/>
<text x="28" y="36" class="t">Most used languages</text>
<g clip-path="url(#c)">${bar}</g>
${legend}
</svg>`);
}

console.log(`cards written to ${out}/ for ${login}`);
