import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { DetailSection } from '../components/DetailSection'
import { MoneyAmount } from '../components/MoneyAmount'
import { employeeByNumber, readiness } from '../fixtures/employees'
import { formatFullDate } from '../i18n/dates'
import { NotFoundPage } from './NotFoundPage'
import './HrEmployeePage.css'

/** One employee. When something blocks the run, the section that needs fixing is warm, not green or red. */
export function HrEmployeePage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const employee = employeeByNumber(id)
  if (!employee) return <NotFoundPage />

  const [first, ...rest] = employee.fullName.split(' ')
  const familyMissing = readiness(employee) === 'FAMILY_MISSING'
  const edit = { to: '/hr/employees/new', label: t('employee.edit') }
  const missing = t('employee.missing')
  const amountSince = (amount: string, since?: string) => (
    <>
      {since ? (
        <>
          <MoneyAmount amount={amount} /> {t('currency')} {t('employee.since', { date: formatFullDate(t, since) })}
        </>
      ) : (
        <>
          <MoneyAmount amount={amount} /> {t('currency')}
        </>
      )}
    </>
  )

  return (
    <AppShell>
      <div className="column">
        <div className="crumb">
          <Link to="/hr/employees">{t('employee.crumb')}</Link>
        </div>
        <h1 className="page-title employee__name">
          {first} <strong>{rest.join(' ')}</strong>
        </h1>
        <div className="card">
          <DetailSection
            number={1}
            title={t('employee.person')}
            edit={edit}
            rows={[
              [t('employee.employeeNo'), employee.number],
              [t('employee.hireDate'), formatFullDate(t, employee.hireDate, true)],
            ]}
          />
          <DetailSection
            number={2}
            title={t('employee.family')}
            edit={edit}
            attention={familyMissing}
            rows={[
              [
                t('employee.situation'),
                employee.familySituation ? t(`employee.situations.${employee.familySituation}`) : missing,
              ],
              [t('employee.children'), employee.children === null ? missing : employee.children],
            ]}
          />
          <DetailSection
            number={3}
            title={t('employee.salary')}
            edit={edit}
            rows={[
              [t('employee.monthlyGross'), amountSince(employee.salary.gross, employee.salary.since)],
              ...(employee.salary.previousGross
                ? ([[t('employee.before'), amountSince(employee.salary.previousGross)]] as [string, React.ReactNode][])
                : []),
            ]}
          />
        </div>
        {familyMissing && <p className="employee__warning">{t('employee.waiting')}</p>}
      </div>
    </AppShell>
  )
}
