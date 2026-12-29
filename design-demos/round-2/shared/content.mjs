// Reads the live site's own HTML so the demos never retype copy.
import { readFileSync } from 'node:fs';
const root = new URL('../../../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const all = (s, re) => [...s.matchAll(re)];
const strip = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const home = read('index.html');
const sec = id => home.split(`id="${id}"`)[1].split('</section>')[0];
const fixHref = h => h.startsWith('projects/') ? (h === 'projects/spoiler-safe.html' ? 'spoiler-safe.html' : '../../../' + h) : h;
const parse = (id, group) => all(sec(id), /<article[^>]*>([\s\S]*?)<\/article>/g).map(([, a]) => {
  const links = all(a, /<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g).map(([, h, t]) => ({ href: fixHref(h), text: t }));
  return { group, slug: links[0].href.split('/').pop().replace('.html', ''), name: strip(a.match(/<h3>([\s\S]*?)<\/h3>/)[1]),
    kind: strip(a.match(/class="eyebrow">([\s\S]*?)<\/p>/)[1]), text: strip(a.match(/<\/h3>\s*<p>([\s\S]*?)<\/p>/)[1]), wip: a.includes('badge wip'), links };
});
export const apps = parse('apps', 'apps'), ml = parse('projects', 'ml'), dash = parse('dashboards', 'dash');
export const projects = [...apps, ...ml, ...dash];
export const skills = all(sec('skills'), /<h4>(.*?)<\/h4><p>(.*?)<\/p>/g).map(([, t, d]) => ({ t, d }));
const ab = sec('about');
export const about = all(ab, /<p class="lede"[^>]*>([\s\S]*?)<\/p>/g).map(m => strip(m[1]));
export const creds = all(ab, /<li><strong>(.*?)<\/strong><span>(.*?)<\/span>/g).map(([, t, d]) => ({ t, d }));
export const contactText = strip(sec('contact').match(/<p class="lede"[^>]*>([\s\S]*?)<\/p>/)[1]);
export const intro = strip(home.match(/<p class="lede reveal in">([\s\S]*?)<\/p>/)[1]);
export const headline = 'Turning operational data into reliable decisions.';
export const mail = 'mailto:naringrekarchinmay@gmail.com', li = 'https://www.linkedin.com/in/chinmay-naringrekar', gh = 'https://github.com/naringrekarchinmay';

const s = read('projects/spoiler-safe.html');
const steps = part => all(part, /<h4>(.*?)<\/h4><p>([\s\S]*?)<\/p>/g).map(([, t, d]) => ({ t, d }));
const between = (a, b) => s.split(a)[1].split(b)[0];
const A = '../../../projects/assets/';
export const shot = f => '../shared/shots/' + f.replace('/', '-').replace(/\.\w+$/, '.webp');
export const ss = {
  name: 'Spoiler Safe', kind: strip(s.match(/<p class="eyebrow">(.*?)<\/p>/)[1]), lede: strip(s.match(/<p class="lede">([\s\S]*?)<\/p>/)[1]),
  prose: all(between('<div class="prose reveal">', '</div>'), /<p>([\s\S]*?)<\/p>/g).map(m => m[1]),
  features: steps(between('What it does.', '</section>')),
  shots: all(s, /<img src="assets\/spoiler-safe\/([^"]+)" alt="([^"]+)"[\s\S]*?<p class="viz-note[^>]*>([\s\S]*?)<\/p>/g).map(([, f, alt, cap]) => ({ src: shot('spoiler-safe/' + f), alt, cap })),
  filmNote: strip(s.match(/<\/figure>\s*<p class="viz-note reveal">([\s\S]*?)<\/p>/)[1]),
  resultsLede: 'Two separate questions: does later text ever get through, and are the answers any good?',
  rows: all(between('<tbody>', '</tbody>'), /<tr([^>]*)><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g).map(([, h, a, b, c]) => ({ hi: !!h, a, b, c })),
  resultsNote: strip(between('</table>', '</section>')),
  failed: steps(between('Ideas the tests threw out.', '</section>')), approach: steps(between('How it was built.', '</section>')),
  spec: all(s, /<dt>(.*?)<\/dt><dd>([\s\S]*?)<\/dd>/g).map(([, t, d]) => ({ t, d })), chips: all(s, /class="chip">(.*?)</g).map(m => m[1]),
  ctaText: 'The code, the tests and the design notes are on GitHub. Looking up characters is free and needs no account.',
  repo: 'https://github.com/naringrekarchinmay/spoiler-safe',
};


// Building blocks. Each world wraps, orders and styles these its own way.
export const linkRow = p => `<p class="links">${p.links.map((l, i) => `<a href="${l.href}"${l.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${i ? l.text : 'Read about ' + p.name}</a>`).join('')}</p>`;
export const film = () => `<figure class="film"><video controls playsinline preload="none" poster="${A}spoiler-safe/film-poster.jpg" width="1920" height="1080"><source src="${A}spoiler-safe/spoiler-safe-film.mp4" type="video/mp4"></video><figcaption>${ss.filmNote}</figcaption></figure>`;
export const table = () => `<div class="table"><table><thead><tr><th scope="col">Measure</th><th scope="col">Spoiler Safe</th><th scope="col">Comparison</th></tr></thead><tbody>${ss.rows.map(r => `<tr${r.hi ? ' class="hi"' : ''}><th scope="row">${r.a}</th><td>${r.b}</td><td>${r.c}</td></tr>`).join('')}</tbody></table></div><p class="note">${ss.resultsNote}</p>`;
export const list = (items, tag = 'ul', cls = '') => `<${tag} class="${cls}">${items.map(i => `<li><h3>${i.t}</h3><p>${i.d}</p></li>`).join('')}</${tag}>`;
export const spec = () => `<dl class="spec">${ss.spec.map(r => `<div><dt>${r.t}</dt><dd>${r.d}</dd></div>`).join('')}</dl><p class="tools">Built with ${ss.chips.slice(0, -1).join(', ')} and ${ss.chips.at(-1)}.</p>`;
export const shots = () => ss.shots.map(x => `<figure class="shot"><img src="${x.src}" alt="${x.alt}" loading="lazy" decoding="async" width="2560" height="1520"><figcaption>${x.cap}</figcaption></figure>`).join('');
const story = ['Mara takes the night job at the lighthouse.', 'A stranger called Finn rows ashore and asks for a room.', 'Mara finds the old keeper&rsquo;s logbook, with pages cut out.', 'Finn knows the name of the missing keeper.', 'The missing pages turn up in Finn&rsquo;s coat.', 'Finn is the keeper&rsquo;s son.', 'The lamp goes out, and a ship is due.', 'Mara lights it by hand and the ship comes home.'];
export const filter = () => `<div class="filter" data-filter><label for="ep">Last episode you finished: <output>3</output></label><input id="ep" type="range" min="1" max="8" value="3"><ol>${story.map((t, i) => `<li${i > 2 ? ' class="later"' : ''}><b>Episode ${i + 1}</b> <span${i > 2 ? ' aria-hidden="true"' : ''}>${t}</span></li>`).join('')}</ol><p class="note">A made-up story, to show the idea. In the real tool the later rows are never fetched at all.</p></div>`;
export const page = ({ title, dir, fonts, body, js = [], cls = '', theme }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="robots" content="noindex"><meta name="theme-color" content="${theme}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<link rel="stylesheet" href="../shared/base.css"><link rel="stylesheet" href="style.css">
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
${body}
<script src="../shared/base.js"></script>
${js.map(f => `<script src="${f}"></script>`).join('\n')}
</body>
</html>`;
export const portrait = (cls = 'portrait') => `<img class="${cls}" src="../shared/portrait.jpg" alt="Portrait of Chinmay Naringrekar" width="886" height="886" loading="lazy" decoding="async">`;
