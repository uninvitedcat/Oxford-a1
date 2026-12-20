import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { adaptHtml } from '../scripts/build.mjs';
const source = await readFile(new URL('../../index.html',import.meta.url),'utf8');
const html = await readFile(new URL('../www/index.html',import.meta.url),'utf8');
const cfg = JSON.parse(await readFile(new URL('../capacitor.config.json',import.meta.url),'utf8'));

test('native bundle uses local web resources and no remote page wrapper', () => {
  assert.equal(cfg.webDir,'www');
  assert.equal(cfg.server?.url,undefined);
  assert.equal(cfg.appId,'tr.vocabtree.app');
  assert.ok(html.includes('href="./tailwind.css"'));
  assert.ok(html.includes('href="./native-fonts.css"'));
  assert.ok(!html.includes('cdn.tailwindcss.com'));
  assert.ok(!html.includes('fonts.googleapis.com'));
  assert.ok(!html.includes('_studio_check'));
});
test('adaptation retains game, users and duel UI', () => {
  const {html: rebuilt, config} = adaptHtml(source);
  assert.equal(rebuilt,html);
  assert.ok(config.theme.extend.colors.sage);
  for(const id of ['studio-home','studio-workspace','duel-modal','d-form','lb-modal','vt-home-invites','grove-art'])
    assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes('window.vtClipboardWrite'));
});
