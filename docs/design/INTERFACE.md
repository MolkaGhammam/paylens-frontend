# Paylens Interface: Sidi Bou Said

_The final interface direction, chosen 9 December 2026. The 16 HTML files in `prototype/` are the visual reference. Match them._

## Design rules (non-negotiable)

1. **Never green.** No green anywhere: not for "ready", "approved", success or money going up. Use blue/violet instead.
2. **No icons, no emoji, no gradients, no stock SaaS look.** Words and shapes only.
3. **Very little text.** One big number per screen; details on demand ("Why?", "Show details").
4. **Guided steps 1-2-3** for any task with more than one action (run payroll: Check, Calculate, Approve; add an employee: Person, Family, Salary).
5. **Three languages from day one:** English, French, Arabic. Arabic is right-to-left (mirror the layout with logical CSS properties, not left/right).
6. **Money in TND with 3 decimals**, formatted per locale with `Intl.NumberFormat` (EN 2,161.884, FR 2 161,884).
7. **The arch** is the signature shape (Sidi Bou Said doors and windows). The big blue door appears **only** on 4 screens: Welcome, Sign in, Payslip, Payroll run. No star or ceramic band anywhere (removed on purpose).

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--blue` (door blue) | `#1F5FB0` | Primary actions, brand, links, the door |
| `--blue-hover` | `#184C8F` | Primary button hover |
| `--ink` | `#18204A` | Main text |
| `--muted` | `#5A5F7E` | Secondary text, nav links |
| `--lavender` | `#E8E5F6` | Selected states, soft panels, active language |
| `--violet` | `#7C6FD8` | Focus ring (3px, offset 3px), accents |
| `--whitewash` | `#FBFAF7` | Page background |
| `--surface` | `#FFFFFF` | Cards |
| `--line` | `#F0EEF6` | Row dividers |
| `--border` | `#D9D5EC` | Secondary button border, inputs |
| `--row-hover` | `#F6F5FC` | Hover on rows |
| `--attention-bg` / `--attention-fg` / `--attention-border` | `#FFF1E6` / `#8A3A0E` / `#F3C7A6` | "To fix" warnings (warm, never green) |
| `--error` | `#B42318` | Validation errors |

**Type:** Readex Pro (Google Fonts, weights 300–700) for Latin and Arabic. Body 15px / 1.5. `font-variant-numeric: tabular-nums` for all amounts.

**Shapes:** pill buttons (radius 99px); cards radius 10px; arches `border-radius: 160px 160px 10px 10px` (big door), `22px 22px 4px 4px` (small arch tiles); a dotted inner arch on the door (studded-door look).

**Buttons:** primary `.b1` = blue fill, white text, 2px blue border, padding 11px 26px. Secondary `.b2` = transparent, ink text, 2px `--border`.

## Storyline (fictional data used by every screen)

- "Today" is **30 December 2026**. Company: one fictional Tunisian company, 6 employees.
- **Amira Ben Salah** (employee): raise from 2,800.000 to 3,000.000 on 1 November. November net **2,161.884**, +124.256 compared with October (2,037.628). December is not approved yet, so her December payslip shows "Not ready yet". Rule version on the payslip: "2026.1, calculated 26 Nov, never recalculated".
- **Karim** (HR), **Leila** (payroll admin), **Sami** (system admin).
- **Sarra Mejri**: family situation missing, which blocks the December run ("5 of 6 ready"); raise 1,700.000 to 1,850.000.
- December run: total net **11,419.432**, +104.279 compared with November (11,315.153).
- Official payslip terms in the glossary: salaire brut, CNSS, retenue IRPP + CSS, net à payer.

## Screens (16 files)

| File | Screen | Role | Story | Door |
| --- | --- | --- | --- | --- |
| `SbsWelcome.dc.html` | Welcome (landing) | Public | US-01 | Yes |
| `SbsLogin.dc.html` | Sign in, EN/FR/AR switch | Public | US-01 | Yes |
| `SbsEmpHome.dc.html` | Home: my payslips by month | Employee | US-06 | |
| `SbsPayslip.dc.html` | Payslip: net, compare with last month, Why?, rule version | Employee | US-06, US-07, US-09 | Yes |
| `SbsPayslipArabic.dc.html` | Payslip in Arabic (RTL) | Employee | US-06 | Yes |
| `SbsPayslipPhone.dc.html` | Payslip on a phone (390 × 844) | Employee | US-06 | |
| `SbsEmpProfile.dc.html` | My details | Employee | later phase | |
| `SbsHrEmployees.dc.html` | Employees list | HR | US-02 | |
| `SbsHrEmployee.dc.html` | Employee to fix (Sarra Mejri) | HR | US-02 | |
| `SbsAddEmployee.dc.html` | Add an employee in 3 steps, live net estimate, validation | HR | US-02 | |
| `SbsAdminRuns.dc.html` | Payroll runs | Payroll admin | US-03 | |
| `SbsRun.dc.html` | December run: 1 Check, 2 Calculate, 3 Approve | Payroll admin | US-03, US-04, US-05 | Yes |
| `SbsAdminHistory.dc.html` | Run history (audit trail) | Payroll admin | US-08 | |
| `SbsAdminRules.dc.html` | Rules (2026 rates) | Payroll admin | later phase | |
| `SbsSysUsers.dc.html` | Users and roles | System admin | later phase | |
| `SbsSysCompany.dc.html` | Company settings | System admin | later phase | |

Desktop artboards are 1280 px wide; content max width 1120 px.

## How to read the prototype files

They were exported from a design canvas. Each file is plain HTML with inline styles inside an `<x-dc>` wrapper; `{{ name }}` placeholders and the missing `support.js` are the canvas's small interactivity layer (step switching, live estimate). Read them as the exact visual spec: copy colours, spacing, sizes, copy text and layout. Do not ship them as-is and do not copy `<x-dc>` or the template syntax into the app.

