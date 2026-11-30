/**
 * Top navigation tree, captured from the design system.
 * Every module follows Dashboard → Operation → Reports → Settings.
 * Hrefs are derived from labels; unbuilt pages render via the catch-all route.
 */

export interface NavItem {
  label: string;
  href?: string;
  children?: NavItem[];
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const link = (base: string, label: string): NavItem => ({ label, href: `${base}/${slugify(label)}` });

const group = (base: string, label: string, items: string[]): NavItem => {
  const groupBase = `${base}/${slugify(label)}`;
  return { label, children: items.map((i) => link(groupBase, i)) };
};

const defineModule = (label: string, build: (base: string) => NavItem[]): NavItem => {
  const base = `/${slugify(label)}`;
  return { label, children: build(base) };
};

export const mainNav: NavItem[] = [
  defineModule("Attendance", (b) => [
    link(b, "Dashboard"),
    group(b, "Operation", [
      "Daily Attendance", "Upload Attendance Data", "Attendance Approval", "OT Calculation",
      "Break Time Reconciliation", "Multiple Check In/Out", "Attendance Deletion", "Overtime Pre-approval",
    ]),
    group(b, "Rostering", [
      "Shift Setup", "Roster Eligible Employee", "Roster Setup", "Roster Attendance Reconciliation",
      "Roster Plan Modification", "Shift Swap Request",
    ]),
    group(b, "Reports", [
      "Attendance", "Month Wise Attendance", "Employee Job Card", "Employee Attendance Analysis",
      "Attendance History", "Monthly Attendance Summary", "Extra Work Days", "Attendance Reconciliation",
      "Overtime", "Attendance Policy Mapping", "Employee Break Times", "Multiple Check In/Out",
      "Roster Schedule", "Continuous Absent", "Attendance Percentage Rank", "OT Policy Mapping",
    ]),
    group(b, "Settings", [
      "Attendance Policy", "Policy Mapping", "Holiday Setup", "Flag Setup", "RF ID Setup", "Deduction Policy",
      "Over Time Policy", "Eligible Employee", "OT Policy Mapping", "Hotspot", "Attendance Configuration",
      "Attendance Devices",
    ]),
  ]),
  defineModule("Leave", (b) => [
    link(b, "Dashboard"),
    group(b, "Operation", ["Leave Application", "Visit Application", "Leave Adjustment", "Leave Encashment Process"]),
    group(b, "Reports", [
      "Employee Leave Balance", "Leave Summary", "Leave Analysis", "Visit Report", "Leave Adjustment",
      "Leave Approver History", "Employee Earn Leave", "Leave Encashment", "Compensated Extra Time",
    ]),
    group(b, "Settings", [
      "Leave Type", "Leave Group", "Current Leave Status", "Leave Year", "Leave Process Policy",
      "Approver Setup", "Eligible Employee", "Leave Encashment Policy",
    ]),
  ]),
  defineModule("Salary", (b) => [
    group(b, "Salary Operation", [
      "Salary Structure", "Final Settlement", "Heldup Employee", "Process Increment", "Salary Generation",
      "Salary Adjustment", "Salary Modification", "Delete/Unverify Salary", "Salary Verification",
      "Salary Payment", "Email Payslip",
    ]),
    group(b, "Bonus Operation", [
      "Bonus Policy", "Bonus Type", "Yearly Bonus Setup", "Bonus Generation", "Bonus Modification", "Bonus Transfer",
    ]),
    group(b, "Reports", [
      "Payslip", "Salary Certificate", "Salary Analysis", "Salary Payment", "Current Salary Structure",
      "Salary Structure History", "Bonus Statement", "Bonus Analysis", "Claim Report",
      "Monthly Advance Salary Collection", "Salary Increment", "Salary Consolidate", "Salary Comparison",
      "Salary Adjustment", "Salary Deduction",
    ]),
    group(b, "Settings", [
      "Salary Gen. Policy", "Consolidate Salary Breakdowns", "Base Breakup", "Final Settlement Components",
      "Breakup", "Salary Group", "Breakup Amount", "Bank", "Increment Breakup", "Adjustment Purpose",
      "Employee Bank Account", "Eligible Employee", "Advance Salary Policy", "Dynamic Salary Adjustment Policy",
      "Attendance-based Allowance Policy", "Attendance-based Allowance Mapping",
    ]),
    group(b, "Claim", ["Claim", "Claim Category", "Claim Setting"]),
    link(b, "Advance Salary"),
    group(b, "Gratuity/Service Benefits", ["Policy", "Calculation", "Report"]),
  ]),
  defineModule("Employee", (b) => [
    link(b, "Dashboard"),
    {
      label: "Operation",
      children: [
        { label: "Employee List", href: "/employee/list" },
        ...["Employee Benefits", "Disciplinary Record", "Organogram", "Status To Be Effective", "Employee Document Request"].map(
          (l) => link(`${b}/operation`, l),
        ),
      ],
    },
    group(b, "Reports", [
      "Employee Position", "Employee Profile", "Religion & Blood Group", "Contact", "View Template",
      "Age/Service Length", "Supervisor & Leave Approver", "Transfer History", "Passport & Visa",
      "Month Wise Joining And Dismissed",
    ]),
    group(b, "Settings", [
      "Company Division", "Birthday Notification", "Department", "Unit", "Job Status", "Job Base", "Job Level",
      "Designation", "Functional Designation", "Education Group", "Education", "Grade Division",
      "Education Institute", "Designation Group", "Job Group", "Talent Type", "Employment Category",
      "Document Category", "Award Type", "Warning Type", "Approval Workflow", "Approval Workflow Mapping",
      "Supervisor Setup", "Employee Group", "Employee Section", "Duty Station",
    ]),
    group(b, "Task", ["Task", "Category", "Priority", "Status", "Report"]),
    group(b, "Asset", ["Asset Category", "Asset", "Distribute Asset", "Asset Report", "Asset Requisition Request"]),
  ]),
  defineModule("Provident Fund", (b) => [
    group(b, "Settings", ["PF Interest Calculation Policy", "PF Year"]),
    link(b, "Reports"),
  ]),
  defineModule("Settings", (b) => [
    group(b, "Security", ["User", "Device Change Request", "IP Whitelist"]),
    group(b, "Setting", [
      "State", "Report Template", "ID Template", "City", "Branch", "Report Signatory", "Telegram Notification Groups",
    ]),
    link(b, "Notifications"),
    link(b, "Reports"),
    link(b, "Notice Board"),
    link(b, "Customer"),
    link(b, "Company Policy"),
  ]),
];

/** Finds the breadcrumb trail (labels) for a pathname. */
export function findNavTrail(pathname: string, items: NavItem[] = mainNav, trail: string[] = []): string[] | null {
  for (const item of items) {
    const next = [...trail, item.label];
    if (item.href === pathname) return next;
    if (item.children) {
      const found = findNavTrail(pathname, item.children, next);
      if (found) return found;
    }
  }
  return null;
}
