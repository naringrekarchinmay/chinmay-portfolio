// node build.mjs : renders every demo to plain static HTML.
import { writeFileSync, readFileSync } from 'node:fs';
// Styles and scripts are inlined so every page is one file: no failed requests, and a double click works.
const inline = (h, w) => { const get = f => readFileSync(new URL(`./${w}/${f}`, import.meta.url), 'utf8');
  return h.replace(/<link rel="stylesheet" href="(?!http)([^"]+)">/g, (_, f) => `<style>\n${get(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${get(f)}</script>`); };
const want = process.argv.slice(2), worlds = want.length ? want : ['forest', 'keys', 'portrait', 'prints', 'files', 'points'];
for (const w of worlds) {
  const { home, project } = await import(`./${w}/page.mjs`);
  for (const [f, h] of [['index.html', home], ['spoiler-safe.html', project]]) {
    if (/[\u2013\u2014]/.test(h)) console.warn('dash found in', w, f, h.match(/.{30}[\u2013\u2014].{30}/)?.[0]);
    writeFileSync(new URL(`./${w}/${f}`, import.meta.url), inline(h, w));
  }
  console.log('built', w);
}
