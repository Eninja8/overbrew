// The only door between the game and the computer: its own save file, the window, and what Discord shows.
const { contextBridge, ipcRenderer: ipc } = require('electron');
const all = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('overbrew')) o[k] = localStorage.getItem(k); } return o; };
let was = '';
const keep = () => { try { const d = all(), t = JSON.stringify(d); if (t === was || !d.overbrew2o && !d.overbrew2) return; was = t; const at = Date.now(); if (ipc.sendSync('save:put', { at, d })) localStorage.setItem('desk_at', at); } catch {} };
// The file wins when it is newer: that is how a save from another computer arrives through Steam
try { const f = ipc.sendSync('save:get'); if (f && f.d && f.at > +(localStorage.getItem('desk_at') || 0)) { for (const k in f.d) if (k.startsWith('overbrew') && typeof f.d[k] === 'string') localStorage.setItem(k, f.d[k]); localStorage.setItem('desk_at', f.at); } } catch {}
addEventListener('pagehide', keep); setInterval(keep, 5000);
contextBridge.exposeInMainWorld('desk', { quit: () => { keep(); ipc.send('quit'); }, full: on => ipc.send('full', on), isFull: () => ipc.sendSync('full?'), act: a => ipc.send('act', { d: a.d, s: a.s }) });
