import { existsSync } from 'node:fs';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { build } from './build.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const capCli = resolve(root, 'node_modules/@capacitor/cli/bin/capacitor');
const cap = (...args) => {
  const r = spawnSync(process.execPath, [capCli, ...args], { cwd: root, stdio:'inherit' });
  if (r.status !== 0) throw new Error('Capacitor command failed: ' + args.join(' '));
};
const dark = '#244b3b';
async function rewrite(path, transform) {
  await writeFile(path, transform(await readFile(path,'utf8')));
}

async function brand(platform) {
  const svg = await readFile(resolve(root,'../icon.svg'), 'utf8');
  const transparent = Buffer.from(svg.replace(/<rect[^>]*\/>/, ''));
  const icon = Buffer.from(svg);
  if (platform === 'ios') {
    const dir = resolve(root,'ios/App/App/Assets.xcassets');
    await sharp(icon).resize(1024,1024).flatten({background:dark}).png().toFile(resolve(dir,'AppIcon.appiconset/AppIcon-512@2x.png'));
    const splashLogo = await sharp(transparent).resize(600,600).png().toBuffer();
    const splash = await sharp({create:{width:2732,height:2732,channels:3,background:dark}})
      .composite([{input:splashLogo,gravity:'centre'}]).png().toBuffer();
    for (const name of await readdir(resolve(dir,'Splash.imageset'))) if (name.endsWith('.png'))
      await writeFile(resolve(dir,'Splash.imageset',name),splash);
  } else {
    const res = resolve(root,'android/app/src/main/res');
    for (const folder of await readdir(res)) {
      const dir = resolve(res,folder);
      if (/^mipmap-(mdpi|hdpi|xhdpi|xxhdpi|xxxhdpi)$/.test(folder)) {
        for (const file of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']) {
          const path = resolve(dir,file), {width,height} = await sharp(path).metadata();
          if (file.includes('foreground')) {
            const markSize = Math.round(width*.64);
            const mark = await sharp(transparent).resize(markSize,markSize).png().toBuffer();
            await sharp({create:{width,height,channels:4,background:'#00000000'}})
              .composite([{input:mark,gravity:'centre'}]).png().toFile(path+'.new');
          } else {
            await sharp(icon).resize(width,height).flatten({background:dark}).png().toFile(path+'.new');
          }
          await writeFile(path,await readFile(path+'.new'));
          const {unlink} = await import('node:fs/promises'); await unlink(path+'.new');
        }
      }
      if (folder.startsWith('drawable') && existsSync(resolve(dir,'splash.png'))) {
        const path = resolve(dir,'splash.png'), {width,height} = await sharp(path).metadata();
        const size = Math.round(Math.min(width,height)*.26);
        const mark = await sharp(transparent).resize(size,size).png().toBuffer();
        const splash = await sharp({create:{width,height,channels:3,background:dark}}).composite([{input:mark,gravity:'centre'}]).png().toBuffer();
        await writeFile(path,splash);
      }
    }
    await rewrite(resolve(res,'values/ic_launcher_background.xml'),s=>s.replace(/(<color name="ic_launcher_background">)[^<]+/,'$1'+dark));
    await rewrite(resolve(res,'values/styles.xml'),s=>s.includes('windowSplashScreenAnimatedIcon')?s:s.replace('<item name="android:background">@drawable/splash</item>', '<item name="android:background">@drawable/splash</item>\n        <item name="windowSplashScreenBackground">'+dark+'</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>'));
    // Avoid copying WebView login data into automatic device backups.
    await rewrite(resolve(root,'android/app/src/main/AndroidManifest.xml'),s=>s.replace('android:allowBackup="true"','android:allowBackup="false"').replace(/android:launchMode="singleTask"(?:\s*android:windowSoftInputMode="adjustResize")?/, 'android:launchMode="singleTask"\n            android:windowSoftInputMode="adjustResize"'));
  }
}

const targets = process.argv.slice(2);
if (!targets.length) targets.push('ios','android');
if (targets.some(x=>!['ios','android'].includes(x))) throw new Error('Use ios or android.');
await build();
for (const target of targets) {
  if (!existsSync(resolve(root,target))) cap('add',target,...(target==='ios'?['--packagemanager','SPM']:[]));
  cap('sync', target);
  await brand(target);
}
