import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_ACTOR || "mukeshnaga2008";
const TOKEN = process.env.GITHUB_TOKEN || "";
const OUT_PATH = path.resolve("assets/svg/github-telemetry.svg");

const headers = {
  "User-Agent": "Project-Ascension-Telemetry",
  Accept: "application/vnd.github+json",
};
if (TOKEN) {
  headers.Authorization = `Bearer ${TOKEN}`;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function main() {
  const user = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const repos = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner`
  );

  const nonForks = repos.filter((r) => !r.fork);
  const totalStars = nonForks.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = nonForks.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  // Aggregate real language bytes across all non-empty repositories
  const langTotals = new Map();
  let activeCodebases = 0;
  for (const r of nonForks) {
    if (!r.languages_url) continue;
    try {
      const langs = await fetchJson(r.languages_url);
      const entries = Object.entries(langs);
      if (entries.length > 0) activeCodebases += 1;
      for (const [lang, bytes] of entries) {
        langTotals.set(lang, (langTotals.get(lang) || 0) + bytes);
      }
    } catch {
      // Skip individual repo language fetch error gracefully
    }
  }

  const totalBytes = Array.from(langTotals.values()).reduce((a, b) => a + b, 0) || 1;
  const topLangs = Array.from(langTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: ((bytes / totalBytes) * 100).toFixed(1),
    }));

  const palette = ["#10B981", "#34D399", "#14B8A6", "#6EE7B7", "#059669", "#94A3B8"];
  const updatedDate = new Date().toISOString().slice(0, 10);

  // Stacked language bar segments
  const barWidth = 500;
  let barX = 636;
  const barSegments = topLangs
    .map((l, idx) => {
      const w = Math.max(4, Math.round((l.bytes / totalBytes) * barWidth));
      const rect = `<rect x="${barX}" y="92" width="${w}" height="10" fill="${palette[idx % palette.length]}"/>`;
      barX += w;
      return rect;
    })
    .join("\n    ");

  const langRows = topLangs
    .map((l, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = col === 0 ? 636 : 896;
      const y = 132 + row * 28;
      const color = palette[idx % palette.length];
      return `<circle cx="${x + 5}" cy="${y - 4}" r="4" fill="${color}"/>
    <text x="${x + 16}" y="${y}" fill="#E2E8F0" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="12.5" font-weight="600">${esc(l.name)}</text>
    <text x="${x + 195}" y="${y}" text-anchor="end" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="12">${l.pct}%</text>`;
    })
    .join("\n    ");

  const svg = `<svg width="1200" height="230" viewBox="0 0 1200 230" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="telBg" x1="0" y1="0" x2="1200" y2="230" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#050708"/>
      <stop offset="50%" stop-color="#07120F"/>
      <stop offset="100%" stop-color="#050708"/>
    </linearGradient>
    <clipPath id="barClip">
      <rect x="636" y="92" width="500" height="10" rx="5"/>
    </clipPath>
  </defs>

  <rect width="1200" height="230" rx="12" fill="url(#telBg)"/>
  <rect x="1" y="1" width="1198" height="228" rx="11" stroke="#10B981" stroke-opacity="0.28" stroke-width="1"/>

  <!-- Left Panel: Verified Account Telemetry -->
  <text x="36" y="38" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="3" font-weight="700">VERIFIED GITHUB TELEMETRY // @${esc(USERNAME)}</text>
  <line x1="36" y1="52" x2="564" y2="52" stroke="#10B981" stroke-opacity="0.18"/>

  <!-- Metric Boxes -->
  <rect x="36" y="72" width="164" height="62" rx="8" fill="#061813" stroke="#10B981" stroke-opacity="0.25"/>
  <text x="52" y="96" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5">PUBLIC REPOS</text>
  <text x="52" y="122" fill="#F8FAFC" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="22" font-weight="800">${user.public_repos}</text>

  <rect x="216" y="72" width="164" height="62" rx="8" fill="#061813" stroke="#10B981" stroke-opacity="0.25"/>
  <text x="232" y="96" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5">ACTIVE CODEBASES</text>
  <text x="232" y="122" fill="#34D399" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="22" font-weight="800">${activeCodebases}</text>

  <rect x="396" y="72" width="168" height="62" rx="8" fill="#061813" stroke="#10B981" stroke-opacity="0.25"/>
  <text x="412" y="96" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5">STARS / FORKS</text>
  <text x="412" y="122" fill="#F8FAFC" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="22" font-weight="800">${totalStars} / ${totalForks}</text>

  <text x="36" y="172" fill="#94A3B8" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="12">Account Active Since: <tspan fill="#E2E8F0" font-weight="600">${String(user.created_at).slice(0, 10)}</tspan></text>
  <text x="36" y="196" fill="#64748B" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5">Snapshot synced directly from GitHub REST API (${updatedDate})</text>

  <!-- Center Divider -->
  <line x1="600" y1="28" x2="600" y2="202" stroke="#10B981" stroke-opacity="0.2"/>

  <!-- Right Panel: Language Distribution by Byte Volume -->
  <text x="636" y="38" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="3" font-weight="700">LANGUAGE DISTRIBUTION (VERIFIED BYTE VOLUME)</text>
  <line x1="636" y1="52" x2="1164" y2="52" stroke="#10B981" stroke-opacity="0.18"/>

  <rect x="636" y="92" width="500" height="10" rx="5" fill="#0F172A"/>
  <g clip-path="url(#barClip)">
    ${barSegments}
  </g>

  ${langRows}
</svg>
`;

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, svg, "utf8");
  console.log(`Updated ${OUT_PATH}: ${user.public_repos} repos, ${activeCodebases} active codebases.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
