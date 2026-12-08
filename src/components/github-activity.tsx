"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const CONTRIBUTION_API = "https://github-contributions-api.jogruber.de/v4";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SKELETON_WEEKS = Array.from({ length: 53 }, () => Array.from({ length: 7 }));

interface ApiContribution {
  date: string;
  count: number;
}

interface ContributionDay {
  date: string;
  contributionCount: number;
}

interface ContributionWeek {
  contributionDays: ContributionDay[];
}

interface ContributionData {
  totalContributions: number;
  weeks: ContributionWeek[];
}

interface TooltipState {
  username: string;
  date: string;
  count: number;
  x: number;
  y: number;
}

function getLevelClass(count: number): string {
  if (count === 0) return "bg-neutral-200 dark:bg-[#161616]";
  if (count <= 2) return "bg-green-300 dark:bg-green-900";
  if (count <= 5) return "bg-green-400 dark:bg-green-700";
  if (count <= 10) return "bg-green-500 dark:bg-green-500";
  return "bg-green-600 dark:bg-green-300";
}

function getTooltipBorderClass(count: number): string {
  if (count === 0) return "border-neutral-200 dark:border-neutral-800";
  if (count <= 2) return "border-neutral-300 dark:border-neutral-700";
  if (count <= 5) return "border-neutral-400 dark:border-neutral-600";
  if (count <= 10) return "border-neutral-500 dark:border-neutral-500";
  return "border-neutral-600 dark:border-neutral-400";
}

function Legend() {
  return (
    <div className="flex items-center gap-2">
      <span>Less</span>
      <div className="flex gap-1">
        <div className="w-3 h-3 rounded-[2px] bg-neutral-200 dark:bg-[#161616]" />
        <div className="w-3 h-3 rounded-[2px] bg-green-300 dark:bg-green-900" />
        <div className="w-3 h-3 rounded-[2px] bg-green-400 dark:bg-green-700" />
        <div className="w-3 h-3 rounded-[2px] bg-green-500 dark:bg-green-500" />
        <div className="w-3 h-3 rounded-[2px] bg-green-600 dark:bg-green-300" />
      </div>
      <span>More</span>
    </div>
  );
}

export default function GitHubActivity({ username }: { username: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{
    username: string;
    data: ContributionData | null;
    error: boolean;
  }>({ username, data: null, error: false });
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const isCurrentUser = state.username === username;
  const data = isCurrentUser ? state.data : null;
  const error = isCurrentUser ? state.error : false;
  const loading = !data && !error;
  const activeTooltip = tooltip?.username === username ? tooltip : null;

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${CONTRIBUTION_API}/${encodeURIComponent(username)}?y=last`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch GitHub contributions");
        return res.json();
      })
      .then((json: { total?: { lastYear?: number }; contributions?: ApiContribution[] }) => {
        const contributions = json.contributions ?? [];
        const weeks: ContributionWeek[] = [];
        let currentWeek: ContributionDay[] = [];

        contributions.forEach((day, idx) => {
          const dayOfWeek = new Date(day.date).getUTCDay();
          if (dayOfWeek === 0 && currentWeek.length > 0) {
            weeks.push({ contributionDays: currentWeek });
            currentWeek = [];
          }
          currentWeek.push({ date: day.date, contributionCount: day.count });
          if (idx === contributions.length - 1 && currentWeek.length > 0) {
            weeks.push({ contributionDays: currentWeek });
          }
        });

        const totalContributions =
          json.total?.lastYear ??
          contributions.reduce((sum, d) => sum + d.count, 0);

        setState({
          username,
          data: { totalContributions, weeks },
          error: false,
        });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ username, data: null, error: true });
      });

    return () => controller.abort();
  }, [username]);

  const { filteredWeeks, monthLabels } = useMemo(() => {
    if (!data) return { filteredWeeks: [], monthLabels: [] as { month: string; weekIndex: number }[] };

    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const filtered = data.weeks
      .map((week) => ({
        ...week,
        contributionDays: week.contributionDays.filter((d) => d.date <= todayIso),
      }))
      .filter((week) => week.contributionDays.length > 0);

    const labels: { month: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    filtered.forEach((week, weekIndex) => {
      if (week.contributionDays.length > 0) {
        const month = new Date(week.contributionDays[0].date).getUTCMonth();
        if (month !== lastMonth) {
          labels.push({ month: MONTHS[month], weekIndex });
          lastMonth = month;
        }
      }
    });

    return { filteredWeeks: filtered, monthLabels: labels };
  }, [data]);

  if (loading || error || !data) {
    return (
      <div className="border border-border rounded-xl p-4 bg-card w-full">
        <div className="flex justify-between text-xs text-muted-foreground mb-2 px-1">
          {MONTHS.map((month) => (
            <span key={month}>{month}</span>
          ))}
        </div>
        <div className="w-full overflow-hidden">
          <div className="flex gap-1 w-full">
            {SKELETON_WEEKS.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1 flex-1">
                {week.map((_, di) => (
                  <div
                    key={di}
                    className={`aspect-square w-full rounded-[2px] bg-neutral-200 dark:bg-[#161616] ${loading ? "animate-pulse" : ""}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
          <span>
            {loading ? "Loading contributions…" : "Unable to load contributions"}
          </span>
          <Legend />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="border border-border rounded-xl p-4 bg-card relative w-full"
    >
      {activeTooltip && (
        <div
          className={`absolute z-50 px-3 py-1.5 text-xs bg-popover text-popover-foreground border ${getTooltipBorderClass(activeTooltip.count)} rounded-md shadow-lg pointer-events-none whitespace-nowrap`}
          style={{
            left: activeTooltip.x,
            top: activeTooltip.y - 38,
            transform: "translateX(-50%)",
          }}
        >
          <span className="font-medium">{activeTooltip.date}</span>: {activeTooltip.count}{" "}
          contribution{activeTooltip.count !== 1 ? "s" : ""}
        </div>
      )}

      <div className="relative text-xs text-muted-foreground mb-2 h-4 w-full">
        {monthLabels.map((item) => (
          <span
            key={`${item.month}-${item.weekIndex}`}
            className="absolute"
            style={{ left: `${(item.weekIndex / filteredWeeks.length) * 100}%` }}
          >
            {item.month}
          </span>
        ))}
      </div>

      <div className="w-full">
        <div className="flex gap-1 w-full">
          {filteredWeeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1 flex-1">
              {week.contributionDays.map((day) => (
                <div
                  key={day.date}
                  className={`aspect-square w-full rounded-[2px] cursor-pointer ${getLevelClass(day.contributionCount)}`}
                  onMouseEnter={(e) => {
                    if (!containerRef.current) return;
                    const containerRect = containerRef.current.getBoundingClientRect();
                    const cellRect = e.currentTarget.getBoundingClientRect();
                    setTooltip({
                      username,
                      date: day.date,
                      count: day.contributionCount,
                      x: cellRect.left - containerRect.left + cellRect.width / 2,
                      y: cellRect.top - containerRect.top,
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 mt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{data.totalContributions.toLocaleString()} contributions in the last year</span>
          <span>&middot;</span>
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline text-foreground/80"
          >
            @{username}
          </a>
        </div>
        <Legend />
      </div>
    </div>
  );
}
