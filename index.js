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
      country.leagues = (country.leagues || []).map(l => ({
        ...l,
        major: isMajor(l),
        teamList: teamMap[l.name] || []
      }));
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

function render() {
  const q = (search.value || '').trim().toLowerCase();
  const onlyMajor = majorOnly.checked;
  const tf = tierFilter.value;

  app.innerHTML = '';
  for (const c of data) {
    let leagues = c.leagues.filter(l => {
      if (onlyMajor && !l.major) return false;
      if (!matchTierFilter(l, tf)) return false;
      if (!q) return true;
      return c.country.toLowerCase().includes(q) ||
        l.name.toLowerCase().includes(q) ||
        (l.teamList || []).some(t => t.toLowerCase().includes(q));
    });
    if (leagues.length === 0) continue;

    const majors = leagues.filter(l => l.major).sort((a, b) => a.tier - b.tier);
    const lowers = leagues.filter(l => !l.major).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));

    const div = document.createElement('div');
    div.className = 'country' + (q || onlyMajor || tf ? ' open' : '');
    const total = c.leagues.length;
    const majorCount = c.leagues.filter(l => l.major).length;
    div.innerHTML =
      '<div class="country-head">' +
        '<span class="flag">' + c.flag + '</span>' +
        '<h2>' + c.country + '</h2>' +
        '<span class="count">主要 ' + majorCount + ' / 全 ' + total + '</span>' +
        '<span class="chev">▶</span>' +
      '</div>' +
      '<div class="leagues"></div>';

    const box = div.querySelector('.leagues');

    if (majors.length) {
      const lab = document.createElement('div');
      lab.className = 'section-label major';
      lab.innerHTML = '<span class="dot"></span>主要リーグ';
      box.appendChild(lab);
      majors.forEach(l => box.appendChild(leagueEl(l)));
    }

    if (lowers.length) {
      // 明確なティア構造がある場合はティア別プルダウン
      const tiers = [...new Set(lowers.map(l => Number(l.tier) || 99))].sort((a, b) => a - b);
      const hasClearTiers = tiers.length >= 1 && lowers.length >= 1;

      if (hasClearTiers) {
        const details = document.createElement('details');
        details.className = 'tier-dropdown';
        if (q || tf) details.open = true;
        details.innerHTML =
          '<summary>' +
            '<span class="dot" style="width:.55rem;height:.55rem;border-radius:50%;background:var(--lower);display:inline-block"></span>' +
            '下位リーグ（' + lowers.length + '）' +
            '<span class="chev">▶</span>' +
          '</summary>' +
          '<div class="tier-body"></div>';
        const body = details.querySelector('.tier-body');

        for (const t of tiers) {
          const group = lowers.filter(l => (Number(l.tier) || 99) === t);
          if (!group.length) continue;
          const g = document.createElement('div');
          g.className = 'tier-group';
          const gl = document.createElement('div');
          gl.className = 'tier-group-label';
          gl.textContent = 'Tier ' + t;
          g.appendChild(gl);
          group.forEach(l => g.appendChild(leagueEl(l)));
          body.appendChild(g);
        }
        box.appendChild(details);
      } else {
        const lab = document.createElement('div');
        lab.className = 'section-label lower';
        lab.innerHTML = '<span class="dot"></span>その他リーグ';
        box.appendChild(lab);
        lowers.forEach(l => box.appendChild(leagueEl(l)));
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