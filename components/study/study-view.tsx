'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { BookOpenCheck, History, Loader2, MessageCircleQuestion, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VoiceInput } from '@/components/voice/voice-input'
import { useLanguage } from '@/components/language-provider'
import { EmptyState, ErrorBox, LoadingRows, ModeBadge, ModuleHeader, Section, formatDate } from '@/components/app/page-header'
import { Field, confirmDelete, selectClass } from '@/components/app/form-bits'
import { QuizPanel } from '@/components/study/quiz-panel'
import { SUBJECTS } from '@/lib/demo-content'
import { createClient } from '@/lib/supabase/client'
import type { QuizResult, StudyEntry } from '@/lib/types'
import { describeError, useRows } from '@/lib/use-rows'

export function StudyView({ initialText }: { initialText: string }) {
  const { lang } = useLanguage()
  const history = useRows<StudyEntry>('study_history')
  const results = useRows<QuizResult>('quiz_results')
  const [subject, setSubject] = useState<string>(SUBJECTS[1])
  const [question, setQuestion] = useState(initialText)
  const [answer, setAnswer] = useState<{ text: string; mode: 'ai' | 'demo' } | null>(null)
  const [asking, setAsking] = useState(false)
  const [askError, setAskError] = useState<string | null>(null)

  async function ask() {
    if (question.trim().length < 3) return setAskError('Please ask a question (at least 3 characters).')
    setAskError(null)
    setAsking(true)
    setAnswer(null)
    try {
      const res = await fetch('/api/study/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, question: question.trim(), lang }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not get an answer')
      setAnswer({ text: json.answer, mode: json.mode })
      const { error } = await createClient().from('study_history').insert({ subject, question: question.trim(), answer: json.answer, mode: json.mode })
      if (error) toast.error(`Answer shown but not saved: ${error.message}`)
      else history.mutate()
    } catch (e) {
      setAskError(describeError(e))
    } finally {
      setAsking(false)
    }
  }

  async function removeEntry(id: string) {
    if (!confirmDelete('question')) return
    const { error } = await createClient().from('study_history').delete().eq('id', id)
    if (error) return toast.error(error.message)
    history.mutate()
  }

  const quizzes = results.data ?? []
  const avg = quizzes.length ? Math.round((quizzes.reduce((s, r) => s + r.score / r.total, 0) / quizzes.length) * 100) : null

  return (
    <>
      <ModuleHeader id="study" />

      <dl className="grid grid-cols-3 gap-3">
        {[
          { label: 'Questions asked', value: history.data?.length ?? '…' },
          { label: 'Quizzes taken', value: results.data ? quizzes.length : '…' },
          { label: 'Average score', value: avg === null ? '–' : `${avg}%` },
        ].map((s) => (
          <div key={s.label} className="flex flex-col gap-1 rounded-2xl border bg-card p-4 shadow-xs">
            <dt className="text-xs font-medium text-muted-foreground">{s.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Ask a question" description="Get a simple explanation with an everyday example.">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              void ask()
            }}
          >
            <Field id="study-subject" label="Subject">
              <select id="study-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={selectClass}>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <VoiceInput id="study-question" label="Your question" required rows={3} value={question} onChange={setQuestion} placeholder="e.g. Why is the sky blue?" />
            {askError && <ErrorBox message={askError} />}
            <Button type="submit" disabled={asking} className="h-11">
              {asking ? <Loader2 className="animate-spin" aria-hidden /> : <MessageCircleQuestion aria-hidden />}
              {asking ? 'Thinking…' : 'Explain'}
            </Button>
          </form>
          {answer && (
            <div className="flex flex-col gap-2 rounded-xl bg-muted/60 p-4" aria-live="polite">
              <ModeBadge mode={answer.mode} />
              <p className="whitespace-pre-line text-sm leading-relaxed">{answer.text}</p>
            </div>
          )}
        </Section>

        <QuizPanel subject={subject} onSubject={setSubject} onSaved={() => results.mutate()} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Previous questions">
          {history.isLoading ? (
            <LoadingRows />
          ) : history.error ? (
            <ErrorBox message={history.error.message} onRetry={() => history.mutate()} />
          ) : !history.data?.length ? (
            <EmptyState icon={History} title="No questions yet" description="Questions you ask are saved here." />
          ) : (
            <ul className="flex flex-col gap-2">
              {history.data.map((h) => (
                <li key={h.id} className="rounded-xl border">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-start gap-2 p-3">
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-sm font-medium">{h.question}</span>
                        <span className="text-xs text-muted-foreground">
                          {h.subject} · {formatDate(h.created_at)} {h.mode === 'demo' && '· demo'}
                        </span>
                      </span>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Delete question"
                        onClick={(e) => {
                          e.preventDefault()
                          void removeEntry(h.id)
                        }}
                      >
                        <Trash2 className="text-destructive" aria-hidden />
                      </Button>
                    </summary>
                    <p className="whitespace-pre-line border-t px-3 py-3 text-sm leading-relaxed text-muted-foreground">{h.answer}</p>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Quiz progress">
          {results.isLoading ? (
            <LoadingRows />
          ) : results.error ? (
            <ErrorBox message={results.error.message} onRetry={() => results.mutate()} />
          ) : !quizzes.length ? (
            <EmptyState icon={BookOpenCheck} title="No quiz results yet" description="Take a quiz to start tracking your progress." />
          ) : (
            <ul className="flex flex-col gap-3">
              {quizzes.slice(0, 10).map((r) => {
                const pct = Math.round((r.score / r.total) * 100)
                return (
                  <li key={r.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        {r.subject}
                        {r.topic && <span className="font-normal text-muted-foreground"> · {r.topic}</span>}
                      </span>
                      <span className="tabular-nums">
                        {r.score}/{r.total}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.subject} quiz score`}>
                      <div className={pct >= 60 ? 'h-full bg-success' : 'h-full bg-warning'} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(r.created_at)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>
      </div>
    </>
  )
}
