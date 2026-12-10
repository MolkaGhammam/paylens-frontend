import { useTranslation } from 'react-i18next'
import { Arch } from '../components/Arch'
import { Button } from '../components/Button'
import { Door } from '../components/Door'
import { Header } from '../components/Header'
import { MoneyAmount } from '../components/MoneyAmount'
import { AMIRA_NOVEMBER_NET } from '../fixtures/storyline'
import { monthName } from '../i18n/dates'
import './WelcomePage.css'

const CARDS = ['hr', 'payroll', 'employees'] as const

export function WelcomePage() {
  const { t } = useTranslation()

  return (
    <div className="welcome">
      <Header
        publicActions={
          <Button variant="secondary" size="small" to="/sign-in">
            {t('signIn.submit')}
          </Button>
        }
      />
      <main className="welcome__main">
        <div className="welcome__hero">
          <div className="welcome__copy">
            <h1 className="welcome__title">
              {t('welcome.titleLine1')}
              <br />
              <span className="welcome__title-strong">{t('welcome.titleLine2')}</span>
            </h1>
            <p className="welcome__intro">{t('welcome.intro')}</p>
            <Button size="large" to="/sign-in">
              {t('signIn.submit')}
            </Button>
          </div>
          <Door width={340} height={460} textTop={156}>
            <div className="door__top">{t('welcome.doorTop', { month: monthName(t, 11) })}</div>
            <div className="door__big welcome__net">
              <MoneyAmount amount={AMIRA_NOVEMBER_NET} />
            </div>
            <div className="door__sub">{t('welcome.doorSub')}</div>
          </Door>
        </div>
        <div className="welcome__cards">
          {CARDS.map((card, index) => (
            <Arch key={card} shape="card" className="welcome__card">
              <div className="welcome__card-number">{index + 1}</div>
              <div className="welcome__card-title">{t(`welcome.cards.${card}.title`)}</div>
              <div className="welcome__card-text">{t(`welcome.cards.${card}.text`)}</div>
            </Arch>
          ))}
        </div>
        <p className="welcome__footer">{t('welcome.footer')}</p>
      </main>
    </div>
  )
}
