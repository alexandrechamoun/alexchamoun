// Live activity bar under "On the record". Data comes from our own Netlify function
// (/api/activity), which counts commits across public AND private repos server-side.

type Activity = { days: number[]; total: number };

export async function initGitHub() {
  const box = document.querySelector<HTMLElement>('[data-activity]');
  if (!box) return;
  const status = box.querySelector('[data-gh-status]')!;
  const spark = box.querySelector('[data-gh-spark]')!;
  const count = box.querySelector('[data-gh-count]')!;
  try {
    let data: Activity | null = null;
    try {
      const c = JSON.parse(sessionStorage.getItem('activity') || 'null');
      if (c && Date.now() - c.t < 600000) data = c.d;
    } catch {}
    if (!data) {
      const r = await fetch('/api/activity');
      if (!r.ok) throw new Error(String(r.status));
      data = (await r.json()) as Activity;
      try { sessionStorage.setItem('activity', JSON.stringify({ t: Date.now(), d: data })); } catch {}
    }
    const max = Math.max(1, ...data.days);
    spark.innerHTML = '';
    data.days.forEach((v) => {
      const i = document.createElement('i');
      i.style.height = `${Math.max(4, (v / max) * 100)}%`;
      spark.append(i);
    });
    count.textContent = `${data.total} commit${data.total === 1 ? '' : 's'} pushed to repos, last 30 days`;
    status.textContent = 'live from GitHub';
  } catch {
    count.textContent = 'Recent activity unavailable';
  }
}
