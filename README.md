# Paylens frontend

The interface of Paylens, a payroll app for Tunisia that explains every line of a payslip in English, French and Arabic (right to left). The API lives in [paylens-backend](https://github.com/MolkaGhammam/paylens-backend).

**Status: Phase 3 done.** Payroll pays an approved run (bank file, then the payment date), opens correction runs for mistakes found afterwards, and employees read the corrected payslip and download it as a PDF (a print page in their language). Phase 2 built the January 2027 payroll and Phase 1 (v0.1.0) sign-in, employees, the run and payslips. The [demo script](https://github.com/MolkaGhammam/paylens-backend/blob/main/docs/DEMO.md) walks through it in 4 minutes; the [Phase 3 report](https://github.com/MolkaGhammam/paylens-backend/blob/main/docs/PHASE_3_REPORT.md) says what was built and what is left.

Stack: React 19, TypeScript, Vite, React Router, i18next, plain CSS variables, Vitest, Testing Library, oxlint and Prettier.

## Run it

You need Node 24. Start the backend first; the dev server sends `/api` to it on port 8080.

```
npm install
npm run dev
```

Open http://localhost:5173. In development the Sign in screen offers the four fictional people (Amira, Karim, Leila, Sami); a production build has none.

## Layout

- `pages/`: one file per screen, routes in `routes.tsx`.
- `components/`: shared UI.
- `payslips/`: the employee's payslips, the three steps and the stored calculation behind "Why?".
- `fixtures/`: sample data for the screens not on the API yet (My details, Users, Company) and the Welcome screen's example.
- `inputs/`: HR's monthly inputs. `rules/`: the rule versions shown side by side.
- `employees/`: employee API calls and the form steps shared by add and edit.
- `runs/`: payroll run API calls, the check step, "What changed" and the run history.
- `i18n/`: English, French and Arabic, right-to-left and money formatting.
- `estimate/`: the live net estimate in Add employee, a labelled stand-in until the API offers one.
- `session/` and `api.ts`: sign-in. `useApi.ts` reads one resource.

## Tests and checks

- `npm test`, `npm run lint`, `npm run build`, and `npm run format` or `npm run format:check`.
- `pre-commit install` once, then every commit runs a secret scan, Prettier and oxlint on the staged files.
- CI runs the same on every push.

## Read more

- [Interface spec](docs/design/INTERFACE.md) and the [16 prototype screens](docs/design/prototype/)
- [Architecture decisions](docs/adr/); the money and rounding ones are in the [backend](https://github.com/MolkaGhammam/paylens-backend/tree/main/docs/adr)
- [Product plan](https://github.com/MolkaGhammam/paylens/blob/feature/us-01-sign-in/docs/PRODUCT_PLAN.md) and [Phase 1 plan](https://github.com/MolkaGhammam/paylens/blob/feature/us-01-sign-in/docs/PHASE_1_PLAN.md), in the original monorepo

Paylens is a portfolio project. All people, companies and amounts are fictional.
