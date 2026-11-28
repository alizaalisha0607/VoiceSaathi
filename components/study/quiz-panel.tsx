'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Loader2, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanguage } from '@/components/language-provider'
import { ErrorBox, ModeBadge, Section } from '@/components/app/page-header'
import { Field, selectClass } from '@/components/app/form-bits'
import { SUBJECTS, type QuizQuestion } from '@/lib/demo-content'
import { createClient } from '@/lib/supabase/client'
import { describeError } from '@/lib/use-rows'
import { cn } from '@/lib/utils'

export function QuizPanel({ subject, onSubject, onSaved }: { subject: string; onSubject: (s: string) => void; onSaved: () => void }) {
  const { lang } = useLanguage()
  const [topic, setTopic] = useState('')
  const [quiz, setQuiz] = useState<{ questions: QuizQuestion[]; mode: 'ai' | 'demo' } | null>(null)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generate() {
    setLoading(true)
    setError(null)
    setQuiz(null)
    setAnswers({})
    setSubmitted(false)
    try {
      const res = await fetch('/api/study/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, topic: topic.trim(), lang }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not create a quiz')
      setQuiz({ questions: json.questions, mode: json.mode })
    } catch (e) {
      setError(describeError(e))
    } finally {
      setLoading(false)
    }
  }

  async function submit() {
    if (!quiz) return
    if (Object.keys(answers).length < quiz.questions.length) return setError('Please answer every question before submitting.')
    setError(null)
    const score = quiz.questions.reduce((s, q, i) => s + (answers[i] === q.answerIndex ? 1 : 0), 0)
    setSubmitted(true)
    const { error } = await createClient()
      .from('quiz_results')
      .insert({ subject, topic: topic.trim() || 'General', score, total: quiz.questions.length })
    if (error) return toast.error(`Score not saved: ${error.message}`)
    toast.success(`You scored ${score}/${quiz.questions.length}. Result saved.`)
    onSaved()
  }

  const score = quiz && submitted ? quiz.questions.reduce((s, q, i) => s + (answers[i] === q.answerIndex ? 1 : 0), 0) : 0

  return (
    <Section title="Practice quiz" description="Five quick multiple-choice questions.">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="quiz-subject" label="Subject">
          <select id="quiz-subject" value={subject} onChange={(e) => onSubject(e.target.value)} className={selectClass}>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field id="quiz-topic" label="Topic (optional)">
          <Input id="quiz-topic" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} placeholder="e.g. Fractions" className="h-10" />
        </Field>
      </div>
      <Button onClick={generate} disabled={loading} variant={quiz ? 'outline' : 'default'} className="h-11">
        {loading ? <Loader2 className="animate-spin" aria-hidden /> : quiz ? <RotateCcw aria-hidden /> : <Sparkles aria-hidden />}
        {quiz ? 'New quiz' : 'Start quiz'}
      </Button>
      {error && <ErrorBox message={error} />}

      {quiz && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <ModeBadge mode={quiz.mode} />
            {submitted && (
              <span className="text-sm font-semibold" aria-live="polite">
                Score: {score}/{quiz.questions.length}
              </span>
            )}
          </div>
          <ol className="flex flex-col gap-4">
            {quiz.questions.map((q, qi) => (
              <li key={qi} className="flex flex-col gap-2">
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium">
                    {qi + 1}. {q.question}
                  </legend>
                  {q.options.map((opt, oi) => {
                    const chosen = answers[qi] === oi
                    const correct = submitted && oi === q.answerIndex
                    const wrong = submitted && chosen && oi !== q.answerIndex
                    return (
                      <label
                        key={oi}
                        className={cn(
                          'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                          chosen && !submitted && 'border-primary bg-primary/5',
                          correct && 'border-success bg-success/10',
                          wrong && 'border-destructive bg-destructive/10',
                          submitted && 'cursor-default',
                        )}
                      >
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          className="accent-primary"
                          checked={chosen}
                          disabled={submitted}
                          onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                        />
                        <span className="flex-1">{opt}</span>
                        {correct && <CheckCircle2 className="size-4 text-success" aria-label="Correct answer" />}
                        {wrong && <XCircle className="size-4 text-destructive" aria-label="Your answer, incorrect" />}
                      </label>
                    )
                  })}
                </fieldset>
                {submitted && <p className="text-xs leading-relaxed text-muted-foreground">{q.explanation}</p>}
              </li>
            ))}
          </ol>
          {!submitted && (
            <Button onClick={submit} className="h-11">
              Submit answers
            </Button>
          )}
        </div>
      )}
    </Section>
  )
}
