import { Route, Routes } from 'react-router-dom'
import { AddEmployeePage } from './pages/AddEmployeePage'
import { AdminCompanyPage } from './pages/AdminCompanyPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { CorrectionPage } from './pages/CorrectionPage'
import { EditEmployeePage } from './pages/EditEmployeePage'
import { EmployeeHomePage } from './pages/EmployeeHomePage'
import { HelloPage } from './pages/HelloPage'
import { HrEmployeePage } from './pages/HrEmployeePage'
import { HrEmployeesPage } from './pages/HrEmployeesPage'
import { MonthlyInputsPage, OpenInputsPage } from './pages/MonthlyInputsPage'
import { MyDetailsPage } from './pages/MyDetailsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PayrollRulesPage } from './pages/PayrollRulesPage'
import { PayrollRunsPage } from './pages/PayrollRunsPage'
import { PayslipPage } from './pages/PayslipPage'
import { PayslipPrintPage } from './pages/PayslipPrintPage'
import { RunHistoryPage } from './pages/RunHistoryPage'
import { RunPage } from './pages/RunPage'
import { SignInPage } from './pages/SignInPage'
import { RequireRole } from './session/SessionContext'
import { WelcomePage } from './pages/WelcomePage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route
        path="/me"
        element={
          <RequireRole role="EMPLOYEE">
            <EmployeeHomePage />
          </RequireRole>
        }
      />
      <Route
        path="/me/details"
        element={
          <RequireRole role="EMPLOYEE">
            <MyDetailsPage />
          </RequireRole>
        }
      />
      <Route
        path="/me/payslips/:period"
        element={
          <RequireRole role="EMPLOYEE">
            <PayslipPage />
          </RequireRole>
        }
      />
      <Route
        path="/me/payslips/:period/print"
        element={
          <RequireRole role="EMPLOYEE">
            <PayslipPrintPage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/employees"
        element={
          <RequireRole role="HR">
            <HrEmployeesPage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/employees/new"
        element={
          <RequireRole role="HR">
            <AddEmployeePage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/employees/:id"
        element={
          <RequireRole role="HR">
            <HrEmployeePage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/employees/:id/edit"
        element={
          <RequireRole role="HR">
            <EditEmployeePage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/inputs"
        element={
          <RequireRole role="HR">
            <OpenInputsPage />
          </RequireRole>
        }
      />
      <Route
        path="/hr/inputs/:period"
        element={
          <RequireRole role="HR">
            <MonthlyInputsPage />
          </RequireRole>
        }
      />
      <Route
        path="/payroll/runs"
        element={
          <RequireRole role="PAYROLL">
            <PayrollRunsPage />
          </RequireRole>
        }
      />
      <Route
        path="/payroll/runs/:period"
        element={
          <RequireRole role="PAYROLL">
            <RunPage />
          </RequireRole>
        }
      />
      <Route
        path="/payroll/runs/:period/history"
        element={
          <RequireRole role="PAYROLL">
            <RunHistoryPage />
          </RequireRole>
        }
      />
      <Route
        path="/payroll/runs/:period/corrections/:no"
        element={
          <RequireRole role="PAYROLL">
            <CorrectionPage />
          </RequireRole>
        }
      />
      <Route
        path="/payroll/rules"
        element={
          <RequireRole role="PAYROLL">
            <PayrollRulesPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/users"
        element={
          <RequireRole role="ADMIN">
            <AdminUsersPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/company"
        element={
          <RequireRole role="ADMIN">
            <AdminCompanyPage />
          </RequireRole>
        }
      />
      <Route path="/hello" element={<HelloPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
