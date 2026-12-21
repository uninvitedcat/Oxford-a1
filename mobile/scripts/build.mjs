import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(root, '..');
const out = resolve(root, 'www');

export function adaptHtml(html) {
  const pattern = /<script>\s*tailwind\.config\s*=\s*([\s\S]*?)\s*<\/script>/;
  const match = html.match(pattern);
  if (!match) throw new Error('Web sürümünün Tailwind yapılandırması bulunamadı.');
  const sandbox = { tailwind: {} };
  vm.runInNewContext('tailwind.config = ' + match[1], sandbox, { timeout: 1000 });
  const config = sandbox.tailwind.config;
  if (!config?.theme) throw new Error('Tailwind teması geçersiz.');
  // Keep the website source untouched, but do not load code from a CDN in native builds.
  html = html.replace(/<script\s+src="https:\/\/cdn\.tailwindcss\.com[^"]*"\s*><\/script>/, '<link rel="stylesheet" href="./tailwind.css">')
    .replace(pattern, '')
    .replace(/<link[^>]*href="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>/g, '')
    .replaceAll('navigator.clipboard.writeText', 'window.vtClipboardWrite')
    .replace('if(navigator.vibrate)navigator.vibrate(35);', '')
    .replace(/<script>\s*\(\(\)=>\{const version=document\.querySelector\('meta\[name="studio-version"\]'\)[\s\S]*?<\/script>/, '')
    .replace('</head>', '<link rel="stylesheet" href="./native-fonts.css"><link rel="stylesheet" href="./native.css"><script src="./native.js"></script></head>')
    .replace('</body>', '<script src="./native-ready.js"></script></body>')
    .replace(/href="\.\/icon\.svg"(?=\s*><style|\s*>)/g, 'href="./icon.png"');
  if (html.includes('cdn.tailwindcss.com') || html.includes('tailwind.config =')) throw new Error('CDN kodu kaldı.');
  return { html, config };
}

async function fonts() {
  const base = resolve(root, 'node_modules/@fontsource');
  const choices = [
    ['lora', ['400-italic','500','600','700']],
    ['plus-jakarta-sans', ['400','500','600','700']]
  ];
  const all = [];
  await mkdir(resolve(out, 'files'), { recursive: true });
  for (const [family, weights] of choices) {
    for (const subset of ['latin','latin-ext']) for (const style of weights) {
      let css = await readFile(resolve(base, family, subset + '-' + style + '.css'), 'utf8');
      // WOFF2 is supported by the native WebViews; avoid shipping duplicate WOFF files.
      css = css.replace(/,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g, '');
      all.push(css);
      for (const m of css.matchAll(/url\(\.\/files\/([^)]*)\)/g))
        await copyFile(resolve(base, family, 'files', m[1]), resolve(out, 'files', m[1]));
    }
    await copyFile(resolve(base, family, 'LICENSE'), resolve(out, 'font-license-' + family + '.txt'));
  }
  await writeFile(resolve(out, 'native-fonts.css'), all.join('\n'));
}

export async function build() {
  const raw = await readFile(resolve(source, 'index.html'), 'utf8');
  const { html, config } = adaptHtml(raw);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const css = await postcss([tailwindcss({ ...config, content: [{ raw, extension: 'html' }] })])
    .process('@tailwind base;\n@tailwind components;\n@tailwind utilities;', { from: undefined });
  await writeFile(resolve(out, 'tailwind.css'), css.css);
  await writeFile(resolve(out, 'index.html'), html);
  for (const name of ['native.js','native-ready.js','native.css'])
    await copyFile(resolve(root, 'src', name), resolve(out, name));
  await mkdir(resolve(out, 'games'), { recursive: true });
  for (const name of ['engine.js','art.js','games.js','games.css'])
    await copyFile(resolve(source, 'games', name), resolve(out, 'games', name));
  await copyFile(resolve(source,'manifest.webmanifest'), resolve(out,'manifest.webmanifest'));
  const icon = await readFile(resolve(source, 'icon.svg'));
  await copyFile(resolve(source, 'icon.svg'), resolve(out, 'icon.svg'));
  await sharp(icon).resize(512,512).png().toFile(resolve(out, 'icon.png'));
  await fonts();
  console.log('VocabTree mobil paketi hazır: www/');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
