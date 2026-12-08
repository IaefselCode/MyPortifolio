const WORK_ROWS = [0, 1, 2];
const SKILL_PILLS = ["w-16", "w-20", "w-24", "w-14", "w-20", "w-16", "w-24", "w-18"];
const PROJECT_CARDS = [0, 1];
const DOCK_ITEMS = [0, 1, 2, 3, 4];
const CONTRIBUTION_WEEKS = Array.from({ length: 53 }, () => Array.from({ length: 7 }));

export default function PortfolioLoading() {
  return (
    <>
      {/* Top progress bar */}
      <div
        aria-hidden
        className="fixed top-0 left-0 right-0 h-[2px] z-50 overflow-hidden bg-border/30 pointer-events-none"
      >
        <div className="h-full w-1/4 bg-linear-to-r from-transparent via-primary to-transparent animate-[loading-slide_1.2s_ease-in-out_infinite]" />
      </div>

      {/* Floating status pill matching TopNav */}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl border border-border/40 bg-background/70 backdrop-blur-2xl shadow-[0_0_30px_5px] shadow-primary/5">
          <span className="relative flex size-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
          </span>
          <span className="text-xs font-medium text-muted-foreground tracking-tight">
            Loading portfolio…
          </span>
        </div>
      </div>

      <main
        aria-busy="true"
        aria-label="Loading portfolio"
        className="min-h-dvh flex flex-col gap-14 relative"
      >
        {/* Hero skeleton */}
        <section>
          <div className="mx-auto w-full max-w-2xl">
            <div className="gap-4 gap-y-6 flex flex-col md:flex-row justify-between items-start md:items-center">
              <div className="gap-3 flex flex-col order-2 md:order-1 w-full">
                <div className="h-9 sm:h-10 lg:h-12 w-48 sm:w-64 rounded-lg bg-muted/70 animate-pulse" />
                <div className="space-y-2 max-w-[520px]">
                  <div
                    className="h-5 w-full rounded-md bg-muted/60 animate-pulse"
                    style={{ animationDelay: "75ms" }}
                  />
                  <div
                    className="h-5 w-3/4 rounded-md bg-muted/60 animate-pulse"
                    style={{ animationDelay: "150ms" }}
                  />
                </div>
                <div
                  className="flex flex-wrap items-center gap-3 pt-1 animate-pulse"
                  style={{ animationDelay: "200ms" }}
                >
                  <div className="h-4 w-28 rounded bg-muted/50" />
                  <div className="h-4 w-36 rounded bg-muted/50" />
                  <div className="h-4 w-24 rounded bg-muted/50" />
                </div>
                <div
                  className="h-9 w-36 rounded-lg bg-muted/70 animate-pulse mt-1"
                  style={{ animationDelay: "250ms" }}
                />
              </div>
              <div className="order-1 md:order-2 shrink-0 self-center md:self-auto">
                <div className="size-24 md:size-32 rounded-full border bg-muted/70 shadow-lg ring-4 ring-muted animate-pulse" />
              </div>
            </div>
          </div>
        </section>

        {/* About skeleton */}
        <section>
          <div className="flex flex-col gap-y-4">
            <div className="h-6 w-20 rounded-md bg-muted/70 animate-pulse" />
            <div className="space-y-2.5">
              <div
                className="h-4 w-full rounded bg-muted/50 animate-pulse"
                style={{ animationDelay: "100ms" }}
              />
              <div
                className="h-4 w-[92%] rounded bg-muted/50 animate-pulse"
                style={{ animationDelay: "175ms" }}
              />
              <div
                className="h-4 w-2/3 rounded bg-muted/50 animate-pulse"
                style={{ animationDelay: "250ms" }}
              />
            </div>
          </div>
        </section>

        {/* GitHub Activity skeleton */}
        <section>
          <div className="flex flex-col gap-y-4">
            <div className="h-6 w-36 rounded-md bg-muted/70 animate-pulse" />
            <div className="w-full overflow-hidden">
              <div className="flex gap-[2px] sm:gap-1 w-full">
                {CONTRIBUTION_WEEKS.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-[2px] sm:gap-1 flex-1">
                    {week.map((_, di) => (
                      <div
                        key={di}
                        className="aspect-square w-full rounded-[1px] sm:rounded-[2px] bg-neutral-200 dark:bg-[#161616] animate-pulse"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Work Experience skeleton */}
        <section>
          <div className="flex flex-col gap-y-6">
            <div className="h-6 w-40 rounded-md bg-muted/70 animate-pulse" />
            <div className="flex flex-col gap-6">
              {WORK_ROWS.map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 animate-pulse"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="size-8 md:size-10 rounded-full bg-muted/70 border shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 w-36 sm:w-44 rounded bg-muted/70" />
                      <div className="h-3.5 w-28 sm:w-32 rounded bg-muted/50" />
                    </div>
                  </div>
                  <div className="h-3.5 w-20 sm:w-24 rounded bg-muted/50 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Skills skeleton */}
        <section>
          <div className="flex flex-col gap-y-4">
            <div className="h-6 w-16 rounded-md bg-muted/70 animate-pulse" />
            <div className="flex flex-wrap gap-2">
              {SKILL_PILLS.map((width, idx) => (
                <div
                  key={idx}
                  className={`h-7 ${width} rounded-lg bg-muted/60 animate-pulse`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Projects skeleton */}
        <section>
          <div className="flex flex-col gap-y-6">
            <div className="flex flex-col items-center gap-3">
              <div className="h-7 w-28 rounded-xl bg-muted/70 animate-pulse" />
              <div className="h-8 w-64 rounded-lg bg-muted/70 animate-pulse" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PROJECT_CARDS.map((idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border overflow-hidden bg-card/50 animate-pulse"
                  style={{ animationDelay: `${idx * 120}ms` }}
                >
                  <div className="h-40 w-full bg-muted/60" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-4 w-32 rounded bg-muted/70" />
                    <div className="h-3 w-24 rounded bg-muted/50" />
                    <div className="space-y-1.5 pt-1">
                      <div className="h-3.5 w-full rounded bg-muted/50" />
                      <div className="h-3.5 w-4/5 rounded bg-muted/50" />
                    </div>
                    <div className="flex gap-1.5 pt-2">
                      <div className="h-5 w-14 rounded bg-muted/60" />
                      <div className="h-5 w-16 rounded bg-muted/60" />
                      <div className="h-5 w-12 rounded bg-muted/60" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom dock skeleton matching Navbar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30">
        <div className="h-14 p-2 w-fit mx-auto flex items-center gap-2 rounded-full border bg-card/90 backdrop-blur-3xl shadow-[0_0_10px_3px] shadow-primary/5">
          {DOCK_ITEMS.map((idx) => (
            <div
              key={idx}
              className="size-10 rounded-full bg-muted/70 animate-pulse"
              style={{ animationDelay: `${idx * 70}ms` }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
