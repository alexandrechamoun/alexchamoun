// GET /api/activity
// Counts the commits you pushed in the last 30 days across ALL your repos, public and private,
// using GitHub's GraphQL API with a read-only token stored in Netlify (GITHUB_TOKEN).
// Only per-day totals are returned, so private repo names never reach the browser.

const QUERY = `query($from: DateTime!, $to: DateTime!) {
  viewer {
    contributionsCollection(from: $from, to: $to) {
      commitContributionsByRepository(maxRepositories: 100) {
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
    }
  }
}`;

export default async () => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return json({ error: 'not configured' }, 503);

  const DAYS = 30;
  const to = new Date();
  const from = new Date(to.getTime() - DAYS * 86400000);

  try {
    const r = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-activity' },
      body: JSON.stringify({ query: QUERY, variables: { from: from.toISOString(), to: to.toISOString() } }),
    });
    if (!r.ok) return json({ error: `github ${r.status}` }, 502);
    const body = await r.json();
    const repos = body?.data?.viewer?.contributionsCollection?.commitContributionsByRepository;
    if (!repos) return json({ error: 'bad response' }, 502);

    // days[0] = 29 days ago ... days[29] = today
    const days = new Array(DAYS).fill(0);
    for (const repo of repos) {
      for (const n of repo.contributions.nodes) {
        const age = Math.floor((to.getTime() - new Date(n.occurredAt).getTime()) / 86400000);
        if (age >= 0 && age < DAYS) days[DAYS - 1 - age] += n.commitCount;
      }
    }
    const total = days.reduce((a, b) => a + b, 0);
    return json({ days, total, updated: to.toISOString() }, 200, 'public, max-age=600');
  } catch {
    return json({ error: 'fetch failed' }, 502);
  }
};

const json = (data, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache, 'Netlify-CDN-Cache-Control': cache },
  });

export const config = { path: '/api/activity' };
