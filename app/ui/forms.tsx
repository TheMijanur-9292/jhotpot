'use client'
import { useActionState, useState, type ReactNode } from 'react'
import type { State } from '../../lib/state.ts'
import { useI18n } from './language.tsx'

export type FormAction = (state: State, form: FormData) => Promise<State>
export type Field = {
  name: string; label: string; value?: string; type?: string; autoComplete?: string; required?: boolean
  numeric?: boolean; rows?: number; minLength?: number; max?: string; hint?: string; options?: Record<string, string>
}

export function Message({ state }: { state: State }) {
  return <>
    {state.error && <p className="error" role="alert">{state.error}</p>}
    {state.saved && <p className="saved" role="status">{state.saved}</p>}
    {state.link && <CopyLink link={state.link} />}
  </>
}

function CopyLink({ link }: { link: string }) {
  const { t } = useI18n()
  return <div className="link"><input readOnly value={link} aria-label={t('লিঙ্ক', 'Link', 'लिंक')} onFocus={e => e.target.select()} /><CopyButton text={link} label={t('লিঙ্ক কপি', 'Copy link', 'लिंक कॉपी करें')} /></div>
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = useI18n(), [done, setDone] = useState<'yes' | 'no' | null>(null)
  return <button type="button" className="button" onClick={() => navigator.clipboard.writeText(text).then(() => setDone('yes'), () => setDone('no'))}>
    {done === 'yes' ? t('কপি হয়েছে', 'Copied', 'कॉपी हो गया') : done === 'no' ? t('কপি হল না', 'Could not copy', 'कॉपी नहीं हो सका') : label}</button>
}

export const PrintButton = ({ label }: { label: string }) => <button type="button" className="button" onClick={() => window.print()}>{label}</button>

export function Form({ action, fields, submit, inline, children }: { action: FormAction; fields: Field[]; submit: string; inline?: boolean; children?: ReactNode }) {
  const [state, run, busy] = useActionState(action, {}), { t } = useI18n()
  return (
    <form action={run} className={inline ? 'form inline' : 'form'}>
      {fields.map(f => {
        const value = state.values?.[f.name] ?? f.value ?? ''
        const common = { name: f.name, required: f.required, defaultValue: value }
        return (
          <label key={f.name}>
            <span>{f.label}</span>
            {f.options ? <select key={value} {...common}>{Object.entries(f.options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              : f.rows ? <textarea {...common} rows={f.rows} />
              : <input {...common} type={f.type ?? 'text'} autoComplete={f.autoComplete ?? 'off'} minLength={f.minLength} max={f.max} inputMode={f.numeric ? 'decimal' : undefined} />}
            {f.hint && <small>{f.hint}</small>}
          </label>
        )
      })}
      <div className="row"><button className="button primary" disabled={busy}>{busy ? t('একটু দাঁড়াও…', 'Please wait…', 'ज़रा रुकें…') : submit}</button>{children}</div>
      <Message state={state} />
    </form>
  )
}

/** One button that runs an action. With confirm, it asks first, in the page. */
export function ActionButton({ action, label, confirm, className = 'button', pressed }: {
  action: (state: State) => Promise<State>; label: ReactNode; confirm?: string; className?: string; pressed?: boolean
}) {
  const [asking, setAsking] = useState(false), { t } = useI18n()
  const [state, run, busy] = useActionState(async (old: State) => {
    const next = await action(old)
    if (!next.error) setAsking(false)
    return next
  }, {})
  if (confirm && !asking) return <button type="button" className={className} onClick={() => setAsking(true)}>{label}</button>
  return (
    <form action={run} className={confirm ? 'ask' : 'plain'}>
      {confirm && <p>{confirm}</p>}
      <div className="row"><button className={className} disabled={busy} aria-pressed={pressed}>{confirm ? t('হ্যাঁ', 'Yes', 'हाँ') : label}</button>
        {confirm && <button type="button" className="button" onClick={() => setAsking(false)}>{t('না', 'No', 'नहीं')}</button>}</div>
      <Message state={state} />
    </form>
  )
}
