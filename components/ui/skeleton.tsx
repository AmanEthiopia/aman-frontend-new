import { cn } from '@/lib/utils'

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('bed-skeleton rounded-md', className)}
      {...props}
    />
  )
}

export { Skeleton }
