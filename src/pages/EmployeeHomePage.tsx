import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { MoneyAmount } from '../components/MoneyAmount'
import { periodLabel } from '../i18n/dates'
import { useMyPayslips } from '../payslips/payslips'
import { useLanguage } from '../i18n/useLanguage'
import { useSession } from '../session/SessionContext'
import './EmployeeHomePage.css'

export function EmployeeHomePage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const { person } = useSession()
  const { data: payslips = [] } = useMyPayslips()
  const name = (language === 'ar' ? person?.fullNameAr : person?.fullName)?.split(' ')[0] ?? ''

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title home__hello">
          <Trans i18nKey="home.hello" values={{ name }} components={{ strong: <strong /> }} />
        </h1>
        <h2 className="home__list-title">{t('home.listTitle')}</h2>
        <div className="card">
          {payslips.map((payslip) =>
            payslip.status === 'APPROVED' && payslip.netPay ? (
              <Link key={payslip.period} to={`/me/payslips/${payslip.period}`} className="row home__row">
                <span className="home__month">{periodLabel(t, payslip.period)}</span>
                <span className="home__note" />
                <span className="home__net numeric-end">
                  <MoneyAmount amount={payslip.netPay} />
                </span>
                <span className="home__open numeric-end">{t('home.open')}</span>
              </Link>
            ) : (
              <div key={payslip.period} className="row home__row home__row--waiting">
                <span className="home__month">{periodLabel(t, payslip.period)}</span>
                <span className="home__note">{t('home.afterApproval')}</span>
                <span className="home__net home__net--waiting numeric-end">{t('home.notReady')}</span>
                <span className="home__open" />
              </div>
            ),
          )}
        </div>
      </div>
    </AppShell>
  )
}
