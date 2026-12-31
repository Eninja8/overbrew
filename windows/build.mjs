// node build.mjs OUT : makes the Windows folder. Works on Windows, Mac and Linux.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import * as PE from 'pe-library'; import * as RE from 'resedit'; import toIco from 'png-to-ico';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.resolve(process.argv[2] || 'Overbrew'), GAME = path.resolve(process.env.GAME || path.join(HERE, '..'));
const EV = JSON.parse(fs.readFileSync(path.join(HERE, 'node_modules/electron/package.json'))).version, zip = path.join(HERE, `electron-${EV}.zip`), url = `https://github.com/electron/electron/releases/download/v${EV}/electron-v${EV}-win32-x64.zip`;
if (!fs.existsSync(zip)) execFileSync('curl', ['-fsSL', '-o', zip, url]);
const sums = execFileSync('curl', ['-fsSL', `https://github.com/electron/electron/releases/download/v${EV}/SHASUMS256.txt`]).toString(), { createHash } = await import('crypto'), h = createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
if (!sums.includes(h)) throw Error('the download does not match its checksum');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
process.platform === 'win32' ? execFileSync('tar', ['-xf', zip, '-C', OUT]) : execFileSync('unzip', ['-q', zip, '-d', OUT]);
for (const f of fs.readdirSync(path.join(OUT, 'locales'))) if (f !== 'en-US.pak') fs.rmSync(path.join(OUT, 'locales', f));
fs.rmSync(path.join(OUT, 'resources/default_app.asar'), { force: true });
const app = path.join(OUT, 'resources/app'), ver = JSON.parse(fs.readFileSync(path.join(GAME, 'version.json'))).version, V = ver.split('-')[0]; fs.mkdirSync(path.join(app, 'game'), { recursive: true });
let html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').replace(/<script src="app.js"><\/script>/, '').replace(/<link rel="manifest"[^>]*>/, '').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, ''); if (html.includes('app.js"')) throw Error('app.js is still there');
fs.writeFileSync(path.join(app, 'game/index.html'), html); for (const f of ['icon-192.png', 'icon-512.png']) fs.copyFileSync(path.join(GAME, f), path.join(app, 'game', f)); fs.copyFileSync(path.join(GAME, 'icon-512.png'), path.join(app, 'icon.png'));
for (const f of ['main.js', 'preload.js', 'discord.js', 'smoke.js']) fs.copyFileSync(path.join(HERE, f), path.join(app, f));
const did = process.env.DISCORD_APP || ''; fs.writeFileSync(path.join(app, 'discord.js'), fs.readFileSync(path.join(HERE, 'discord.js'), 'utf8').replace('__DISCORD__', did));
fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: 'overbrew', productName: 'Overbrew', version: V.split('.').length < 3 ? V + '.0' : V, main: 'main.js' }));
// the exe gets the game's name, icon and version
const exe = PE.NtExecutable.from(fs.readFileSync(path.join(OUT, 'electron.exe'))), res = PE.NtExecutableResource.from(exe), ico = RE.Data.IconFile.from(await toIco([16, 24, 32, 48, 64, 128, 256].map(n => path.join(HERE, `icons/${n}.png`))));
const g = RE.Resource.IconGroupEntry.fromEntries(res.entries)[0]; RE.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, ico.icons.map(i => i.data));
const vi = RE.Resource.VersionInfo.fromEntries(res.entries)[0], n = [...V.split('.').map(Number), 0, 0, 0].slice(0, 4); vi.setFileVersion(...n); vi.setProductVersion(...n); vi.setStringValues({ lang: 1033, codepage: 1200 }, { ProductName: 'Overbrew', FileDescription: 'Overbrew', CompanyName: 'Boogie Woogie Games', LegalCopyright: 'Copyright 2026 Boogie Woogie Games', OriginalFilename: 'Overbrew.exe', InternalName: 'Overbrew' }); vi.outputToResourceEntries(res.entries);
res.outputResource(exe); fs.writeFileSync(path.join(OUT, 'Overbrew.exe'), Buffer.from(exe.generate())); fs.rmSync(path.join(OUT, 'electron.exe')); fs.rmSync(path.join(OUT, 'version'), { force: true });
console.log('built', ver, 'electron', EV, OUT);
