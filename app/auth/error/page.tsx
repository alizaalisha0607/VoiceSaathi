import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { buttonVariants } from '@/components/ui/button'

export default function AuthErrorPage() {
  return (
    <AuthShell title="Something went wrong" subtitle="We could not complete that sign-in link.">
      <p className="text-sm text-muted-foreground">The link may have expired or already been used. Please log in or request a new link.</p>
      <Link href="/auth/login" className={buttonVariants()}>
        Back to login
      </Link>
    </AuthShell>
  )
}
