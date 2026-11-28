import Link from 'next/link'
import { AudioLines } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Brand({ className, inverted = false, href = '/' }: { className?: string; inverted?: boolean; href?: string }) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2 font-semibold tracking-tight', className)}>
      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-lg',
          inverted ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'bg-primary text-primary-foreground',
        )}
      >
        <AudioLines className="size-4.5" aria-hidden />
      </span>
      <span className={cn('text-lg', inverted ? 'text-white' : 'text-foreground')}>
        Voice<span className={inverted ? 'text-sidebar-primary' : 'text-accent'}>Saathi</span>
      </span>
    </Link>
  )
}
