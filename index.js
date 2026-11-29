const app = document.getElementById('app');
const search = document.getElementById('search');
const majorOnly = document.getElementById('majorOnly');
const tierFilter = document.getElementById('tierFilter');
let data = [];
let gender = 'men'; // 'men' | 'women'

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  return res.json();
}

function isMajor(l) {
  if (typeof l.major === 'boolean') return l.major;
  if (l.gTier != null) return Number(l.gTier) === 1;
  return false;
}

function normalizeLeaf(c, teamMap) {
  const hasG = c.gTier != null && c.gTier !== '' && !Number.isNaN(Number(c.gTier));
  const leaf = {
    name: c.name,
    teams: c.teams,
    major: false,
    teamList: teamMap[c.name] || [],
    gTier: hasG ? Number(c.gTier) : null,
    nTier: !hasG
  };
  leaf.major = isMajor({ ...c, gTier: leaf.gTier });
  return leaf;
}

function badgeInfo(l) {
  if (l.nTier || l.gTier == null) return { text: 'N Tier', cls: 'nt' };
  const n = Number(l.gTier);
  if (n === 1) return { text: 'G Tier 1', cls: 'g1' };
  if (n === 2) return { text: 'G Tier 2', cls: 'g2' };
  if (n === 3) return { text: 'G Tier 3', cls: 'g3' };
  return { text: 'G Tier ' + n, cls: 'g4' };
}

function matchTierFilter(l, tf) {
  if (!tf) return true;
  if (tf === 'n') return !!l.nTier || l.gTier == null;
  if (tf === 'g4+') return !l.nTier && l.gTier != null && Number(l.gTier) >= 4;
  if (tf.startsWith('g')) {
    const n = Number(tf.slice(1));
    return !l.nTier && l.gTier != null && Number(l.gTier) === n;
  }
  return true;
}

function normalizeEntries(raw, teamMap) {
  return (raw || []).map(item => {
    if (item.group && Array.isArray(item.children)) {
      return {
        group: true,
        name: item.name,
        children: item.children.map(c => normalizeLeaf(c, teamMap))
      };
    }
    return { group: false, ...normalizeLeaf(item, teamMap) };
  });
}

/** グループ名が女子系かどうか（旧データ互換） */
function isWomenGroupName(name) {
  if (!name) return false;
  const n = String(name);
  return /女子|women|woman|female|féminin|femenin|femminile|damen|vrouw/i.test(n);
}

function splitByGender(rawLeagues, womenRaw, teamMap) {
  const menSrc = [];
  const womenSrc = [...(womenRaw || [])];

  for (const item of rawLeagues || []) {
    if (item.group && isWomenGroupName(item.name)) {
      womenSrc.push(item);
    } else if (!item.group && isWomenGroupName(item.name)) {
      womenSrc.push(item);
    } else {
      menSrc.push(item);
    }
  }

  return {
    men: normalizeEntries(menSrc, teamMap),
    women: normalizeEntries(womenSrc, teamMap)
  };
}

function flattenLeaves(entries) {
  const out = [];
  for (const e of entries) {
    if (e.group) out.push(...e.children);
    else out.push(e);
  }
  return out;
}

function entryMatches(e, q, onlyMajor, tf) {
  if (e.group) {
    const kids = e.children.filter(l => leafMatches(l, q, onlyMajor, tf));
    return kids.length ? { ...e, children: kids } : null;
  }
  return leafMatches(e, q, onlyMajor, tf) ? e : null;
}

function leafMatches(l, q, onlyMajor, tf) {
  if (onlyMajor && !l.major) return false;
  if (!matchTierFilter(l, tf)) return false;
  if (!q) return true;
  return l.name.toLowerCase().includes(q) ||
    (l.teamList || []).some(t => t.toLowerCase().includes(q));
}

async function load() {
  try {
    const idx = await fetchJson('countries/index.json');
    data = await Promise.all(idx.map(async c => {
      const country = await fetchJson('countries/' + c.code + '.json');
      let teamData = { leagues: [] };
      try { teamData = await fetchJson('countries/' + c.code + '-teams.json'); } catch (e) {}
      const teamMap = {};
      for (const l of teamData.leagues || []) teamMap[l.name] = l.teams || [];
      country.code = c.code;
      const split = splitByGender(country.leagues, country.womenLeagues, teamMap);
      country.entriesMen = split.men;
      country.entriesWomen = split.women;
      return country;
    }));
    render();
  } catch (e) {
    app.innerHTML = '<div class="err">データの読み込みに失敗しました。ローカルでは CORS 制限のため表示できない場合があります。GitHub Pages など HTTP サーバー上で開いてください。</div>';
  }
}

