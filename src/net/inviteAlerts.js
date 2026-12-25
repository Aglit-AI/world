// Opt in for this page only. Never send player, account or room data to the OS.
const ios = window.webkit?.messageHandlers?.partyAlerts;
const browser = window.isSecureContext && window.Notification?.requestPermission;
let android, pending, enabled = false, busy = false, blocked = false;
let current, last = -Infinity, highest = 0;

// Android delivers a private port to the configured top-level origin after load.
if (window.AgliticaAndroid && window === top) window.addEventListener('message', e => {
  if (e.source !== null || e.data !== 'partyAlerts' || !e.ports[0]) return;
  android = e.ports[0];
  android.onmessage = event => pending?.(event.data === 'on');
});

function permit() {
  if (ios) return ios.postMessage('enable');
  if (android) return new Promise(resolve => {
    const timeout = setTimeout(() => pending?.(false), 60000);
    pending = ok => { clearTimeout(timeout); pending = null; resolve(ok); };
    android.postMessage('enable');
  });
  return Notification.requestPermission().then(p => p === 'granted');
}

function send(action) {
  if (ios) ios.postMessage(action).catch(() => {});
  else if (android) android.postMessage(action);
}

export function alertControl(button) {
  if (window !== top || !(ios || android || browser)) return null;
  const b = button('', 'quiet', async e => {
    if (!e.isTrusted || busy) return;
    busy = true;
    draw();
    try {
      if (enabled) {
        enabled = false;
        clearAlert();
        send('disable');
      } else {
        enabled = await permit() === true;
        blocked = !enabled;
      }
    } catch { enabled = false; blocked = true; }
    busy = false;
    draw();
  }, 'Device notifications for incoming party invites until you reload or close the game');
  function draw() {
    b.disabled = busy;
    b.setAttribute('aria-pressed', String(enabled));
    b.textContent = busy ? 'Checking permission…' : enabled ? 'Turn off party alerts' :
      blocked ? 'Party alerts unavailable · Retry' : 'Enable party alerts this session';
  }
  draw();
  return b;
}

export function clearAlert() {
  if (!current) return;
  try {
    if (current === true) send('clear');
    else current.close();
  } catch { /* The shell may have disconnected. */ }
  current = null;
}

export function resetAlerts() { highest = 0; }

export function incomingInvite(id) {
  // Offer numbers increase within each room. Rate-limit even across reconnects.
  if (!Number.isSafeInteger(id) || id <= highest) return;
  highest = id;
  if (!enabled || performance.now() - last < 20000) return;
  last = performance.now();
  try {
    if (ios || android) {
      send('invite');
      current = true;
    } else {
      current = new Notification('Party invitation', {
        body: 'Return to the game to respond.', tag: 'party-invite', silent: true
      });
      current.onclick = () => window.focus();
    }
  } catch { enabled = false; blocked = true; }
}
