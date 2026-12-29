import * as c from '../shared/content.mjs';
const fonts = 'family=M+PLUS+Rounded+1c:wght@500;800;900';
const L = { 'spoiler-safe': 'S', 'blindspot-ai': 'B', 'noted-f1-stewarding': 'N', keylume: 'K', 'cn-braindance': 'C', ripple: 'R', 'staten-island-otp': 'O', 'nyc-ems-slow-response': 'E', 'disease-progression': 'D', 'f1-pit-strategy': 'F', 'pdf-qa-chatbot': 'P', 'kdrama-recommender': 'W', 'breast-cancer-decision-tree': 'T', 'covid-dashboard': '1', 'seattle-airbnb': '2', netflix: '3', spotify: '4', 'covid-sql-eda': '5', 'bike-buyers': '6' };
const img = { 'spoiler-safe': ['spoiler-safe/home.jpg', 'Spoiler Safe home page with a row of drawn show covers'], 'blindspot-ai': ['blindspot-ai/research.jpg', 'BlindSpot AI research screen'], 'keylume': ['keylume/per-key.png', 'Keylume window for painting individual keys'], 'cn-braindance': ['cn-braindance/news-mac.png', 'CN Braindance morning news page'] };
const cap = p => `<kbd class="cap ${p.group}" aria-hidden="true">${L[p.slug]}</kbd>`;
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#apps">Apps</a><a href="${h}#ml">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#toolkit">Toolkit</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a></nav></header>`;
const row = p => `<li id="k-${p.slug}">${cap(p)}<div><h3>${p.name}${p.wip ? ' <em>Work in progress</em>' : ''}</h3><p class="kind">${p.kind}</p><p>${p.text}</p>${c.linkRow(p)}</div>${img[p.slug] ? `<img src="${c.shot(img[p.slug][0])}" alt="${img[p.slug][1]}" loading="lazy" decoding="async" width="1280" height="800">` : ''}</li>`;
export const home = c.page({ title: 'Keys, Chinmay Naringrekar', fonts, theme: '#cdbcf6', cls: 'home', js: ['../shared/gl.js', 'main.js'], body: `
${nav('')}
<main id="main">
<section class="hero"><canvas id="board" aria-hidden="true"></canvas>
<div class="say" id="say"><h1>${c.headline}</h1><p>${c.intro}</p><p class="cta"><a class="btn" href="#apps">See the projects</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></div>
<div class="pick" id="pick" aria-live="polite" hidden></div>
<p class="hint">Press a coloured key, here or on your own keyboard.<button type="button" id="sound" aria-pressed="false">Turn sound on</button></p></section>
<section class="set" id="apps"><h2>Things I've shipped.</h2><ul class="big">${c.apps.map(row).join('')}</ul></section>
<section class="set lime" id="ml"><h2>Projects with a point of view.</h2><ul class="mid">${c.ml.map(row).join('')}</ul></section>
<section class="set" id="dash"><h2>Dashboards built to be used.</h2><ul class="small">${c.dash.map(row).join('')}</ul></section>
<section class="pull" id="toolkit"><div class="pin"><canvas id="apart" aria-hidden="true"></canvas><h2>The toolkit, taken apart.</h2><ol>${[c.skills[2], c.skills[1], c.skills[0], c.skills[3]].map(s => `<li><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol></div></section>
<section class="about" id="about">${c.portrait()}<div><h2>Research mindset. Operational instincts.</h2>${c.about.map(t => `<p>${t}</p>`).join('')}<ul>${c.creds.map(x => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join('')}</ul></div></section>
<section class="end" id="contact"><h2>Let's connect.</h2><p>${c.contactText}</p><p class="keysrow"><a class="cap wide apps" href="${c.mail}">Email me</a><a class="cap wide ml" href="${c.li}">LinkedIn</a><a class="cap wide dash" href="${c.gh}">GitHub</a></p></section>
</main>
<script>window.KEYS=${JSON.stringify(Object.fromEntries(c.projects.map(p => [L[p.slug], { n: p.name, k: p.kind, g: p.group, t: p.text, l: p.links }])))};</script>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Keys', fonts, theme: '#ff7038', cls: 'proj', js: ['../shared/gl.js', 'main.js'], body: `
${nav('index.html')}
<main id="main">
<section class="phero"><canvas id="board" data-one="S" aria-hidden="true"></canvas><div><h1>${s.name}</h1><p class="lede">${s.lede}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="#results">See the results</a></p></div></section>
<section class="two"><div class="prose">${s.prose.map(p => `<p>${p}</p>`).join('')}</div><div class="try"><h2>Press where you stopped.</h2><div class="eps" aria-hidden="true"></div>${c.filter()}</div></section>
<section class="film-w">${c.film()}</section>
<section class="set"><h2>What it does.</h2>${c.list(s.features, 'ul', 'feat')}</section>
<section class="shots">${c.shots()}</section>
<section class="set lime" id="results"><h2>What held up.</h2><p class="lede">${s.resultsLede}</p>${c.table()}</section>
<section class="set"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'dead')}</section>
<section class="set dark"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'build')}</section>
<section class="set"><h2>Project details.</h2>${c.spec()}</section>
<section class="end"><h2>Run it yourself.</h2><p>${s.ctaText}</p><p class="keysrow"><a class="cap wide apps" href="${s.repo}">View on GitHub</a><a class="cap wide" href="index.html#apps">All projects</a></p></section>
</main>` });
