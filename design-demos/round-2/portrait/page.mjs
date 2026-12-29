import * as c from '../shared/content.mjs';
const fonts = 'family=Sofia+Sans+Extra+Condensed:wght@800;900&family=Sofia+Sans:wght@400;600;700';
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#work">Work</a><a href="${h}#ml">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#about">About</a></nav><a class="btn" href="${h}#contact">Contact</a></header>`;
const by = s => c.projects.find(p => p.slug === s);
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18 18 6M8 6h10v10"/></svg>';
const icons = ['<path d="M4 20V10m5.3 10V4m5.4 16v-7M20 20V7"/>', '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><circle cx="12" cy="12" r="2"/><path d="M7 12h3m3.6-1.3 3.8-4.2m-3.8 6.8 3.8 4.2"/>', '<rect x="3" y="4" width="18" height="13"/><path d="M8 21h8M7 13l3-3 3 2 4-5"/>', '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'];
const cards = [['spoiler-safe', 'spoiler-safe/home.jpg'], ['keylume', 'keylume/lighting.png'], ['cn-braindance', 'cn-braindance/news-mac.png'], ['blindspot-ai', 'blindspot-ai/reassess.jpg'], ['noted-f1-stewarding', null]];
const fix = [
  ['staten-island-otp', 'XGBoost wins by 18.7%', 'It was a three way tie', 'An initial six-month hold-out showed XGBoost beating the field by 18.7%, until five more months of data arrived and that lead evaporated. Across 119 one-step-ahead forecasts, XGBoost, SARIMA, and Prophet come out statistically tied.'],
  ['disease-progression', 'The model scores 0.864', 'The honest score is 0.828', 'The synthetic data was leaking future diagnoses into past records. Before the leak was fixed, the same XGBoost scored 0.864 ROC-AUC. Closing it dropped the score to 0.828, which is the number I report.'],
  ['nyc-ems-slow-response', 'It did better in 2025', 'The city got slower', 'Every headline metric looked better on the protected 2025 year, but that was the city’s own slow-response rate drifting upward under a fixed threshold, not the model improving.']];
export const home = c.page({ title: 'Portrait, Chinmay Naringrekar', fonts, theme: '#14171d', cls: 'home', js: ['main.js'], body: `
${nav('')}
<main id="main">
<section class="hero" id="hero"><div class="glow" aria-hidden="true"></div><svg class="arc" viewBox="0 0 600 600" aria-hidden="true"><circle cx="300" cy="300" r="298" pathLength="1"/></svg>
<h1><span>Turning</span> <span>operational</span> <span>data into</span> <span>reliable</span> <span>decisions.</span></h1>
<div class="me-pic"><img src="../shared/portrait-cut.webp" alt="Portrait of Chinmay Naringrekar" width="886" height="886" fetchpriority="high"><img class="warm" src="../shared/portrait-warm.webp" alt="" width="886" height="886"></div>
<div class="intro"><p>${c.intro}</p><p class="cta"><a class="btn" href="#work">View my work ${arrow}</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></div></section>
<ul class="strip"><li><b>PhD</b><span>Information Systems Engineering Management, in progress</span></li><li><b>2 Masters</b><span>Information Systems and Information Technology</span></li><li><b>5 years</b><span>Analytics experience, New York City</span></li></ul>
<section class="work" id="work"><h2>Things I've shipped.</h2><div class="cards">${cards.map(([s, f]) => { const p = by(s); return `<article class="card${f ? '' : ' plain'}" data-see>${f ? `<div class="pic"><img src="${c.shot(f)}" alt="Screenshot of ${p.name}" loading="lazy" decoding="async" width="1280" height="800"></div>` : ''}<div class="txt"><h3><a href="${p.links[0].href}">${p.name}</a></h3><p class="kind">${p.kind}</p><p>${p.text}</p></div><span class="go">${arrow}</span></article>`; }).join('')}</div></section>
<section class="held" aria-labelledby="held"><h2 id="held">The first answer is not always the honest one.</h2>${fix.map(([s, a, b, t]) => `<div class="fix" data-fix><div class="pin"><p class="claim"><s>${a}</s></p><p class="truth">${b}</p><div class="why"><p>${t}</p><a href="${by(s).links[0].href}">Read about ${by(s).name}</a></div></div></div>`).join('')}</section>
<section class="ml" id="ml"><h2>Projects with a point of view.</h2><ul>${c.ml.map(p => `<li><h3><a href="${p.links[0].href}">${p.name}</a></h3><div><p class="kind">${p.kind}${p.wip ? ', work in progress' : ''}</p><p>${p.text}</p></div></li>`).join('')}</ul></section>
<section class="dash" id="dash"><h2>Dashboards built to be used.</h2><ul>${c.dash.map(p => `<li><h3><a href="${p.links[0].href}">${p.name}</a></h3><p class="kind">${p.kind}</p><p>${p.text}</p></li>`).join('')}</ul></section>
<section class="about" id="about"><div><h2>Research mindset. Operational instincts.</h2>${c.about.map(t => `<p>${t}</p>`).join('')}<ul class="creds">${c.creds.map(x => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join('')}</ul></div><div class="kit"><h3>The toolkit</h3><dl>${c.skills.map((s, i) => `<div><svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg><dt>${s.t}</dt><dd>${s.d}</dd></div>`).join('')}</dl></div></section>
<section class="end" id="contact"><i aria-hidden="true"></i><h2>Let's connect.</h2><div><p>${c.contactText}</p><p class="cta"><a class="btn dark" href="${c.mail}">Email me ${arrow}</a><a href="${c.li}">LinkedIn</a><a href="${c.gh}">GitHub</a></p></div></section>
</main>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Portrait', fonts, theme: '#14171d', cls: 'proj', js: ['main.js'], body: `
${nav('index.html')}
<main id="main">
<section class="phero" id="hero"><div class="glow" aria-hidden="true"></div><h1>Spoiler Safe</h1><div class="laptop"><div class="lid"><img src="${c.shot('spoiler-safe/home.jpg')}" alt="Spoiler Safe home page with a row of drawn show covers" width="2560" height="1520"></div><div class="base"></div></div></section>
<section class="open"><p class="lede">${s.lede}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub ${arrow}</a><a href="#results">See the results</a></p></section>
<section class="two"><div class="prose">${s.prose.map(p => `<p>${p}</p>`).join('')}</div><div class="panel"><h2>What it lets you see</h2>${c.filter()}</div></section>
<section class="full">${c.film()}</section>
<section class="block"><h2>What it does.</h2>${c.list(s.features, 'ul', 'feat')}</section>
<section class="shots">${c.shots()}</section>
<section class="block" id="results"><h2>What held up.</h2><p class="lede">${s.resultsLede}</p>${c.table()}</section>
<section class="block threw"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'dead')}</section>
<section class="block"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'build')}</section>
<section class="block"><h2>Project details.</h2>${c.spec()}</section>
<section class="end"><i aria-hidden="true"></i><h2>Run it yourself.</h2><div><p>${s.ctaText}</p><p class="cta"><a class="btn dark" href="${s.repo}">View on GitHub ${arrow}</a><a href="index.html#work">All work</a></p></div></section>
</main>` });
