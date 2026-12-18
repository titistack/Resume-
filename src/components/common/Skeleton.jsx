import { cn } from '../../lib/cn';

export default function Skeleton({ className, width, height }) {
  return <div className={cn('animate-pulse rounded-lg bg-elevated', className)} style={{ width, height }} />;
}

export function SkeletonCard({ className }) {
  return (
    <div className={cn('card p-5', className)}>
      <Skeleton width="40%" height={12} />
      <Skeleton className="mt-4" width="60%" height={26} />
      <Skeleton className="mt-4" width="80%" height={10} />
    </div>
  );
}
