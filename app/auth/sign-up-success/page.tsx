import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { buttonVariants } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <AuthShell title="Check your email" subtitle="One last step before you can start.">
      <div className="flex flex-col items-start gap-4 rounded-xl border bg-card p-5">
        <span className="flex size-10 items-center justify-center rounded-full bg-success/15 text-success">
          <MailCheck className="size-5" aria-hidden />
        </span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We sent a confirmation link to your email. Open it to activate your account, then log in.
        </p>
        <Link href="/auth/login" className={buttonVariants({ variant: 'outline' })}>
          Go to login
        </Link>
      </div>
    </AuthShell>
  )
}
