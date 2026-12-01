// Live GitHub activity, fetched in the visitor's browser from the public API (no token).
// Cached for 10 minutes so reloads stay well under the 60 requests/hour limit.

type Repo = { name: string; description: string | null; pushed_at: string; html_url: string; fork: boolean };
type Ev = { type: string; created_at: string; payload?: { size?: number } };

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units: [number, string][] = [[31536000, 'yr'], [2592000, 'mo'], [604800, 'wk'], [86400, 'day'], [3600, 'hr'], [60, 'min']];
  for (const [n, u] of units) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 && u !== 'min' && u !== 'hr' ? 's' : ''} ago`; }
  return 'just now';
};

async function get<T>(url: string, key: string): Promise<T> {
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (c && Date.now() - c.t < 600000) return c.d;
  } catch {}
  const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(String(r.status));
  const d = await r.json();
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}

export async function initGitHub() {
  const box = document.querySelector<HTMLElement>('[data-gh]');
  if (!box) return;
  const user = box.dataset.gh!;
  const list = box.querySelector('[data-gh-list]')!;
  const status = box.querySelector('[data-gh-status]')!;
  const spark = box.querySelector('[data-gh-spark]')!;
  const count = box.querySelector('[data-gh-count]')!;
  try {
    const [repos, events] = await Promise.all([
      get<Repo[]>(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=10`, 'gh-repos'),
      get<Ev[]>(`https://api.github.com/users/${user}/events/public?per_page=100`, 'gh-events').catch(() => [] as Ev[]),
    ]);
    const top = repos.filter((r) => !r.fork).slice(0, 3);
    list.innerHTML = '';
    top.forEach((r) => {
      const li = document.createElement('li');
      const a = document.createElement('a'); a.className = 'repo'; a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = `${r.name} ↗`;
      const d = document.createElement('span'); d.className = 'desc'; d.textContent = r.description || '';
      const t = document.createElement('span'); t.className = 'ago mono'; t.textContent = ago(r.pushed_at);
      li.append(a, d, t); list.append(li);
    });
    const days = new Array(30).fill(0);
    let pushes = 0;
    events.filter((e) => e.type === 'PushEvent').forEach((e) => {
      const age = Math.floor((Date.now() - new Date(e.created_at).getTime()) / 86400000);
      if (age < 30) { days[29 - age] += 1; pushes += 1; }
    });
    const max = Math.max(1, ...days);
    spark.innerHTML = days.map((v) => `<i style="height:${Math.max(4, (v / max) * 100)}%"></i>`).join('');
    count.textContent = `${pushes} push${pushes === 1 ? '' : 'es'} to public repos, last 30 days`;
    status.textContent = 'live from GitHub · just now';
  } catch {
    status.textContent = 'GitHub is resting';
    list.innerHTML = '';
    const li = document.createElement('li');
    li.innerHTML = `<a class="repo" href="https://github.com/${user}" target="_blank" rel="noopener">github.com/${user} ↗</a><span class="desc">Live activity could not load right now.</span><span class="ago mono"></span>`;
    list.append(li);
    count.textContent = 'Activity unavailable';
  }
}
