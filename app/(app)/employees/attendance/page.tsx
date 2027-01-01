import { redirect } from 'next/navigation'
import { attendanceOn } from '../../../../lib/data/employees.ts'
import { isDay, JOBS, today } from '../../../../lib/i18n.ts'
import { getI18n, requireStaff, titled } from '../../../../lib/session.ts'
import { markAttendanceAction } from '../../actions.ts'
import { EmployeeTabs } from '../tabs.tsx'
import { AttendanceForm } from './form.tsx'

export const generateMetadata = titled('হাজিরা', 'Attendance', 'हाज़िरी')

export default async function Attendance({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const { businessId, role } = await requireStaff('owner', 'manager'), i = await getI18n(), { t } = i, day = (await searchParams).day ?? today()
  if (!isDay(day) || day > today()) redirect('/employees/attendance')
  const rows = (await attendanceOn(businessId, day)).map(r => ({ ...r, job: i.label(JOBS, r.job) }))
  return (
    <>
      <EmployeeTabs current="attendance" owner={role === 'owner'} />
      <form className="form inline"><label><span>{t('তারিখ', 'Date', 'तारीख़')}</span><input type="date" name="day" key={day} defaultValue={day} max={today()} required /></label><div className="row"><button className="button">{t('দেখো', 'Show', 'देखें')}</button></div></form>
      <h2>{i.longDate(day)}</h2>
      {rows.length ? <AttendanceForm key={day} rows={rows} action={markAttendanceAction.bind(null, day)} /> : <p className="muted">{t('আগে কর্মচারী যোগ করো।', 'Add employees first.', 'पहले कर्मचारी जोड़ें।')}</p>}
    </>
  )
}
