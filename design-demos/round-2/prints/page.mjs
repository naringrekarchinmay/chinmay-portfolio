import * as c from '../shared/content.mjs';
const fonts = 'family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@500;700;900';
const nav = h => `<header class="top"><a class="me" href="${h}#main">Chinmay Naringrekar</a><nav aria-label="Main"><a href="${h}#apps">Apps</a><a href="${h}#ml">Machine learning</a><a href="${h}#dash">Dashboards</a><a href="${h}#about">About</a><a href="${h}#contact">Contact</a></nav></header>`;
const poster = (slug, alt) => `<canvas class="print" data-art="${slug}" width="720" height="960" role="img" aria-label="${alt}"></canvas>`;
const wall = p => `<article class="hang"><a href="${p.links[0].href}" tabindex="-1" aria-hidden="true">${poster(p.slug, 'Poster for ' + p.name)}</a><div class="label"><h3>${p.name}</h3><p class="kind">${p.kind}${p.wip ? ', work in progress' : ''}</p><p>${p.text}</p>${c.linkRow(p)}</div></article>`;
export const home = c.page({ title: 'Print Room, Chinmay Naringrekar', fonts, theme: '#e9eef0', cls: 'home', js: ['face.js', 'art.js', 'main.js'], body: `
${nav('')}
<main id="main"><div class="gallery" id="gallery"><div class="view"><div class="track" id="track">
<section class="panel first"><div><h1>${c.headline}</h1><p>${c.intro}</p><p class="cta"><a class="btn" href="#apps">See the prints</a><a href="${c.gh}">GitHub</a><a href="${c.li}">LinkedIn</a></p></div>${poster('portrait', 'Two colour halftone portrait of Chinmay Naringrekar')}</section>
<section class="row" id="apps"><h2><span>Things I've shipped.</span></h2>${c.apps.map(wall).join('')}</section>
<section class="row" id="ml"><h2><span>Projects with a point of view.</span></h2>${c.ml.map(wall).join('')}</section>
<section class="row cards" id="dash"><h2><span>Dashboards built to be used.</span></h2><div>${c.dash.map(p => `<article><a href="${p.links[0].href}" tabindex="-1" aria-hidden="true">${poster(p.slug, 'Print for ' + p.name)}</a><div><h3><a href="${p.links[0].href}">${p.name}</a></h3><p>${p.text}</p></div></article>`).join('')}</div></section>
<section class="panel kit" aria-label="The toolkit"><h2>The toolkit.</h2><dl>${c.skills.map(s => `<div><dt>${s.t}</dt><dd>${s.d}</dd></div>`).join('')}</dl></section>
<section class="panel about" id="about"><div><h2>Research mindset. Operational instincts.</h2>${c.about.map(t => `<p>${t}</p>`).join('')}</div><ul>${c.creds.map(x => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join('')}</ul></section>
<section class="panel end" id="contact"><h2>Let's connect.</h2><p>${c.contactText}</p><p class="cta"><a class="btn" href="${c.mail}">Email me</a><a href="${c.li}">LinkedIn</a><a href="${c.gh}">GitHub</a></p></section>
</div><div class="rail" aria-hidden="true"><i></i></div></div></div></main>` });
const s = c.ss;
export const project = c.page({ title: 'Spoiler Safe, Print Room', fonts, theme: '#ff5fa8', cls: 'proj', js: ['face.js', 'art.js', 'main.js'], body: `
${nav('index.html')}
<main id="main">
<section class="phero">${poster('spoiler-safe', 'Poster for Spoiler Safe')}<div><h1>${s.name}</h1><p class="lede">${s.lede}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="#results">See the results</a></p></div></section>
<section class="prose"><div>${s.prose.map(p => `<p>${p}</p>`).join('')}</div></section>
<section class="proof"><canvas id="proof" width="1200" height="1200" role="img" aria-label="A print whose second ink stops at the chosen episode"></canvas><div><h2>The ink stops where you stopped.</h2>${c.filter()}</div></section>
<section class="wide">${c.film()}</section>
<section class="wide"><h2>What it does.</h2>${c.list(s.features, 'ul', 'feat')}</section>
<section class="shots">${c.shots()}</section>
<section class="res" id="results"><h2>What held up.</h2><p class="lede">${s.resultsLede}</p>${c.table()}</section>
<section class="wide"><h2>Ideas the tests threw out.</h2>${c.list(s.failed, 'ul', 'spoiled')}</section>
<section class="made"><h2>How it was built.</h2>${c.list(s.approach, 'ol', 'build')}</section>
<section class="wide"><h2>Project details.</h2>${c.spec()}</section>
<section class="foot"><h2>Run it yourself.</h2><p>${s.ctaText}</p><p class="cta"><a class="btn" href="${s.repo}">View on GitHub</a><a href="index.html#apps">Back to the print room</a></p></section>
</main>` });
