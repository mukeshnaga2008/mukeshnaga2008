import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_ACTOR || "mukeshnaga2008";
const TOKEN = process.env.GITHUB_TOKEN || "";
const TELEMETRY_PATH = path.resolve("assets/svg/github-telemetry.svg");
const THUMB_DIR = path.resolve("assets/thumbnails");
const README_PATH = path.resolve("README.md");

const headers = {
  "User-Agent": "Project-Ascension-AutoSync",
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
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function truncate(s, max) {
  const str = String(s ?? "");
  return str.length > max ? str.slice(0, max - 1) + "…" : str;
}

function replaceBlock(content, markerName, replacement) {
  const startTag = `<!-- ${markerName}:START -->`;
  const endTag = `<!-- ${markerName}:END -->`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return content;
  return (
    content.slice(0, startIdx + startTag.length) +
    "\n" +
    replacement +
    "\n" +
    content.slice(endIdx)
  );
}

function renderAutoRepoSvg(repo, index, primaryLang) {
  const motifs = [
    `<g stroke="#10B981" stroke-opacity="0.34" stroke-width="1.2">
      <line x1="415" y1="36" x2="468" y2="60"/><line x1="415" y1="92" x2="468" y2="60"/>
      <line x1="468" y1="60" x2="520" y2="42"/><line x1="468" y1="60" x2="520" y2="86"/>
      <line x1="520" y1="42" x2="520" y2="86"/>
    </g>
    <circle cx="415" cy="36" r="4" fill="#34D399" fill-opacity="0.75"/>
    <circle cx="415" cy="92" r="4" fill="#10B981" fill-opacity="0.75"/>
    <circle cx="468" cy="60" r="6" fill="#10B981"/>
    <circle cx="520" cy="42" r="4" fill="#22D3EE"/>
    <circle cx="520" cy="86" r="4" fill="#059669"/>`,
    `<g stroke="#10B981" stroke-width="1.5" stroke-opacity="0.55" fill="none">
      <path d="M402 38 C432 38, 442 94, 472 94 C502 94, 512 38, 542 38"/>
      <path d="M402 94 C432 94, 442 38, 472 38 C502 38, 512 94, 542 94"/>
      <line x1="420" y1="46" x2="420" y2="86" stroke-opacity="0.35"/>
      <line x1="454" y1="50" x2="454" y2="82" stroke-opacity="0.35"/>
      <line x1="490" y1="50" x2="490" y2="82" stroke-opacity="0.35"/>
      <line x1="524" y1="46" x2="524" y2="86" stroke-opacity="0.35"/>
    </g>`,
    `<g stroke="#22D3EE" stroke-opacity="0.45" stroke-width="1.3" fill="none">
      <polygon points="468,30 494,45 494,75 468,90 442,75 442,45"/>
      <polygon points="520,30 546,45 546,75 520,90 494,75 494,45"/>
      <circle cx="468" cy="60" r="9" stroke="#34D399" stroke-opacity="0.75"/>
    </g>`,
    `<g fill="none">
      <path d="M398 72 Q423 34 448 72 T498 72 T548 52" stroke="#10B981" stroke-width="1.8" stroke-opacity="0.75"/>
      <path d="M398 82 Q423 55 448 82 T498 82 T548 68" stroke="#22D3EE" stroke-width="1" stroke-opacity="0.4"/>
    </g>`,
  ];

  const motif = motifs[index % motifs.length];
  const langLabel = (primaryLang || repo.language || "DOCUMENTATION").toUpperCase();
  const pushed = (repo.pushed_at || repo.updated_at || "").slice(0, 10);
  const topics = Array.isArray(repo.topics) && repo.topics.length > 0
    ? repo.topics.slice(0, 4).join(" • ")
    : langLabel;

  return `<svg width="560" height="190" viewBox="0 0 560 190" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="autoBg" x1="0" y1="0" x2="560" y2="190" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#050708"/>
      <stop offset="100%" stop-color="#081612"/>
    </linearGradient>
    <radialGradient id="autoGlow" cx="85%" cy="30%" r="55%">
      <stop offset="0%" stop-color="#10B981" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="560" height="190" rx="12" fill="url(#autoBg)"/>
  <rect width="560" height="190" rx="12" fill="url(#autoGlow)"/>
  <rect x="1" y="1" width="558" height="188" rx="11" stroke="#10B981" stroke-opacity="0.3" stroke-width="1"/>
  ${motif}
  <text x="24" y="34" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="2.2" font-weight="700">AUTO-SYNCED // ${esc(truncate(langLabel, 22))}</text>
  <text x="24" y="72" fill="#F8FAFC" font-family="'Inter', 'Segoe UI', system-ui, sans-serif" font-size="22" font-weight="800" letter-spacing="0.3">${esc(truncate(repo.name, 26))}</text>
  <rect x="24" y="90" width="265" height="24" rx="5" fill="#061B15" stroke="#10B981" stroke-opacity="0.55"/>
  <circle cx="38" cy="102" r="3.5" fill="#34D399"/>
  <text x="50" y="106" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5" letter-spacing="0.8" font-weight="600">UPDATED ${esc(pushed)}  •  ★ ${repo.stargazers_count || 0}</text>
  <line x1="24" y1="138" x2="536" y2="138" stroke="#10B981" stroke-opacity="0.16"/>
  <text x="24" y="164" fill="#94A3B8" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11">${esc(truncate(topics, 54))}</text>
</svg>
`;
}

async function main() {
  const user = await fetchJson(`https://api.github.com/users/${USERNAME}`);
  const repos = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`
  );

  const nonForks = repos.filter((r) => !r.fork);
  const totalStars = nonForks.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = nonForks.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  // Aggregate real language bytes across all non-empty repositories
  const langTotals = new Map();
  const repoPrimaryLang = new Map();
  let activeCodebases = 0;

  for (const r of nonForks) {
    if (!r.languages_url) continue;
    try {
      const langs = await fetchJson(r.languages_url);
      const entries = Object.entries(langs);
      if (entries.length > 0) {
        activeCodebases += 1;
        const top = entries.sort((a, b) => b[1] - a[1])[0][0];
        repoPrimaryLang.set(r.name, top);
      }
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

  const telemetrySvg = `<svg width="1200" height="230" viewBox="0 0 1200 230" fill="none" xmlns="http://www.w3.org/2000/svg">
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

  <text x="36" y="38" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="3" font-weight="700">VERIFIED GITHUB TELEMETRY // @${esc(USERNAME)}</text>
  <line x1="36" y1="52" x2="564" y2="52" stroke="#10B981" stroke-opacity="0.18"/>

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
  <text x="36" y="196" fill="#64748B" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="10.5">Auto-synced directly from GitHub REST API (${updatedDate})</text>

  <line x1="600" y1="28" x2="600" y2="202" stroke="#10B981" stroke-opacity="0.2"/>

  <text x="636" y="38" fill="#34D399" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="11" letter-spacing="3" font-weight="700">LANGUAGE DISTRIBUTION (VERIFIED BYTE VOLUME)</text>
  <line x1="636" y1="52" x2="1164" y2="52" stroke="#10B981" stroke-opacity="0.18"/>

  <rect x="636" y="92" width="500" height="10" rx="5" fill="#0F172A"/>
  <g clip-path="url(#barClip)">
    ${barSegments}
  </g>

  ${langRows}
</svg>
`;

  fs.mkdirSync(path.dirname(TELEMETRY_PATH), { recursive: true });
  fs.writeFileSync(TELEMETRY_PATH, telemetrySvg, "utf8");

  // Auto-generate Obsidian x Emerald SVG picture cards for latest active repos (excluding profile/empty/duplicate repos)
  const exclude = new Set([USERNAME, "HealthMesh", "HEALTHMESH_HEALTHCARE_RESILIENCE", "queen-likshitha-birthday"]);
  const coreLanguages = new Set(["TypeScript", "Python", "JavaScript", "C", "C++", "Rust", "Go", "Java", "Jupyter Notebook"]);
  const scoreRepo = (r) => {
    const lang = repoPrimaryLang.get(r.name) || r.language || "";
    const isBrandNew = new Date(r.created_at || 0).getTime() >= Date.parse("2026-12-12T00:00:00Z");
    const isCoreCode = coreLanguages.has(lang);
    return (isBrandNew ? 2 : 0) + (isCoreCode ? 1 : 0);
  };
  const latestRepos = nonForks
    .filter((r) => !exclude.has(r.name) && (repoPrimaryLang.has(r.name) || r.description))
    .sort((a, b) => {
      const tierDiff = scoreRepo(b) - scoreRepo(a);
      if (tierDiff !== 0) return tierDiff;
      return new Date(b.pushed_at || 0).getTime() - new Date(a.pushed_at || 0).getTime();
    })
    .slice(0, 6);

  fs.mkdirSync(THUMB_DIR, { recursive: true });
  for (let i = 0; i < latestRepos.length; i++) {
    const r = latestRepos[i];
    const safeSlug = r.name.toLowerCase().replace(/[^a-z0-9-_]+/g, "-");
    const svgContent = renderAutoRepoSvg(r, i, repoPrimaryLang.get(r.name));
    fs.writeFileSync(path.join(THUMB_DIR, `auto-${safeSlug}.svg`), svgContent, "utf8");
  }

  // Update README.md auto-sync blocks
  if (fs.existsSync(README_PATH)) {
    let md = fs.readFileSync(README_PATH, "utf8");

    const badgeBlock = `  <a href="https://github.com/${USERNAME}?tab=repositories"><img src="https://img.shields.io/badge/REPOSITORIES-${user.public_repos}_PUBLIC-061813?style=for-the-badge&logo=github&logoColor=34D399&labelColor=050708" alt="Repositories" /></a>`;
    md = replaceBlock(md, "AUTO-BADGE-REPOS", badgeBlock);

    const contactRow = `| **GitHub** | [github.com/${USERNAME}](https://github.com/${USERNAME}) | ${user.public_repos} Public Repositories &amp; Open Source Work |`;
    md = replaceBlock(md, "AUTO-CONTACT-REPOS", contactRow);

    // Build 2-column visual gallery of latest active repositories with auto-generated SVG pictures
    const rows = [];
    for (let i = 0; i < latestRepos.length; i += 2) {
      const pair = latestRepos.slice(i, i + 2);
      const cells = pair
        .map((r) => {
          const safeSlug = r.name.toLowerCase().replace(/[^a-z0-9-_]+/g, "-");
          const desc = esc(truncate(r.description || "Verified repository on GitHub.", 125));
          const lang = esc(repoPrimaryLang.get(r.name) || r.language || "Docs");
          return `    <td width="50%" align="center" valign="top">
      <a href="${r.html_url}">
        <img src="assets/thumbnails/auto-${safeSlug}.svg" alt="${esc(r.name)}" width="100%" />
      </a>
      <p align="left">
        <strong><a href="${r.html_url}">${esc(r.name)}</a></strong> (<code>${lang}</code>)<br />
        ${desc}
      </p>
    </td>`;
        })
        .join("\n");
      rows.push(`  <tr>\n${cells}\n  </tr>`);
    }

    const latestBlock = `<div align="center">\n<table>\n${rows.join("\n")}\n</table>\n</div>`;
    md = replaceBlock(md, "AUTO-LATEST-REPOS", latestBlock);

    fs.writeFileSync(README_PATH, md, "utf8");
  }

  console.log(`Auto-synced ${user.public_repos} repos, ${activeCodebases} active codebases, and ${latestRepos.length} auto-generated repo pictures.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
