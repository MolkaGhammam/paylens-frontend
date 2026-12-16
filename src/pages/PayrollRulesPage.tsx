import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { MoneyAmount } from '../components/MoneyAmount'
import { ErrorLine } from '../components/ErrorLine'
import { formatDayLongMonth, formatFullDate } from '../i18n/dates'
import { formatRate } from '../i18n/formatRate'
import { useLanguage } from '../i18n/useLanguage'
import { ruleItems, useRuleVersions, type RuleItem } from '../rules/rules'
import './PayrollRulesPage.css'

function RuleValue({ item }: { item: RuleItem }) {
  const { t } = useTranslation()
  const language = useLanguage()
  const rate = (value: string) => formatRate(value, language)

  switch (item.code) {
    case 'CNSS_EMPLOYEE':
    case 'CNSS_EMPLOYER':
      return <>{t('rules.value.RATE', { rate: rate(item.rate) })}</>
    case 'OVERTIME_PREMIUM':
      return <>{t('rules.value.OVERTIME_PREMIUM', { rate: rate(item.rate) })}</>
    case 'HOURS_PER_MONTH':
    case 'DAYS_PER_MONTH':
      return <>{t(`rules.value.${item.code}`, { count: item.count })}</>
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
      return (
        <>
          {t('rules.value.IRPP', {
            brackets: item.brackets,
            from: rate(item.fromRate),
            to: rate(item.toRate),
          })}
        </>
      )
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

const same = (a: RuleItem, b: RuleItem | undefined) => JSON.stringify(a) === JSON.stringify(b)

export function PayrollRulesPage() {
  const { t } = useTranslation()
  const { data, error } = useRuleVersions()
  const versions = (data ?? []).map((v) => ({ ...v, items: ruleItems(v) }))
  const [first, ...later] = versions

  return (
    <AppShell>
      <div className="column">
        <h1 className="page-title rules__title">
          <Trans i18nKey="rules.title" components={{ strong: <strong /> }} />
        </h1>
        <p className="lede rules__in-force">{t('rules.byPeriod')}</p>
        {error && <ErrorLine code={error.code} />}
        {first && (
          <div className="card rules__table" role="table" aria-label={t('rules.tableLabel')}>
            <div className="rules__row rules__row--head" role="row">
              <span className="rules__label" role="columnheader" />
              {versions.map((v) => (
                <span key={v.version} className="rules__value" role="columnheader">
                  <strong className="rules__version">{v.version}</strong>
                  <span className="rules__dates">
                    {t('rules.validity', {
                      from: formatDayLongMonth(t, v.validFrom),
                      to: formatFullDate(t, v.validTo, true),
                    })}
                  </span>
                </span>
              ))}
            </div>
            {first.items.map((item) => {
              const changed = later.some(
                (v) =>
                  !same(
                    item,
                    v.items.find((i) => i.code === item.code),
                  ),
              )
              return (
                <div
                  key={item.code}
                  className={changed ? 'rules__row rules__row--changed' : 'rules__row'}
                  role="row"
                >
                  <span className="rules__label" role="rowheader">
                    {t(`rules.label.${item.code}`)}
                  </span>
                  {versions.map((v) => (
                    <span key={v.version} className="rules__value" role="cell">
                      <RuleValue item={v.items.find((i) => i.code === item.code)!} />
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
        )}
        <p className="rules__source">{t('rules.source')}</p>
      </div>
    </AppShell>
  )
}
