import { cn } from '@/lib/utils/cn'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-leather-100 rounded-lg',
        className
      )}
      {...props}
    />
  )
}

export function BookCardSkeleton() {
  return (
    <div className="bg-cream-50 rounded-xl overflow-hidden shadow-card">
      <Skeleton className="w-full aspect-[3/4]" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  )
}

export function BookDetailSkeleton() {
  return (
    <div className="flex flex-col md:flex-row gap-8">
      <Skeleton className="w-full md:w-72 aspect-[3/4] rounded-xl" />
      <div className="flex-1 space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  )
}
