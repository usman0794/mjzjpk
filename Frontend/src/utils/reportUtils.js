// Centralized report status values. These are the canonical strings used
// throughout the app for filtering, badge coloring, and persistence.
// Renaming a status here (and in every place that reads REPORT_STATUS.*
// instead of a hardcoded string) is the only change needed to update it
// app-wide - this is what the "On Hold" rename below relies on.
export const REPORT_STATUS = {
  REPORTED: "Reported",
  ON_HOLD: "On Hold",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  REJECTED: "Rejected"
};

export const REPORT_STATUS_BACKEND = {
  REPORTED: "reported",
  ON_HOLD: "on_hold",
  UNDER_REVIEW: "in_progress",
  APPROVED: "approved",
  REJECTED: "rejected"
};

// Every selectable status, in display order - used to build filter
// dropdowns so every dropdown in the app stays in sync automatically.
export const REPORT_STATUS_OPTIONS = [
  REPORT_STATUS.REPORTED,
  REPORT_STATUS.ON_HOLD,
  REPORT_STATUS.UNDER_REVIEW,
  REPORT_STATUS.APPROVED,
  REPORT_STATUS.REJECTED
];

export const getBadgeTheme = (status) => {
  switch (status) {
    case REPORT_STATUS.REPORTED: return "secondary";
    case REPORT_STATUS.ON_HOLD: return "warning";
    case REPORT_STATUS.UNDER_REVIEW: return "info";
    case REPORT_STATUS.APPROVED: return "success";
    case REPORT_STATUS.REJECTED: return "danger";
    default: return "secondary";
  }
};

// Display label ("Reported", "On Hold", ...) -> backend enum ("reported",
// "on_hold", ...). Needed wherever the UI works with display labels (the
// admin status dropdown, filters) but must call the API with the raw value.
const DISPLAY_TO_BACKEND_STATUS = Object.keys(REPORT_STATUS_BACKEND).reduce((acc, key) => {
  acc[REPORT_STATUS[key]] = REPORT_STATUS_BACKEND[key];
  return acc;
}, {});

export const toBackendStatus = (displayStatus) => DISPLAY_TO_BACKEND_STATUS[displayStatus] || displayStatus;

export const getPortalTheme = (portalInitial) => {
  switch (portalInitial) {
    case 'F': return 'primary'; // Facebook
    case 'I': return 'warning'; // Instagram
    case 'W': return 'success'; // Whatsapp
    case 'T': return 'info'; // Telegram
    case 'O': return 'secondary'; // Other
    case 'P': return 'dark'; // PM Point
    default: return 'primary';
  }
};
