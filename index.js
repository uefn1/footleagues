const app = document.getElementById('app');
const search = document.getElementById('search');
const majorOnly = document.getElementById('majorOnly');
const tierFilter = document.getElementById('tierFilter');
let data = [];

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  return res.json();
}

function isMajor(l) {
  if (typeof l.major === 'boolean') return l.major;
  return Number(l.tier) === 1;
}

function tierClass(t) {
  const n = Number(t);
  if (n === 1) return 't1';
  if (n === 2) return 't2';
  if (n === 3) return 't3';
  return 't4';
}

function matchTierFilter(l, tf) {
  if (!tf) return true;
  const t = Number(l.tier) || 99;
  if (tf === '4+') return t >= 4;
  return t === Number(tf);
}

/** leagues 配列を正規化: group は children を持ち、単体は leaf */
function normalizeEntries(raw, teamMap) {
  return (raw || []).map(item => {
    if (item.group && Array.isArray(item.children)) {
      return {
        group: true,
        name: item.name,
        children: item.children.map(c => ({
          ...c,
          major: isMajor(c),
          teamList: teamMap[c.name] || []
        }))
      };
    }
    return {
      group: false,
      ...item,
      major: isMajor(item),
      teamList: teamMap[item.name] || []
    };
  });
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
      country.entries = normalizeEntries(country.leagues, teamMap);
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
  const chips = (l.teamList || []).map(t => '<span class="chip">' + t + '</span>').join('');
  el.innerHTML =
    '<div class="league-top">' +
      '<span class="tier-badge ' + tierClass(l.tier) + '">Tier ' + l.tier + '</span>' +
      (l.major ? '<span class="major-tag">主要</span>' : '') +
      '<span class="league-name">' + l.name + '</span>' +
      '<span class="league-teams">' + (l.teams != null ? l.teams + ' チーム' : '') + '</span>' +
    '</div>' +
    (chips ? '<div class="teams">' + chips + '</div>' : '');
  return el;
}

/** 親子グループ → プルダウン */
function groupEl(g, forceOpen) {
  const details = document.createElement('details');
  details.className = 'league-group';
  if (forceOpen) details.open = true;

  const majorN = g.children.filter(c => c.major).length;
  const summaryBits =
    '<span class="group-name">' + g.name + '</span>' +
    '<span class="group-meta">' + g.children.length + ' リーグ' +
      (majorN ? ' · 主要 ' + majorN : '') + '</span>' +
    '<span class="chev">▶</span>';

  details.innerHTML = '<summary class="group-summary">' + summaryBits + '</summary><div class="group-body"></div>';
  const body = details.querySelector('.group-body');

  // 階層内: 主要を先に、その後 tier 順
  const sorted = [...g.children].sort((a, b) => {
    if (a.major !== b.major) return a.major ? -1 : 1;
    return (Number(a.tier) || 99) - (Number(b.tier) || 99);
  });
  sorted.forEach(l => body.appendChild(leagueEl(l)));
  return details;
}

function render() {
  const q = (search.value || '').trim().toLowerCase();
  const onlyMajor = majorOnly.checked;
  const tf = tierFilter.value;
  const forceOpen = !!(q || onlyMajor || tf);

  app.innerHTML = '';
  for (const c of data) {
    const countryHit = q && c.country.toLowerCase().includes(q);
    const filtered = [];
    for (const e of c.entries) {
      if (countryHit) {
        // 国名一致時はフィルタ条件のみ適用（検索語はスキップ）
        const m = entryMatches(e, '', onlyMajor, tf);
        if (m) filtered.push(m);
      } else {
        const m = entryMatches(e, q, onlyMajor, tf);
        if (m) filtered.push(m);
      }
    }
    if (!filtered.length) continue;

    const allLeaves = flattenLeaves(c.entries);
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
      if (e.group) {
        box.appendChild(groupEl(e, forceOpen));
      } else {
        // 単体リーグ（グループなし）
        if (e.major) {
          box.appendChild(leagueEl(e));
        } else {
          // 単独の下位は小さなラッパーで揃える
          box.appendChild(leagueEl(e));
        }
      }
    }

    div.querySelector('.country-head').addEventListener('click', () => div.classList.toggle('open'));
    app.appendChild(div);
  }
  if (!app.children.length) {
    app.innerHTML = '<div class="empty">該当する国・リーグが見つかりません</div>';
  }
}

search.addEventListener('input', render);
majorOnly.addEventListener('change', render);
tierFilter.addEventListener('change', render);
load();
