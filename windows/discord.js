// Shows what you are playing on Discord, by talking to the Discord app on the same computer. No sign-in, and nothing happens if Discord isn't running.
const net = require('net'), APP = '__DISCORD__', t0 = Math.floor(Date.now() / 1000);
let s = null, up = false, now = null, n = 0, on = false;
const send = (op, d) => { const b = Buffer.from(JSON.stringify(d)), h = Buffer.alloc(8); h.writeInt32LE(op, 0); h.writeInt32LE(b.length, 4); try { s.write(Buffer.concat([h, b])); } catch {} };
const show = () => { if (up && now) send(1, { cmd: 'SET_ACTIVITY', nonce: String(++n), args: { pid: process.pid, activity: { details: now.d || undefined, state: now.s || undefined, timestamps: { start: t0 }, assets: { large_image: 'https://eninja8.github.io/overbrew/icon-512.png', large_text: 'Overbrew' } } } }); };
const link = i => { if (i > 9) return; const p = process.platform === 'win32' ? `\\\\?\\pipe\\discord-ipc-${i}` : `${process.env.XDG_RUNTIME_DIR || '/tmp'}/discord-ipc-${i}`, c = net.createConnection(p); let ok = false;
  c.on('connect', () => { ok = true; s = c; send(0, { v: 1, client_id: APP }); });
  c.on('data', b => { if (b.readInt32LE(0) === 3) { send(4, {}); return; } if (!up && b.includes('READY')) { up = true; show(); } });
  c.on('error', () => { if (!ok) link(i + 1); }); c.on('close', () => { if (ok) { s = null; up = false; } }); };
module.exports = { start() { if (on) return; on = true; link(0); setInterval(() => { if (!s) link(0); }, 30000).unref(); }, set(d, st) { if (now && now.d === d && now.s === st) return; now = { d, s: st }; show(); } };
