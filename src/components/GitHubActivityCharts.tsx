import React, { useEffect, useState } from 'react';
import { GitCommitHorizontal, Star } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface WeekBucket {
  label: string;
  commits: number;
}

interface RepoStar {
  name: string;
  stars: number;
  url: string;
}

interface GitHubRepoResponse {
  name: string;
  stargazers_count: number;
  html_url: string;
  fork: boolean;
}

interface GitHubEventResponse {
  type: string;
  created_at: string;
  payload?: {
    size?: number;
    commits?: Array<unknown>;
  };
}

const FALLBACK_WEEKS: WeekBucket[] = [
  { label: 'W1', commits: 6 },
  { label: 'W2', commits: 11 },
  { label: 'W3', commits: 8 },
  { label: 'W4', commits: 15 },
  { label: 'W5', commits: 9 },
  { label: 'W6', commits: 18 },
  { label: 'W7', commits: 12 },
  { label: 'W8', commits: 21 },
  { label: 'W9', commits: 14 },
  { label: 'W10', commits: 19 },
  { label: 'W11', commits: 16 },
  { label: 'W12', commits: 24 },
];

const FALLBACK_STARS: RepoStar[] = [
  { name: 'autoflow-engine', stars: 14, url: PROFILE.github },
  { name: 'upper-store', stars: 11, url: PROFILE.github },
  { name: 'backend-ledger', stars: 8, url: PROFILE.github },
  { name: 'osint-mapper', stars: 6, url: PROFILE.github },
  { name: 'personal-os-bridge', stars: 5, url: PROFILE.github },
  { name: 'upper-player', stars: 4, url: PROFILE.github },
];

function buildWeeklyBuckets(events: GitHubEventResponse[]): WeekBucket[] {
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const counts = new Array<number>(12).fill(0);

  for (const ev of events) {
    if (ev.type !== 'PushEvent') continue;
    const age = now - new Date(ev.created_at).getTime();
    if (age < 0) continue;
    const weeksAgo = Math.floor(age / weekMs);
    if (weeksAgo >= 0 && weeksAgo < 12) {
      const idx = 11 - weeksAgo;
      const commitCount = ev.payload?.size ?? ev.payload?.commits?.length ?? 1;
      counts[idx] += Math.max(1, commitCount);
    }
  }

  return counts.map((commits, i) => ({
    label: `W${i + 1}`,
    commits,
  }));
}

export const GitHubActivityCharts: React.FC = () => {
  const [weeks, setWeeks] = useState<WeekBucket[]>(FALLBACK_WEEKS);
  const [repoStars, setRepoStars] = useState<RepoStar[]>(FALLBACK_STARS);
  const [isLiveCommits, setIsLiveCommits] = useState(false);
  const [isLiveStars, setIsLiveStars] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTelemetry() {
      try {
        const [reposRes, eventsRes] = await Promise.all([
          fetch(
            `https://api.github.com/users/${PROFILE.handle}/repos?per_page=100&sort=updated`,
            { signal: controller.signal }
          ),
          fetch(
            `https://api.github.com/users/${PROFILE.handle}/events/public?per_page=100`,
            { signal: controller.signal }
          ),
        ]);

        if (reposRes.ok) {
          const repos = (await reposRes.json()) as GitHubRepoResponse[];
          const top = repos
            .filter((r) => !r.fork)
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 6)
            .map((r) => ({
              name: r.name,
              stars: r.stargazers_count,
              url: r.html_url,
            }));

          if (top.length > 0 && top.some((r) => r.stars > 0)) {
            setRepoStars(top);
            setIsLiveStars(true);
          }
        }

        if (eventsRes.ok) {
          const events = (await eventsRes.json()) as GitHubEventResponse[];
          const buckets = buildWeeklyBuckets(events);
          if (buckets.some((b) => b.commits > 0)) {
            setWeeks(buckets);
            setIsLiveCommits(true);
          }
        }
      } catch {
        // Keep snapshot bars when offline or rate-limited
      }
    }

    loadTelemetry();
    return () => controller.abort();
  }, []);

  const totalCommits = weeks.reduce((sum, w) => sum + w.commits, 0);
  const maxCommits = Math.max(...weeks.map((w) => w.commits), 1);

  const totalStars = repoStars.reduce((sum, r) => sum + r.stars, 0);
  const maxStars = Math.max(...repoStars.map((r) => r.stars), 1);

  return (
    <section className="gh-charts-grid" aria-label="GitHub commits and stars bar charts">
      {/* Commits Per Week (Vertical Bar Chart) */}
      <article className="liquid-card gh-chart-card">
        <div className="gh-chart-head">
          <div>
            <span className="gh-chart-eyebrow">
              <GitCommitHorizontal size={13} /> Commits / Week
            </span>
            <h3>Last 12 Weeks</h3>
          </div>
          <div className="gh-chart-meta">
            <span className="gh-chart-total">{totalCommits} total</span>
            <span className={`gh-source-chip ${isLiveCommits ? 'live' : ''}`}>
              {isLiveCommits ? 'Live GitHub' : 'Snapshot'}
            </span>
          </div>
        </div>

        <div className="gh-bars-stage" role="img" aria-label={`Weekly commits chart totaling ${totalCommits} commits`}>
          <div className="gh-gridlines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="gh-bars-row">
            {weeks.map((week, idx) => {
              const pct = Math.max(6, Math.round((week.commits / maxCommits) * 100));
              return (
                <div key={week.label} className="gh-bar-col">
                  <div className="gh-bar-track">
                    <div
                      className="gh-bar-fill"
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${idx * 35}ms`,
                      }}
                    >
                      <span className="gh-bar-tooltip">
                        {week.label}: {week.commits}
                      </span>
                    </div>
                  </div>
                  <span className="gh-bar-label">{week.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </article>

      {/* GitHub Stars by Repository (Horizontal Bar Chart) */}
      <article className="liquid-card gh-chart-card">
        <div className="gh-chart-head">
          <div>
            <span className="gh-chart-eyebrow">
              <Star size={13} /> GitHub Stars
            </span>
            <h3>Top Repositories</h3>
          </div>
          <div className="gh-chart-meta">
            <span className="gh-chart-total">{totalStars} ★</span>
            <span className={`gh-source-chip ${isLiveStars ? 'live' : ''}`}>
              {isLiveStars ? 'Live GitHub' : 'Snapshot'}
            </span>
          </div>
        </div>

        <div className="gh-stars-list">
          {repoStars.map((repo, idx) => {
            const pct = Math.max(8, Math.round((repo.stars / maxStars) * 100));
            return (
              <a
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="gh-star-row"
              >
                <div className="gh-star-top">
                  <span className="gh-star-name">{repo.name}</span>
                  <span className="gh-star-count">{repo.stars}</span>
                </div>
                <div className="gh-star-track">
                  <div
                    className="gh-star-fill"
                    style={{
                      width: `${pct}%`,
                      animationDelay: `${idx * 55}ms`,
                    }}
                  />
                </div>
              </a>
            );
          })}
        </div>
      </article>
    </section>
  );
};
