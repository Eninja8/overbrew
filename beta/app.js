// Only in the installable app: offline copy, updates and the Install button.
(() => {
  const V = document.querySelector('meta[name=app-version]').content;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const chip = (id, text, go) => {
    let b = document.getElementById(id);
    if (!b) { b = document.createElement('button'); b.id = id; b.className = 'btn appchip'; document.getElementById('app').append(b); }
    b.textContent = text; b.onclick = e => { e.stopPropagation(); go(b); };
    return b;
  };
  let ask = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); ask = e;
    chip('install', document.body.classList.contains('dk') ? 'Install on this computer' : 'Install app', async b => { b.remove(); ask.prompt(); ask = null; });
  });
  addEventListener('appinstalled', () => document.getElementById('install')?.remove());
  // look for a newer version when the game is opened again
  const check = async () => {
    try {
      const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' });
      if (r.ok && (await r.json()).version !== V) chip('update', 'New version ready. Tap to update', () => location.reload());
    } catch {}
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  setInterval(check, 30 * 60 * 1000);
})();
