import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderStill } from '@remotion/renderer';

const out = path.resolve('output/illustration-review');
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), outDir: path.join(out, '.bundle') });
const compositions = await getCompositions(serveUrl);
const previews: { name: string; file: string }[] = [];
for (const [id, frames] of [
  ['CharacterDesignSheet', [0]],
  ['StorybookActingLandscape', [0, 150, 330]],
  ['StorybookActingPortrait', [0, 150, 330]],
  ['StorybookActingSquare', [150]],
  ['CelActingLandscape', [150]],
] as const) {
  const composition = compositions.find(c => c.id === id);
  if (!composition) throw new Error(`Composition not found: ${id}`);
  for (const frame of frames) {
    const file = `${id}-${frame}.png`;
    await renderStill({ serveUrl, composition, output: path.join(out, file), frame, scale: 0.5, imageFormat: 'png', logLevel: 'warn' });
    previews.push({ name: `${id} · frame ${frame}`, file });
    console.log(`[illustration] ${file}`);
  }
}
const cards = previews.map(p => `<figure><img src="${p.file}" alt="${p.name}"><figcaption>${p.name}</figcaption></figure>`).join('\n');
fs.writeFileSync(path.join(out, 'contact-sheet.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Illustration review</title><style>body{margin:30px;background:#eee8da;color:#283f39;font:16px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:20px}figure{margin:0}img{width:100%;max-height:520px;object-fit:contain;background:#d9dbcb}figcaption{padding:8px;font-size:13px}</style><h1>Illustration review — QA only</h1><p>Silent acting studies. Inspect anatomy, gestures, identity and framing. Review movement separately in Studio.</p><main>${cards}</main></html>`);
console.log(`Review: ${path.join(out, 'contact-sheet.html')}`);
