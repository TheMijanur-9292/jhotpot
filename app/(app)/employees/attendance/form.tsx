'use client'
import { startTransition, useActionState, useState } from 'react'
import { ATTENDANCE } from '../../../../lib/i18n.ts'
import { Message, type FormAction } from '../../../ui/forms.tsx'
import { useI18n } from '../../../ui/language.tsx'

type Row = { id: string; name: string; job: string; status: string | null; overtime_hours: number | null }

export function AttendanceForm({ rows, action }: { rows: Row[]; action: FormAction }) {
  const [state, run, busy] = useActionState(action, {}), { t, label } = useI18n()
  const [marks, setMarks] = useState(() => Object.fromEntries(rows.map(r => [r.id, { status: r.status ?? '', overtime: r.overtime_hours ? String(r.overtime_hours) : '' }])))
  const set = (id: string, change: Partial<{ status: string; overtime: string }>) => setMarks(old => ({ ...old, [id]: { ...old[id], ...change } }))
  return (
    <form className="attendance" onSubmit={e => { e.preventDefault(); const form = new FormData(e.currentTarget); startTransition(() => run(form)) }}>
      <p><button type="button" className="button" onClick={() => setMarks(old => Object.fromEntries(Object.entries(old).map(([id, m]) => [id, { ...m, status: 'present' }])))}>{t('সবাই উপস্থিত', 'Everyone present', 'सभी उपस्थित')}</button></p>
      {rows.map(r => { const m = marks[r.id]; return (
        <div className="attend" key={r.id}>
          <span><b>{r.name}</b> <span className="muted">{r.job}</span></span>
          <input type="hidden" name="employee" value={r.id} /><input type="hidden" name={`status-${r.id}`} value={m.status} />
          <div className="segments" role="group" aria-label={r.name}>{Object.keys(ATTENDANCE).map(s => <button type="button" key={s} className={`segment ${s}`} aria-pressed={m.status === s} onClick={() => set(r.id, { status: m.status === s ? '' : s })}>{label(ATTENDANCE, s)}</button>)}</div>
          <input name={`overtime-${r.id}`} value={m.overtime} inputMode="decimal" readOnly={!m.status || m.status === 'absent'} onChange={e => set(r.id, { overtime: e.target.value })} placeholder={t('ওভার ঘণ্টা', 'OT hours', 'OT घंटे')} aria-label={t(`${r.name}-এর ওভারটাইম ঘণ্টা`, `Overtime hours of ${r.name}`, `${r.name} के ओवरटाइम घंटे`)} />
        </div>) })}
      <Message state={state} />
      <p><button className="button primary" disabled={busy}>{t('হাজিরা সেভ করো', 'Save attendance', 'हाज़िरी सेव करें')}</button></p>
    </form>
  )
}
