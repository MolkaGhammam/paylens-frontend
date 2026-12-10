import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { MoneyAmount } from '../components/MoneyAmount'
import { RULES, type RuleItem } from '../fixtures/admin'
import { formatDayLongMonth, formatFullDate } from '../i18n/dates'
import { formatRate } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import './PayrollRulesPage.css'

function RuleValue({ item }: { item: RuleItem }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const rate = (value: string) => formatRate(value, language)

  switch (item.code) {
    case 'CNSS_EMPLOYEE':
    case 'CNSS_EMPLOYER':
      return <>{t('rules.value.RATE', { rate: rate(item.rate) })}</>
    case 'PROFESSIONAL_EXPENSES':
      return (
        <Trans
          i18nKey="rules.value.PROFESSIONAL_EXPENSES"
          values={{ rate: rate(item.rate) }}
          components={{ cap: <MoneyAmount amount={item.yearlyCap} /> }}
        />
      )
    case 'FAMILY_DEDUCTIONS':
      return (
        <Trans
          i18nKey="rules.value.FAMILY_DEDUCTIONS"
          values={{ max: item.maxChildren }}
          components={{
            head: <MoneyAmount amount={item.headOfHousehold} />,
            child: <MoneyAmount amount={item.perChild} />,
          }}
        />
      )
    case 'IRPP':
      return <>{t('rules.value.IRPP', { brackets: item.brackets, from: rate(item.fromRate), to: rate(item.toRate) })}</>
    case 'CSS':
      return (
        <Trans
          i18nKey="rules.value.CSS"
          values={{ rate: rate(item.rate) }}
          components={{ threshold: <MoneyAmount amount={item.threshold} /> }}
        />
      )
  }
}

/** The 2026.1 rules in force. Read-only; editing rule versions is a later phase. */
export function PayrollRulesPage() {
  const { t } = useTranslation()
  const language = useLanguage()

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title rules__title">
          <Trans i18nKey="rules.title" components={{ strong: <strong /> }} />
        </h1>
        <p className="lede rules__in-force">
          <Trans
            i18nKey="rules.inForce"
            values={{
              version: RULES.version,
              from: formatDayLongMonth(t, RULES.validFrom),
              to: formatFullDate(t, RULES.validTo, true),
            }}
            components={{ strong: <strong className="rules__version" /> }}
          />
        </p>
        <div className="card">
          {RULES.items.map((item) => (
            <div key={item.code} className="row">
              <span className="rules__label">{t(`rules.label.${item.code}`)}</span>
              <span className="rules__value">
                <RuleValue item={item} />
              </span>
            </div>
          ))}
        </div>
        <p className="rules__source">
          {t('rules.source', {
            next: RULES.next.version,
            date: formatFullDate(t, RULES.next.validFrom, true),
            cssRate: formatRate(RULES.next.cssRate, language),
          })}
        </p>
      </div>
    </AppShell>
  )
}
