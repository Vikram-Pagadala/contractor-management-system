# SiteOps workspace guide

Explore contractor operations using sample organizations and work orders. Changes stay in this browser; no legal contract drafting, payments or production system connection.

On the entrance screen, choose **Fill account details** under Shared sample account, then **Open sample workspace →**. The sample account does not provide real authentication or authorization.

On your first visit, the site opens the optional accessible walkthrough. Choose Start tour, use Next/Back, or select Explore to navigate to that workflow; Skip tour, Close, and Escape dismiss it. After dismissal this browser remembers your preference where storage is available. Reopen at any time with **Help / Tour**; no sample records are modified by the guide.

## Dashboard visuals

Dashboard visuals show the current work-order status mix, allocated contractor capacity, and open deadline horizon. Counts recalculate for the selected reference date. The decorative vector illustration is not a data chart. Join project Discussions to share suggestions about the dashboard.

## Explore in this order

1. **Start with project operations.** Use the dashboard to review open, overdue and completed orders, upcoming deadlines and contractor availability at the selected reference date.
2. **Explore contractor capacity.** Review the registry for trades, allocated slots and available capacity. Capacity is modeled as open-order slots, not individual worker hours.
3. **Create and assign work.** Create a sample work order by choosing a contractor, task type and valid dates. Use the assignments form to move an open order to a contractor with capacity.
4. **Update milestones and status.** Open a work order in the register. Tick completion milestones, or reopen a step when appropriate. Status and capacity update automatically; use the status filter to find relevant orders.
5. **Manage deadlines and maintenance.** Review due-soon or overdue orders. Configure 30-, 90- or 180-day follow-ups for a completed order and manually generate a maintenance order when it becomes due.
6. **Review activity and export reports.** Inspect the local activity history and download the sample work order CSV. Reset the sample workspace when ready to explore again.

The sample workspace and history are local to this browser. Export files are created locally. Reset clears sample operations, not the walkthrough preference; Help / Tour always reopens it.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.

## Reports & exports
Scroll to **Operational reports** and select Work orders (target date), Activity events (reference date), or Recurring maintenance (next date). Enter inclusive dates, status, group or search, then select **Apply filters**. Download the matching CSV or select **Print / Save as PDF**; **Reset filters** restores all records. The separately labeled legacy button exports the unfiltered work-order snapshot. Work orders have no monetary fields; the workforce payroll workspace remains separate.
