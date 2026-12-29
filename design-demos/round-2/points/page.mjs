import * as c from '../shared/content.mjs';
const fonts = 'family=Anybody:wdth,wght@50..150,300..900';
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#apps">Apps</a><a href="${h}#ml">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a></nav></header>`;
const step = p => `<section class="step" data-form="${p.slug}"><div><h3>${p.name}</h3><p class="kind">${p.kind}${p.wip ? ', work in progress' : ''}</p><p>${p.text}</p>${c.linkRow(p)}</div></section>`;
export const home = c.page({ title: 'Data Portrait, Chinmay Naringrekar', fonts, theme: '#123c9c', cls: 'home', js: ['../shared/gl.js', 'face.js', 'main.js'], body: `
${nav('')}<canvas id="cloud" role="img" aria-label="Portrait of Chinmay Naringrekar drawn from thousands of points"></canvas>
<main id="main">
<section class="step hero" data-form="face"><div><h1>${c.headline}</h1><p>${c.intro}</p><p class="cta"><a class="btn" href="#apps">See the work</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></div></section>
<div id="apps"><h2 class="vh">Apps and tools</h2>${c.apps.map(step).join('')}</div>
<div id="ml"><h2 class="vh">Machine learning projects</h2>${c.ml.map(step).join('')}</div>
<section class="step long" id="dash" data-form="globe"><div><h2>Dashboards built to be used.</h2><ul>${c.dash.map(p => `<li><h3><a href="${p.links[0].href}">${p.name}</a></h3><p>${p.text}</p></li>`).join('')}</ul></div></section>
<section class="step long" data-form="layers"><div><h2>The toolkit.</h2><ul>${c.skills.map(s => `<li><h3>${s.t}</h3><p>${s.d}</p></li>`).join('')}</ul></div></section>
<section class="step long" id="about" data-form="face"><div><h2>Research mindset. Operational instincts.</h2>${c.about.map(t => `<p>${t}</p>`).join('')}<ul class="creds">${c.creds.map(x => `<li><b>${x.t}</b> ${x.d}</li>`).join('')}</ul></div></section>
<section class="step" id="contact" data-form="wave"><div><h2 class="huge">Let's connect.</h2><p>${c.contactText}</p><p class="cta"><a class="btn" href="${c.mail}">Email me</a><a href="${c.li}">LinkedIn</a><a href="${c.gh}">GitHub</a></p></div></section>
</main>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Data Portrait', fonts, theme: '#123c9c', cls: 'proj', js: ['../shared/gl.js', 'face.js', 'main.js'], body: `
${nav('index.html')}
<main id="main">
<section class="phero"><canvas id="cloud" data-one="episodes" role="img" aria-label="Eight bands of points, one per episode. Bands after the chosen episode fall away."></canvas><div><h1>${s.name}</h1><p class="lede">${s.lede}</p>${c.filter()}<p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="#results">See the results</a></p></div></section>
<section class="light prose"><div>${s.prose.map(p => `<p>${p}</p>`).join('')}</div></section>
<section class="light pad">${c.film()}</section>
<section class="light pad"><h2>What it does.</h2>${c.list(s.features, 'ul', 'feat')}</section>
<section class="light pad shots">${c.shots()}</section>
<section class="pad" id="results"><h2>What held up.</h2><p class="lede">${s.resultsLede}</p>${c.table()}</section>
<section class="gold pad"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'feat')}</section>
<section class="light pad"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'build')}</section>
<section class="light pad"><h2>Project details.</h2>${c.spec()}</section>
<section class="pad last"><h2 class="huge">Run it yourself.</h2><p>${s.ctaText}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="index.html#apps">All projects</a></p></section>
</main>` });