function leagueEl(l) {
  const el = document.createElement('div');
  el.className = 'league' + (l.major ? ' major-league' : '');
  const b = badgeInfo(l);
  const chips = (l.teamList || []).map(t => '<span class="chip">' + t + '</span>').join('');
  el.innerHTML =
    '<div class="league-top">' +
      '<span class="tier-badge ' + b.cls + '">' + b.text + '</span>' +
      (l.major ? '<span class="major-tag">主要</span>' : '') +
      '<span class="league-name">' + l.name + '</span>' +
      '<span class="league-teams">' + (l.teams != null ? l.teams + ' チーム' : '') + '</span>' +
    '</div>' +
    (chips ? '<div class="teams">' + chips + '</div>' : '');
  return el;
}

function groupEl(g, forceOpen) {
  const details = document.createElement('details');
  details.className = 'league-group';
  if (forceOpen) details.open = true;

  const majorN = g.children.filter(c => c.major).length;
  details.innerHTML =
    '<summary class="group-summary">' +
      '<span class="group-name">' + g.name + '</span>' +
      '<span class="group-meta">' + g.children.length + ' リーグ' +
        (majorN ? ' · 主要 ' + majorN : '') + '</span>' +
      '<span class="chev">▶</span>' +
    '</summary><div class="group-body"></div>';
  const body = details.querySelector('.group-body');

  const sorted = [...g.children].sort((a, b) => {
    if (a.major !== b.major) return a.major ? -1 : 1;
    const ga = a.gTier == null ? 999 : Number(a.gTier);
    const gb = b.gTier == null ? 999 : Number(b.gTier);
    return ga - gb || a.name.localeCompare(b.name);
  });
  sorted.forEach(l => body.appendChild(leagueEl(l)));
  return details;
}

function render() {
  const q = (search.value || '').trim().toLowerCase();
  const onlyMajor = majorOnly.checked;
  const tf = tierFilter.value;
  const forceOpen = !!(q || onlyMajor || tf);

  document.body.classList.toggle('gender-women', gender === 'women');
  document.body.classList.toggle('gender-men', gender === 'men');

  app.innerHTML = '';
  for (const c of data) {
    const entries = gender === 'women' ? c.entriesWomen : c.entriesMen;
    const countryHit = q && c.country.toLowerCase().includes(q);
    const filtered = [];
    for (const e of entries) {
      const m = entryMatches(e, countryHit ? '' : q, onlyMajor, tf);
      if (m) filtered.push(m);
    }
    if (!filtered.length) continue;

    const allLeaves = flattenLeaves(entries);
    const majorCount = allLeaves.filter(l => l.major).length;

    const div = document.createElement('div');
    div.className = 'country' + (forceOpen ? ' open' : '');
    div.innerHTML =
      '<div class="country-head">' +
        '<span class="flag">' + c.flag + '</span>' +
        '<h2>' + c.country + '</h2>' +
        '<span class="count">主要 ' + majorCount + ' / 全 ' + allLeaves.length + '</span>' +
        '<span class="chev">▶</span>' +
      '</div>' +
      '<div class="leagues"></div>';

    const box = div.querySelector('.leagues');
    for (const e of filtered) {
      if (e.group) box.appendChild(groupEl(e, forceOpen));
      else box.appendChild(leagueEl(e));
    }

    div.querySelector('.country-head').addEventListener('click', () => div.classList.toggle('open'));
    app.appendChild(div);
  }
  if (!app.children.length) {
    app.innerHTML = gender === 'women'
      ? '<div class="empty">女子リーグのデータがまだありません（各国に womenLeagues を追加してください）</div>'
      : '<div class="empty">該当する国・リーグが見つかりません</div>';
  }
}

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    gender = btn.dataset.gender;
    document.querySelectorAll('.tab').forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    render();
  });
});

search.addEventListener('input', render);
majorOnly.addEventListener('change', render);
tierFilter.addEventListener('change', render);
load();
