import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { DetailSection } from '../components/DetailSection'
import { MoneyAmount } from '../components/MoneyAmount'
import { employeeByNumber } from '../fixtures/employees'
import { PEOPLE } from '../fixtures/people'
import { formatFullDate } from '../i18n/dates'
import { useLanguage } from '../i18n/useLanguage'
import './MyDetailsPage.css'

const MY_NUMBER = '0042'

/** My details: what HR holds about me. Read-only; HR changes it (later phase). */
export function MyDetailsPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const me = employeeByNumber(MY_NUMBER)
  const hr = PEOPLE.find((person) => person.role === 'HR')
  if (!me || !hr) return null

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title details__title">
          <Trans i18nKey="myDetails.title" components={{ strong: <strong /> }} />
        </h1>
        <div className="card">
          <DetailSection
            number={1}
            title={t('myDetails.me')}
            rows={[
              [t('employee.employeeNo'), me.number],
              [
                t('myDetails.job'),
                t('myDetails.jobSince', {
                  job: me.job ? t(`myDetails.jobs.${me.job}`) : '',
                  date: formatFullDate(t, me.hireDate, true),
                }),
              ],
            ]}
          />
          <DetailSection
            number={2}
            title={t('employee.family')}
            rows={[
              [t('employee.situation'), me.familySituation ? t(`employee.situations.${me.familySituation}`) : t('employee.missing')],
              [t('employee.children'), me.children ?? t('employee.missing')],
            ]}
          />
          <DetailSection
            number={3}
            title={t('employee.salary')}
            rows={[
              [
                t('employee.monthlyGross'),
                <>
                  <MoneyAmount amount={me.salary.gross} /> {t('currency')} {t('myDetails.since', { date: formatFullDate(t, me.salary.since) })}
                </>,
              ],
              [t('myDetails.paidOn'), t('myDetails.paidOnValue')],
            ]}
          />
        </div>
        <p className="details__note">
          {t('myDetails.note', { name: language === 'ar' ? hr.fullNameAr : hr.fullName })}
        </p>
      </div>
    </AppShell>
  )
}
