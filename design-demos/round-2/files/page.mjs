import * as c from '../shared/content.mjs';
const fonts = 'family=Special+Gothic+Expanded+One&family=Special+Gothic:wght@400;600;700&family=Gochi+Hand&family=Rubik+Mono+One&family=Chango&family=Alfa+Slab+One';
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#f-spoiler-safe">Apps</a><a href="${h}#f-ripple">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a></nav></header>`;
// Every note repeats a fact already on the live site.
const ev = {
  'spoiler-safe': { note: '1,101 stopping points checked. No differences!', pics: [['spoiler-safe/home.jpg', 'Home page of Spoiler Safe'], ['spoiler-safe/too-early.jpg', 'Spoiler Safe refusing to answer too early']] },
  'blindspot-ai': { note: 'What is the ONE unknown this hinges on?', pics: [['blindspot-ai/research.jpg', 'BlindSpot AI research step'], ['blindspot-ai/flow.jpg', 'BlindSpot AI flow']] },
  'noted-f1-stewarding': { note: 'Why this penalty? Was it consistent?', art: 'flag' },
  keylume: { note: 'The vendor ships only a Windows app. So...', pics: [['keylume/lighting.png', 'Keylume lighting effects'], ['keylume/remap.png', 'Keylume key remapping']] },
  'cn-braindance': { note: '2017 ThinkPad, no GPU, 5 AM delivery', pics: [['cn-braindance/news-mac.png', 'CN Braindance news page'], ['cn-braindance/hub-phone.jpg', 'CN Braindance on a phone', 'tall']] },
  ripple: { note: '13% of disruptions, 32% of the time lost', pics: [['ripple/causes.jpg', 'Charts comparing causes by count and by time lost']] },
  'staten-island-otp': { note: 'XGBoost, SARIMA, Prophet: a statistical tie', pics: [['otp/dashboard_forecast.png', 'Forecast page of the dashboard']] },
  'nyc-ems-slow-response': { note: '10.1 million dispatch records', art: 'pulse' },
  'disease-progression': { note: 'The data was leaking the future!', art: 'cells' },
  'f1-pit-strategy': { note: '24 races, leakage-safe features', art: 'tyre' },
  'pdf-qa-chatbot': { note: 'Answers grounded in the document', art: 'page' },
  'kdrama-recommender': { note: 'Built from my own ratings', art: 'heart' },
  'breast-cancer-decision-tree': { note: 'The full tree, drawn out', art: 'tree' },
};
const art = {
  flag: '<rect width="200" height="200" fill="#f4f7ff"/>' + [...Array(25)].map((_, i) => i % 2 ? '' : `<rect x="${i % 5 * 40}" y="${Math.floor(i / 5) * 40}" width="40" height="40" fill="#1d1a2b"/>`).join(''),
  pulse: '<rect width="200" height="200" fill="#ffe2e5"/><path d="M0 105h55l14-60 24 118 20-82 12 24h75" fill="none" stroke="#d81e3f" stroke-width="11" stroke-linejoin="round"/>',
  cells: '<rect width="200" height="200" fill="#d8f5e4"/>' + [[60, 60, 34], [135, 78, 44], [72, 140, 40], [150, 158, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17a36b"/><circle cx="${x + 5}" cy="${y - 3}" r="${r * .36}" fill="#0c4a36"/>`).join(''),
  tyre: '<rect width="200" height="200" fill="#ffd53d"/><circle cx="100" cy="100" r="86" fill="#1d1a2b"/><circle cx="100" cy="100" r="66" fill="none" stroke="#f0372d" stroke-width="7"/><circle cx="100" cy="100" r="42" fill="#c9ced9"/><circle cx="100" cy="100" r="11" fill="#1d1a2b"/>',
  page: '<rect width="200" height="200" fill="#cfe4ff"/><path d="M45 18h80l32 32v132H45z" fill="#fff"/><path d="M62 72h78M62 92h78M62 132h78M62 152h50" stroke="#1d1a2b" stroke-width="6"/><path d="M60 112h82" stroke="#ffc400" stroke-width="16"/>',
  heart: '<rect width="200" height="200" fill="#ffc2dc"/><path d="M100 172C10 108 28 38 72 38c17 0 28 14 28 25 0-11 11-25 28-25 44 0 62 70-28 134z" fill="#e8225f"/>',
  tree: '<rect width="200" height="200" fill="#e6f1c5"/><path d="M100 36v28M50 64h100M50 64v40M150 64v40M26 104h48M126 104h48M26 104v44M74 104v44M126 104v44M174 104v44" stroke="#264d12" stroke-width="8" fill="none"/>' + [[100, 30], [26, 156], [74, 156], [126, 156], [174, 156]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="${i === 3 ? '#f0372d' : '#4d9a26'}"/>`).join(''),
};
const cols = ['pink', 'sky', 'sun', 'mint', 'tang', 'lav'];
const pics = (e, p) => (e.pics || []).map(([f, a, k], i) => `<figure class="ev photo p${i} ${k || ''}"><img src="${c.shot(f)}" alt="${a}" loading="lazy" decoding="async" draggable="false" width="1280" height="800"></figure>`).join('') + (e.art ? `<figure class="ev photo sq p0"><svg viewBox="0 0 200 200" role="img" aria-label="Drawing for ${p.name}">${art[e.art]}</svg></figure>` : '') + `<p class="ev memo">${e.note}</p>`;
const folder = (p, i) => `<section class="folder ${cols[i % 6]}" id="f-${p.slug}" style="--i:${i}"><h3 class="tab"><a href="#f-${p.slug}">${p.name}</a></h3><div class="in"><div class="txt"><h4>${p.name}</h4><p class="kind">${p.kind}${p.wip ? ', work in progress' : ''}</p><p>${p.text}</p>${c.linkRow(p)}</div><div class="desk">${pics(ev[p.slug], p)}</div></div></section>`;
export const home = c.page({ title: 'Case Files, Chinmay Naringrekar', fonts, theme: '#5a0f2e', cls: 'home', js: ['main.js'], body: `
${nav('')}
<main id="main">
<section class="hero"><div class="name" role="img" aria-label="Chinmay">${'CHINMAY'.split('').map((l, i) => `<span class="ev cut c${i}" aria-hidden="true"><b>${l}</b></span>`).join('')}</div>
<img class="ev sticker" src="../shared/portrait-sticker.webp" alt="Portrait of Chinmay Naringrekar as a cut-out sticker" width="960" height="960" draggable="false">
<div class="say"><h1>${c.headline}</h1><p>${c.intro}</p><p class="cta"><a class="btn" href="#f-spoiler-safe">Open the files</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></div><p class="ev memo tip">Go on, move things around</p></section>
<div class="stack"><h2 class="vh">Projects</h2>${[...c.apps, ...c.ml].map(folder).join('')}</div>
<section class="drawer" id="dash"><h2>Dashboards built to be used.</h2><ul>${c.dash.map((p, i) => `<li class="${cols[(i + 2) % 6]}"><h3><a href="${p.links[0].href}">${p.name}</a></h3><p class="kind">${p.kind}</p><p>${p.text}</p></li>`).join('')}</ul></section>
<section class="about" id="about"><div class="sheet"><h2>Research mindset. Operational instincts.</h2>${c.about.map(t => `<p>${t}</p>`).join('')}<ul>${c.creds.map(x => `<li><b>${x.t}</b> ${x.d}</li>`).join('')}</ul></div><div class="sheet kit"><h2>The toolkit</h2><dl>${c.skills.map(s => `<div><dt>${s.t}</dt><dd>${s.d}</dd></div>`).join('')}</dl></div></section>
<section class="end" id="contact"><h2>Let's connect.</h2><p>${c.contactText}</p><p class="cta"><a class="btn" href="${c.mail}">Email me</a><a href="${c.li}">LinkedIn</a><a href="${c.gh}">GitHub</a></p></section>
</main>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Case Files', fonts, theme: '#ff9cc2', cls: 'proj', js: ['main.js'], body: `
${nav('index.html')}
<main id="main">
<section class="phero"><div class="txt"><h1>${s.name}</h1><p class="lede">${s.lede}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="#results">See the results</a></p></div><div class="desk">${s.shots.map((x, i) => `<figure class="ev photo p${i}"><img src="${x.src}" alt="${x.alt}" draggable="false" width="2560" height="1520"></figure>`).join('')}<p class="ev memo">Look it up without finding out!</p></div></section>
<section class="pages"><div class="sheet prose">${s.prose.map(p => `<p>${p}</p>`).join('')}</div><div class="sheet redact"><h2>Redacted until you get there</h2>${c.filter()}</div></section>
<section class="wide">${c.film()}</section>
<section class="wide"><h2>What it does.</h2>${c.list(s.features, 'ul', 'feat')}</section>
<section class="evid"><h2>Exhibits</h2>${c.shots()}</section>
<section class="res" id="results"><div class="sheet"><h2>What held up.</h2><p class="lede">${s.resultsLede}</p>${c.table()}</div></section>
<section class="wide"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'binned')}</section>
<section class="wide"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'build')}</section>
<section class="res"><div class="sheet"><h2>Project details.</h2>${c.spec()}</div></section>
<section class="end"><h2>Run it yourself.</h2><p>${s.ctaText}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="index.html#f-spoiler-safe">Back to the files</a></p></section>
</main>` });
