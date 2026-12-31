# SiteOps — Contractor Management System

![SiteOps logo](logo.svg)

A dependency-free, browser-based contractor operations dashboard using sample organizations and work orders. SiteOps demonstrates assignment capacity, operational deadlines and project milestones without a backend or authentication.

## Features

- Dashboard: active/scheduled/overdue open work orders, due-soon signals, completed work and contractor availability.
- Sample contractor directory shows open-order slots allocated.
- Work order register displays target dates, operational status, milestone progress and filtering.
- Order creation validates contractor ID, task type, calendar dates, date ordering, and capacity.
- Milestone tracking updates metrics immediately and prevents premature completion.
- Local browser persistence, validation of restored records and a confirmed reset.
- Responsive layout, keyboard-accessible controls, visible focus and status announcements.

## Ten core workflows

| Workflow | Implemented action |
|---|---|
| Overview | Reference-date operational metrics |
| Contractor registry | Sample trade and allocation directory |
| Capacity planning | Available slots and open-order allocation |
| Work orders | Create and view validated orders |
| Assignments | Reassign an open order if the target contractor has capacity |
| Milestones | Mark or reopen completion checkpoints |
| Status filters | Filter the registry by active, scheduled, overdue or completed |
| Deadline watch | Review actual overdue and due-soon open order records |
| Recurring maintenance | Configure 30-, 90- or 180-day follow-ups on completed orders; open a new synthetic maintenance order when due |
| Operational reports | Download a local CSV snapshot and review new activity after changing assignments, milestones or reference dates |

Secondary features include browser persistence, a confirmed reset, sample data, and a local chronological activity log. History records changes made during the demo using the chosen reference date; it does not reconstruct historical status and is not an immutable audit. Follow-ups never execute automatically: generate them from the due schedule manually. Creating one advances the schedule by the configured interval from the current reference date, skipping missed periods. Export includes only currently stored synthetic order fields.

## Guided walkthrough

A first-visit tour explains the implemented workflows. Skip it, navigate back/next, close with Escape, or reopen using **Help / Tour**. Read [the project-specific workspace guide](GUIDE.md) for a complete practice sequence.

## Run locally

From the repository root:

```sh
python -m http.server 8000
```

Visit http://localhost:8000/. No build or package installation is required. Select the initial sample order WO-002 to see an overdue assignment; mark its final milestone complete to recover contractor capacity. Create an order using the now-available contractor, filter the register, refresh to verify storage, and reset to restore the synthetic sample.

The reference date is an editable demonstration date for classifying work orders. Target-date status uses that date; completion records are current states rather than a historical event ledger. A completed order is terminal for status calculations unless a milestone is undone; undo is blocked when reopening would exceed contractor capacity. A due date is not an expired order until the reference date is later than the target. Open orders, including scheduled ones, consume capacity. No employee-hour estimation is provided.

## Architecture

```mermaid
flowchart LR
  U["Dashboard & forms"] --> A["Browser app controller"]
  A --> M["Validated domain model"]
  M --> A
  A --> S[("Browser local storage")]
```

`index.html` is the static entry point, `styles.css` the visual layer, `model.js` the pure domain model, `app.js` handles rendering and storage, and `tests.test.js` tests state transition rules.

## Develop and deploy

Use Node.js 20 or later:

```sh
node --test tests.test.js guide.test.cjs
node --check app.js
node --check model.js
```

For GitHub Pages, configure the source as the default branch root folder. All assets use relative links and no build step is required.

## Scope

SiteOps is an educational reference prototype rather than an industrial contractor management platform. All contractor organizations, assignments and milestones are synthetic. Work orders are operational records only, not legally enforceable contracts or drafted legal documents. No payments, legal terms, user accounts, authentication, server synchronization or real-world workflows are implemented. Browser storage is not encrypted; do not enter private or real data. If persistence is unavailable, changes are held only in the page session.

Suggest features and share feedback through GitHub Discussions, or report actual bugs via Issues. Potential future enhancements include event histories, richer scheduling, offline reporting and accessibility test automation. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

MIT © 2026 Vikram Pagadala — see [LICENSE](LICENSE).


## Workspace access and scheduling

Open the site and sign in with the public credentials shown on its entrance screen: `admin@siteops.com` / `Admin#9999`. On the entrance screen, select **Fill account details** in the Shared sample account card, then select **Open sample workspace →**. You can also type the shown credentials yourself. This is a browser-local sample-access flow, not genuine authentication or authorization; all source and sample data are public. Do not reuse this password or enter personal, confidential or production records.

Use the appointment panel to choose a service, location, date and free half-hour slot, then schedule or cancel it. Appointment changes stay in this browser. The selectable map is illustrative, with no real addresses or external service requests. Dashboard values remain derived from sample data, not invented operational figures.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.
