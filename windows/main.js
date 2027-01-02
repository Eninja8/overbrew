// The Windows version: a plain window around the game's own files. Nothing is loaded from the internet except scores and feedback.
const { app, BrowserWindow, protocol, net, shell, ipcMain, session } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), rpc = require('./discord');
const GAME = path.join(__dirname, 'game'), HOST = 'game', TEST = process.argv.includes('--smoke');
if (TEST) app.setPath('userData', fs.mkdtempSync(path.join(require('os').tmpdir(), 'ob-')));
const DATA = app.getPath('userData'), SAVE = path.join(DATA, 'save.json'), CONF = path.join(DATA, 'window.json');
protocol.registerSchemesAsPrivileged([{ scheme: 'overbrew', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
// written next to the old one first, so a power cut can never leave half a save
const writeJson = (f, d) => { try { fs.writeFileSync(f + '.new', JSON.stringify(d)); if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.renameSync(f + '.new', f); return true; } catch { return false; } };
const mine = e => e.senderFrame && e.senderFrame.url.startsWith(`overbrew://${HOST}/`);
ipcMain.on('save:get', e => { e.returnValue = mine(e) ? readJson(SAVE) || readJson(SAVE + '.bak') : null; });
ipcMain.on('save:put', (e, d) => { e.returnValue = mine(e) && d && typeof d === 'object' && JSON.stringify(d).length < 2e7 ? writeJson(SAVE, d) : false; });
ipcMain.on('full', (e, on) => { if (mine(e) && win) win.setFullScreen(on === undefined ? !win.isFullScreen() : !!on); });
ipcMain.on('full?', e => { e.returnValue = !!win && win.isFullScreen(); });
ipcMain.on('quit', e => { if (mine(e)) app.quit(); });
ipcMain.on('act', (e, a) => { if (mine(e) && a) rpc.set(String(a.d || '').slice(0, 100), String(a.s || '').slice(0, 100)); });

const open = u => { try { const x = new URL(u); if (x.protocol === 'https:' && ['eninja8.github.io', 'github.com', 'supabase.com', 'docs.github.com', 'store.steampowered.com', 'discord.com'].includes(x.hostname)) shell.openExternal(u); } catch {} };
app.whenReady().then(() => {
  protocol.handle('overbrew', r => {
    const u = new URL(r.url), f = path.normalize(path.join(GAME, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
    if (u.host !== HOST || !f.startsWith(GAME + path.sep)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(f).toString()).then(x => new Response(x.body, { headers: { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.png') ? 'image/png' : 'text/plain', 'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src overbrew: data: blob:; font-src data:; media-src data: blob:; connect-src https://hmyxmlsbsqekskvldhiw.supabase.co; base-uri 'none'; form-action 'none'" } })).catch(() => new Response('', { status: 404 }));
  });
  session.defaultSession.setPermissionRequestHandler((w, p, ok, d) => ok(p === 'media' ? d.mediaTypes?.length === 1 && d.mediaTypes[0] === 'audio' : ['fullscreen', 'clipboard-sanitized-write'].includes(p)));
  const c = readJson(CONF) || {};
  win = new BrowserWindow({ width: Math.max(960, c.w || 1440), height: Math.max(560, c.h || 860), minWidth: 960, minHeight: 560, fullscreen: c.full ?? !TEST, show: false, backgroundColor: '#160a1c', autoHideMenuBar: true, title: 'Overbrew', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged } });
  win.removeMenu(); win.once('ready-to-show', () => win.show());
  win.on('close', () => { const b = win.getNormalBounds(); if (!TEST) writeJson(CONF, { w: b.width, h: b.height, full: win.isFullScreen() }); });
  win.webContents.setWindowOpenHandler(({ url }) => { open(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith(`overbrew://${HOST}/`)) { e.preventDefault(); open(u); } });
  win.webContents.on('will-attach-webview', e => e.preventDefault());
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || k.key === 'Enter' && k.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (k.control && ['+', '-', '=', '0', 'r', 'R'].includes(k.key) || k.key === 'F5') e.preventDefault(); });
  win.loadURL(`overbrew://${HOST}/`);
  if (TEST) require('./smoke')(win, app);
  else rpc.start();
});
app.on('window-all-closed', () => app.quit());
