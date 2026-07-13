function Shimmer({ className }) {
  return (
    <div
      className={`rounded-2xl bg-gradient-to-r from-surface-container via-surface-container-high to-surface-container bg-[length:200%_100%] animate-shimmer ${className}`}
    />
  );
}

export function ExploreHighlightsSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden pb-2">
      {[1, 2, 3, 4, 5].map((k) => (
        <Shimmer key={k} className="shrink-0 w-36 sm:w-44 aspect-[3/4]" />
      ))}
    </div>
  );
}

export function ExploreGridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:auto-rows-[minmax(130px,1fr)] md:grid-flow-dense">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <Shimmer
          key={k}
          className={`min-h-[160px] ${k === 1 ? 'md:col-span-2 md:row-span-2 min-h-[220px] md:min-h-0' : ''}`}
        />
      ))}
    </div>
  );
}

export function HomeFeedSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      {[1, 2].map((k) => (
        <div
          key={k}
          className="rounded-[2rem] overflow-hidden flex flex-col md:flex-row border border-outline-variant/10 bg-surface-container-lowest shadow-sm"
        >
          <Shimmer className="h-[280px] md:h-[320px] w-full md:w-[48%] shrink-0" />
          <div className="p-6 md:w-[52%] flex flex-col gap-4 flex-1">
            <Shimmer className="h-12 w-40 rounded-xl" />
            <Shimmer className="h-24 w-full rounded-xl" />
            <Shimmer className="h-10 w-3/4 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
