#!/usr/bin/env node
// Нативная сборка macOS: Swift + WKWebView, универсальный бинарник (arm64 + x86_64).
//   node tools/package-mac-native.mjs [--no-dmg]
// Результат: release/Настолки.app и release/Nastolki-macOS.dmg

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, APP_NAME, log, layout, readPkg, fmtSize, dirSize } from './pack-common.mjs';

const SH = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: opts.stdio || 'pipe', ...opts });

export async function packageMacNative({ dmg = true, quiet = false } = {}) {
  const pkg = readPkg();
  const L = layout();
  const work = path.join(ROOT, '.cache', 'native');
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  const swift = path.join(ROOT, 'native', 'main.swift');
  if (!fs.existsSync(swift)) throw new Error('Нет native/main.swift');

  const bins = [];
  const arches = (process.env.NASTOLKI_NATIVE_ARCHES || 'arm64').split(',');
  for (const arch of arches) {
    log.step(`Swift ${arch}`);
    const out = path.join(work, arch);
    SH('xcrun', ['swiftc', '-O', '-whole-module-optimization', '-target', `${arch}-apple-macos11.0`, swift, '-o', out]);
    bins.push(out);
  }
  const bin = path.join(work, 'nastolki');
  if (bins.length > 1) SH('lipo', ['-create', ...bins, '-output', bin]);
  else fs.copyFileSync(bins[0], bin);
  log.ok(`бинарник: ${fmtSize(fs.statSync(bin).size)}`);

  const appDir = path.join(L.release, `${APP_NAME}.app`);
  fs.rmSync(appDir, { recursive: true, force: true });
  const contents = path.join(appDir, 'Contents');
  fs.mkdirSync(path.join(contents, 'MacOS'), { recursive: true });
  fs.mkdirSync(path.join(contents, 'Resources'), { recursive: true });
  fs.copyFileSync(bin, path.join(contents, 'MacOS', APP_NAME));
  fs.chmodSync(path.join(contents, 'MacOS', APP_NAME), 0o755);
  fs.copyFileSync(path.join(ROOT, 'native', 'Info.plist'), path.join(contents, 'Info.plist'));
  for (const key of ['CFBundleShortVersionString', 'CFBundleVersion']) {
    try {
      SH('/usr/libexec/PlistBuddy', ['-c', `Set :${key} ${pkg.version}`, path.join(contents, 'Info.plist')]);
    } catch { /* ключа нет — не критично */ }
  }
  const html = path.join(L.distHtml);
  if (!fs.existsSync(html)) throw new Error('Сначала соберите интерфейс: node tools/build.mjs');
  fs.copyFileSync(html, path.join(contents, 'Resources', 'index.html'));
  const icns = path.join(ROOT, 'assets', 'icons', 'icon.icns');
  if (fs.existsSync(icns)) fs.copyFileSync(icns, path.join(contents, 'Resources', 'icon.icns'));

  // ad-hoc подпись: нативный бинарник без вложенных фреймворков проходит проверку
  try {
    SH('codesign', ['--force', '--sign', '-', appDir]);
    log.ok('подпись ad-hoc');
  } catch (e) {
    log.warn(`codesign: ${String(e.stderr || e.message).trim().slice(0, 200)}`);
  }

  let dmgPath = null;
  if (dmg) {
    dmgPath = path.join(L.release, 'Nastolki-macOS.dmg');
    const stage = path.join(work, 'dmg');
    fs.mkdirSync(stage, { recursive: true });
    fs.cpSync(appDir, path.join(stage, `${APP_NAME}.app`), { recursive: true, verbatimSymlinks: true });
    try { fs.symlinkSync('/Applications', path.join(stage, 'Программы')); } catch {}
    fs.rmSync(dmgPath, { force: true });
    SH('hdiutil', ['create', '-volname', `${APP_NAME} ${pkg.version}`, '-srcfolder', stage, '-ov', '-format', 'UDZO', '-quiet', dmgPath]);
    log.ok(`Nastolki-macOS.dmg — ${fmtSize(fs.statSync(dmgPath).size)}`);
  }
  log.ok(`${APP_NAME}.app — ${fmtSize(dirSize(appDir))}`);
  return { appDir, dmg: dmgPath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  packageMacNative({ dmg: !process.argv.includes('--no-dmg') }).catch((e) => {
    log.err(e.stack || e.message);
    process.exit(1);
  });
}
