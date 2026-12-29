import * as c from '../shared/content.mjs';
const fonts = 'family=National+Park:wght@400;500;700;800';
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#apps">Apps</a><a href="${h}#ml">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a></nav></header>`;
const sign = (p, i) => `<section class="stop ${i % 2 ? 'r' : 'l'}" data-stop><article class="sign"><h3>${p.name}</h3><p class="kind">${p.kind}${p.wip ? ' <em>Work in progress</em>' : ''}</p><p>${p.text}</p>${c.linkRow(p)}</article></section>`;
export const home = c.page({ title: 'Random Forest, Chinmay Naringrekar', fonts, theme: '#12372a', cls: 'walk', js: ['../shared/gl.js', 'main.js'], body: `
${nav('')}
<canvas id="scene" aria-hidden="true"></canvas>
<p class="clock" aria-hidden="true">6:00 am</p>
<main id="main">
<section class="stop hero" data-stop><h1>${c.headline}</h1><p>${c.intro}</p><p class="cta"><a class="btn" href="#apps">Walk the forest</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></section>
<div id="apps"><h2 class="vh">Apps and tools</h2>${c.apps.map(sign).join('')}</div>
<div id="ml"><h2 class="vh">Machine learning projects</h2>${c.ml.map((p, i) => sign(p, i + 1)).join('')}</div>
<section class="stop grove" id="dash" data-stop><div class="sign wide"><h2>Dashboards built to be used.</h2><ul>${c.dash.map(p => `<li><h3><a href="${p.links[0].href}">${p.name}</a></h3><p>${p.text}</p></li>`).join('')}</ul></div></section>
<section class="stop r" data-stop><div class="sign"><h2>The toolkit</h2><dl>${c.skills.map(s => `<div><dt>${s.t}</dt><dd>${s.d}</dd></div>`).join('')}</dl></div></section>
<section class="stop l" id="about" data-stop><div class="sign wide"><div class="who">${c.portrait()}<h2>Research mindset. Operational instincts.</h2></div>${c.about.map(t => `<p>${t}</p>`).join('')}<ul class="creds">${c.creds.map(x => `<li><b>${x.t}</b> ${x.d}</li>`).join('')}</ul></div></section>
<section class="stop end" id="contact" data-stop><h2>Let's connect.</h2><p>${c.contactText}</p><p class="cta"><a class="btn" href="${c.mail}">Email me</a><a href="${c.li}">LinkedIn</a><a href="${c.gh}">GitHub</a></p></section>
</main>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Random Forest', fonts, theme: '#12372a', cls: 'one', js: ['../shared/gl.js', 'main.js'], body: `
${nav('index.html')}
<main id="main">
<div class="lead"><canvas id="scene" aria-hidden="true"></canvas><div class="sign"><h1>${s.name}</h1><p class="kind">${s.kind}</p><p>${s.lede}</p><p class="links"><a href="${s.repo}">View on GitHub</a><a href="#results">See the results</a></p></div></div>
<section class="col prose">${s.prose.map(p => `<p>${p}</p>`).join('')}</section>
<section class="rings"><div><h2>Every ring is an episode.</h2><p>Drag to the last one you finished. Everything outside that ring stays blank.</p>${c.filter()}</div><canvas id="rings" role="img" aria-label="Tree rings filled in up to the chosen episode"></canvas></section>
<section class="wide">${c.film()}</section>
<section class="wide"><h2>What it does.</h2>${c.list(s.features, 'ul', 'leaves')}</section>
<section class="shots">${c.shots()}</section>
<section class="wide" id="results"><h2>What held up.</h2><p class="sub">${s.resultsLede}</p>${c.table()}</section>
<section class="felled"><div class="wide"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'stumps')}</div></section>
<section class="wide"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'trail')}</section>
<section class="wide"><h2>Project details.</h2>${c.spec()}</section>
<section class="last"><h2>Run it yourself.</h2><p>${s.ctaText}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="index.html#apps">Back to the forest</a></p></section>
</main>` });
