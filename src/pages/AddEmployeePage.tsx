import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { ErrorLine } from '../components/ErrorLine'
import { Field } from '../components/Field'
import { Steps } from '../components/Steps'
import { createEmployee, type FamilySituation } from '../employees/employees'
import { FamilyStep, PersonStep, SalaryStep } from '../employees/EmployeeSteps'
import { useSalaryField } from '../employees/useSalaryField'
import { periodLabel } from '../i18n/dates'
import { formatMoney } from '../i18n/formatMoney'
import { useLanguage } from '../i18n/useLanguage'
import './AddEmployeePage.css'

const NEW_PERSON = { name: 'Ines Bouzid', number: '0062', startDate: '2027-01-01' }

export function AddEmployeePage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const [step, setStep] = useState(1)
  const [person, setPerson] = useState(NEW_PERSON)
  const [family, setFamily] = useState<FamilySituation>('SINGLE')
  const [children, setChildren] = useState(0)
  const [salary, setSalary] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [rib, setRib] = useState('')
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string>()

  const gross = useSalaryField(salary, tried, family, children)
  const nameError = tried && step === 1 && !person.name.trim() ? t('addEmployee.errors.name') : undefined

  async function save(monthlyGross: string) {
    setSaving(true)
    setFailure(undefined)
    try {
      await createEmployee({
        fullName: person.name.trim(),
        number: person.number.trim(),
        hireDate: person.startDate,
        familySituation: family,
        children,
        monthlyGross,
        ...(jobTitle.trim() ? { jobTitle: jobTitle.trim() } : {}),
        ...(rib.trim() ? { rib: rib.trim() } : {}),
      })
      setStep(4)
    } catch (error) {
      setFailure(error instanceof ApiError ? error.code : 'UNKNOWN')
    } finally {
      setSaving(false)
    }
  }

  function next(event?: FormEvent) {
    event?.preventDefault()
    if (step === 1 && !person.name.trim()) return setTried(true)
    if (step === 3) return gross.value ? save(gross.value) : setTried(true)
    if (step === 4) {
      setStep(1)
      setSalary('')
      setJobTitle('')
      setRib('')
      setPerson({ ...person, name: '' })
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
              <PersonStep
                {...person}
                nameError={nameError}
                onChange={(change) => setPerson({ ...person, ...change })}
              />
            )}
            {step === 1 && (
              <Field
                id="jobTitle"
                label={t('employee.jobTitle')}
                maxLength={80}
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
              />
            )}
            {step === 2 && (
              <FamilyStep
                family={family}
                childCount={children}
                onFamily={setFamily}
                onChildren={setChildren}
              />
            )}
            {step === 3 && (
              <SalaryStep
                salary={salary}
                grossError={gross.error}
                estimate={gross.estimate}
                onSalary={setSalary}
              />
            )}
            {step === 3 && (
              <Field
                id="rib"
                dir="ltr"
                inputMode="numeric"
                autoComplete="off"
                label={t('addEmployee.ribOptional')}
                placeholder={t('employee.ribPlaceholder')}
                value={rib}
                onChange={(event) => setRib(event.target.value)}
              />
            )}
            {step === 4 && (
              <div className="add__done arch arch--card">
                <div className="add__done-title">{t('addEmployee.added', { name: person.name })}</div>
                <div className="add__done-text">
                  <Trans
                    i18nKey="addEmployee.firstPayslip"
                    values={{ month: periodLabel(t, person.startDate.slice(0, 7)) }}
                    components={{
                      amount: (
                        <span className="money">
                          {gross.estimate ? formatMoney(gross.estimate, language) : '—'}
                        </span>
                      ),
                    }}
                  />
                </div>
              </div>
            )}
          </div>
          {failure && <ErrorLine code={failure} />}
          <div className="add__nav">
            <span className={step > 1 && step < 4 ? '' : 'add__nav-hidden'}>
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                {t('addEmployee.back')}
              </Button>
            </span>
            <Button type="submit" disabled={saving}>
              {t(`addEmployee.${nextLabel}`)}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  )
}
