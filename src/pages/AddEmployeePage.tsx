import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { MoneyAmount } from '../components/MoneyAmount'
import { Steps } from '../components/Steps'
import { estimateNet, validateGross } from '../estimate/estimateNet'
import { RULE_VERSION } from '../fixtures/storyline'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import './AddEmployeePage.css'

type Family = 'single' | 'head'
const MAX_CHILDREN = 10

/**
 * US-02: add an employee in three guided steps. Nothing is saved to a server in Phase 0:
 * saving moves to the confirmation, as in the prototype. The net estimate is a stand-in
 * (see estimate/estimateNet.ts) until the API provides it in Phase 1.
 */
export function AddEmployeePage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const [step, setStep] = useState(1)
  const [name, setName] = useState('Ines Bouzid')
  const [number, setNumber] = useState('0062')
  const [startDate, setStartDate] = useState('2027-01-01')
  const [family, setFamily] = useState<Family>('single')
  const [children, setChildren] = useState(0)
  const [salary, setSalary] = useState('')
  const [tried, setTried] = useState(false)

  const gross = validateGross(salary)
  const grossError = gross.error && (gross.error !== 'REQUIRED' || tried) ? t(`addEmployee.errors.${gross.error}`) : undefined
  const nameError = tried && step === 1 && !name.trim() ? t('addEmployee.errors.name') : undefined
  const estimate = gross.value
    ? estimateNet({ gross: gross.value, headOfHousehold: family === 'head', children })
    : null

  function next(event?: FormEvent) {
    event?.preventDefault()
    if (step === 1 && !name.trim()) return setTried(true)
    if (step === 3 && !gross.value) return setTried(true)
    if (step === 4) {
      setStep(1)
      setSalary('')
      setName('')
      setTried(false)
      return
    }
    setStep(step + 1)
    setTried(false)
  }

  const nextLabel = { 1: 'next', 2: 'next', 3: 'save', 4: 'addAnother' }[step] as string

  return (
    <AppShell>
      <div className="column column--narrow">
        <h1 className="page-title add__title">
          <Trans i18nKey="addEmployee.title" components={{ strong: <strong /> }} />
        </h1>
        <Steps
          className="add__steps"
          current={step}
          steps={[
            { key: 'person', label: t('addEmployee.steps.person') },
            { key: 'family', label: t('addEmployee.steps.family') },
            { key: 'salary', label: t('addEmployee.steps.salary') },
          ]}
        />
        <form onSubmit={next} noValidate>
          <div className="stack add__panel">
            {step === 1 && (
              <>
                <Field
                  id="name"
                  label={t('addEmployee.fullName')}
                  value={name}
                  error={nameError}
                  onChange={(event) => setName(event.target.value)}
                />
                <div className="add__pair">
                  <div className="add__half">
                    <Field
                      id="number"
                      label={t('addEmployee.employeeNo')}
                      value={number}
                      onChange={(event) => setNumber(event.target.value)}
                    />
                  </div>
                  <div className="add__half">
                    <Field
                      id="start"
                      label={t('addEmployee.startDate')}
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                    />
                  </div>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="add__options" role="group" aria-label={t('addEmployee.steps.family')}>
                  {(['single', 'head'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="add__option"
                      aria-pressed={family === option}
                      onClick={() => setFamily(option)}
                    >
                      {t(`employee.situations.${option === 'single' ? 'SINGLE' : 'HEAD_OF_HOUSEHOLD'}`)}
                    </button>
                  ))}
                </div>
                <div className="add__children">
                  <span>
                    {t('addEmployee.children')} <span className="add__hint">{t('addEmployee.childrenHint')}</span>
                  </span>
                  <div className="add__counter">
                    <Button
                      variant="secondary"
                      ariaLabel={t('addEmployee.lessChildren')}
                      onClick={() => setChildren(Math.max(0, children - 1))}
                    >
                      −
                    </Button>
                    <span className="add__count" aria-live="polite">
                      {children}
                    </span>
                    <Button
                      variant="secondary"
                      ariaLabel={t('addEmployee.moreChildren')}
                      onClick={() => setChildren(Math.min(MAX_CHILDREN, children + 1))}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <Field
                  id="gross"
                  label={t('addEmployee.grossLabel')}
                  large
                  inputMode="decimal"
                  dir="ltr"
                  placeholder={t('addEmployee.grossPlaceholder')}
                  value={salary}
                  error={grossError}
                  onChange={(event) => setSalary(event.target.value)}
                />
                <div className="add__estimate">
                  <span>
                    {t('addEmployee.estimated')}{' '}
                    <span className="add__estimate-rule">{t('addEmployee.rules', { version: RULE_VERSION })}</span>
                  </span>
                  <span className="add__estimate-value" aria-live="polite">
                    {estimate ? <MoneyAmount amount={estimate} /> : '—'}
                  </span>
                </div>
              </>
            )}
            {step === 4 && (
              <div className="add__done arch arch--card">
                <div className="add__done-title">{t('addEmployee.added', { name })}</div>
                <div className="add__done-text">
                  <Trans
                    i18nKey="addEmployee.firstPayslip"
                    components={{ amount: <span className="money">{estimate ? formatMoney(estimate, language) : '—'}</span> }}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="add__nav">
            <span className={step > 1 && step < 4 ? '' : 'add__nav-hidden'}>
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                {t('addEmployee.back')}
              </Button>
            </span>
            <Button type="submit">{t(`addEmployee.${nextLabel}`)}</Button>
          </div>
        </form>
      </div>
    </AppShell>
  )
}
