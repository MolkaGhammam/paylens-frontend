import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { DetailSection } from '../components/DetailSection'
import { ErrorLine } from '../components/ErrorLine'
import { MoneyAmount } from '../components/MoneyAmount'
import { BankAccount } from '../employees/BankAccount'
import { LeavingDate } from '../employees/LeavingDate'
import { readiness, useEmployee, type Employee } from '../employees/employees'
import { formatFullDate } from '../i18n/dates'
import { NotFoundPage } from './NotFoundPage'
import './HrEmployeePage.css'

export function HrEmployeePage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: employee, error, reload } = useEmployee(id)
  if (error?.status === 404) return <NotFoundPage />

  return (
    <AppShell>
      <div className="column">
        <div className="crumb">
          <Link to="/hr/employees">{t('employee.crumb')}</Link>
        </div>
        {error && <ErrorLine code={error.code} />}
        {employee && <EmployeeDetails employee={employee} onSaved={reload} />}
      </div>
    </AppShell>
  )
}

export function EmployeeName({ fullName, className }: { fullName: string; className: string }) {
  const [first, ...rest] = fullName.split(' ')
  return (
    <h1 className={`page-title ${className}`}>
      {first} <strong>{rest.join(' ')}</strong>
    </h1>
  )
}

function EmployeeDetails({ employee, onSaved }: { employee: Employee; onSaved: () => void }) {
  const { t } = useTranslation()
  const familyMissing = readiness(employee) === 'FAMILY_MISSING'
  const edit = (step: number) => ({
    to: `/hr/employees/${employee.number}/edit?step=${step}`,
    label: t('employee.edit'),
  })
  const missing = t('employee.missing')
  const amount = (gross: string, since?: string): ReactNode => (
    <>
      <MoneyAmount amount={gross} /> {t('currency')}
      {since && ` ${t('employee.since', { date: formatFullDate(t, since) })}`}
    </>
  )
  const salaryRows: [string, ReactNode][] = employee.salary
    ? [[t('employee.monthlyGross'), amount(employee.salary.gross, employee.salary.since)]]
    : []
  if (employee.salaries && employee.salaries.length > 1)
    salaryRows.splice(
      0,
      1,
      ...employee.salaries.map((s): [string, ReactNode] => [
        formatFullDate(t, s.from, true),
        amount(s.gross),
      ]),
    )
  else if (employee.salary?.previousGross)
    salaryRows.push([t('employee.before'), amount(employee.salary.previousGross)])

  return (
    <>
      <EmployeeName fullName={employee.fullName} className="employee__name" />
      {!employee.rib && <p className="employee__alert">{t('employee.ribMissing')}</p>}
      <div className="card">
        <DetailSection
          number={1}
          title={t('employee.person')}
          edit={edit(1)}
          rows={[
            [t('employee.employeeNo'), employee.number],
            [t('employee.jobTitle'), employee.jobTitle ?? '—'],
            [t('employee.hireDate'), formatFullDate(t, employee.hireDate, true)],
            [
              t('employee.leavingDate'),
              <LeavingDate key={employee.endDate ?? 'none'} employee={employee} onSaved={onSaved} />,
            ],
          ]}
        />
        <DetailSection
          number={2}
          title={t('employee.family')}
          edit={edit(2)}
          attention={familyMissing}
          rows={[
            [
              t('employee.situation'),
              employee.familySituation ? t(`employee.situations.${employee.familySituation}`) : missing,
            ],
            [t('employee.children'), employee.children ?? missing],
          ]}
        />
        <DetailSection
          number={3}
          title={t('employee.salaryAndPayment')}
          edit={edit(3)}
          attention={!employee.rib}
          rows={salaryRows}
        >
          <BankAccount employee={employee} onSaved={onSaved} />
        </DetailSection>
      </div>
      {familyMissing && <p className="employee__warning">{t('employee.waiting')}</p>}
    </>
  )
}
