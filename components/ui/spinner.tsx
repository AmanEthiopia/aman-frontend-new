import { BedLoader } from '@/components/brand/bed-loader'

function Spinner({ className }: { className?: string }) {
  return <BedLoader className={className} />
}

export { Spinner }
