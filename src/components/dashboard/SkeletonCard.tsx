export function SkeletonCard() {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border border-cyber-border bg-cyber-card p-4">
      <div className="h-3 w-16 rounded-full bg-cyber-elevated" />
      <div className="h-6 w-20 rounded-lg bg-cyber-elevated" />
      <div className="h-28 rounded-xl bg-cyber-elevated/80" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border border-cyber-border bg-cyber-card p-4">
      <div className="h-3 w-14 rounded-full bg-cyber-elevated" />
      <div className="h-40 rounded-xl bg-cyber-elevated/80" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-5 w-28 animate-pulse rounded-full bg-cyber-elevated" />
          <div className="h-3 w-44 animate-pulse rounded-full bg-cyber-elevated" />
        </div>
        <div className="h-9 w-28 animate-pulse rounded-2xl bg-cyber-elevated" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonChart key={i} />)}
      </div>
    </div>
  );
}
