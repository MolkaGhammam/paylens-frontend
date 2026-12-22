import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ApiError } from '../api'
import { AppShell } from '../components/AppShell'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { ErrorLine } from '../components/ErrorLine'
import { Steps } from '../components/Steps'
import { changeSalary, updateEmployee, useEmployee, type Employee } from '../employees/employees'
import { FamilyStep, PersonStep, SalaryStep } from '../employees/EmployeeSteps'
import { useSalaryField } from '../employees/useSalaryField'
import { EmployeeName } from './HrEmployeePage'
import { NotFoundPage } from './NotFoundPage'
import './AddEmployeePage.css'

/** Edits one section of an employee with the same steps as "Add an employee". */
export function EditEmployeePage() {
  const { id = '' } = useParams()
  const [search] = useSearchParams()
  const step = Math.min(3, Math.max(1, Number(search.get('step')) || 1))
  const { data: employee, error } = useEmployee(id)
  if (error?.status === 404) return <NotFoundPage />

  return (
    <AppShell>
      <div className="column column--narrow">
        {error && <ErrorLine code={error.code} />}
        {employee && <EditForm employee={employee} step={step} />}
      </div>
    </AppShell>
  )
}

function EditForm({ employee, step }: { employee: Employee; step: number }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [person, setPerson] = useState({ name: employee.fullName, startDate: employee.hireDate })
  const [jobTitle, setJobTitle] = useState(employee.jobTitle ?? '')
  const [family, setFamily] = useState(employee.familySituation ?? 'SINGLE')
  const [children, setChildren] = useState(employee.children ?? 0)
  const [salary, setSalary] = useState(employee.salary?.gross ?? '')
  const [validFrom, setValidFrom] = useState('')
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<string>()
  const gross = useSalaryField(salary, tried, family, children)
  const back = `/hr/employees/${employee.number}`

  function request() {
    if (step === 3) return changeSalary(employee.number, gross.value!, validFrom || undefined)
    const keepFamily = { familySituation: employee.familySituation, children: employee.children }
    return updateEmployee(employee.number, {
      fullName: person.name.trim(),
      hireDate: person.startDate,
      ...(step === 2 ? { familySituation: family, children } : keepFamily),
      ...(step === 1 ? { jobTitle } : {}),
    })
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if ((step === 1 && !person.name.trim()) || (step === 3 && !gross.value)) return
    setSaving(true)
    try {
      await request()
      navigate(back)
    } catch (error) {
      setFailure(error instanceof ApiError ? error.code : 'UNKNOWN')
      setSaving(false)
    }
  }

  return (
    <>
      <EmployeeName fullName={employee.fullName} className="add__title" />
      <Steps
        className="add__steps"
        current={step}
        steps={[
          { key: 'person', label: t('addEmployee.steps.person') },
          { key: 'family', label: t('addEmployee.steps.family') },
          { key: 'salary', label: t('addEmployee.steps.salary') },
        ]}
      />
      <form onSubmit={save} noValidate>
        <div className="stack add__panel">
          {step === 1 && (
            <PersonStep
              {...person}
              number={employee.number}
              numberFixed
              nameError={tried && !person.name.trim() ? t('addEmployee.errors.name') : undefined}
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
            <FamilyStep family={family} childCount={children} onFamily={setFamily} onChildren={setChildren} />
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
              id="validFrom"
              type="date"
              label={t('employee.startsOn')}
              min={employee.hireDate}
              value={validFrom}
              onChange={(event) => setValidFrom(event.target.value)}
            />
          )}
        </div>
        {failure && <ErrorLine code={failure} />}
        <div className="add__nav">
          <Button variant="secondary" to={back}>
            {t('addEmployee.back')}
          </Button>
          <Button type="submit" disabled={saving}>
            {t('addEmployee.save')}
          </Button>
        </div>
      </form>
    </>
  )
}
