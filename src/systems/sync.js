// Optional backup to the backend. The game keeps working from localStorage if this fails.
const API = import.meta.env?.VITE_API_URL?.replace(/\/+$/, '');
const ID_KEY = 'suku-suku-hero-id';
const DELAY = 2000;
let timer;

function playerId() {
  let id = localStorage.getItem(ID_KEY);
  if (!id) localStorage.setItem(ID_KEY, (id = crypto.randomUUID()));
  return id;
}

export function syncProgress(payload) {
  if (!API) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    try {
      await fetch(`${API}/api/progress/${playerId()}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify(payload()),
        keepalive: true,
      });
    } catch {
      // Offline or backend stopped: the next save tries again.
    }
  }, DELAY);
}
