import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import reportsService from '../../services/reportsService';
import { REPORT_STATUS, REPORT_STATUS_BACKEND } from '@/utils/reportUtils';

// Backend enum value ("reported", "on_hold", ...) -> display label ("Reported",
// "On Hold", ...). Built once from REPORT_STATUS_BACKEND so both stay in sync.
const BACKEND_TO_DISPLAY_STATUS = Object.keys(REPORT_STATUS_BACKEND).reduce((acc, key) => {
  acc[REPORT_STATUS_BACKEND[key]] = REPORT_STATUS[key];
  return acc;
}, {});

const toDisplayStatus = (rawStatus) => BACKEND_TO_DISPLAY_STATUS[rawStatus] || rawStatus;

/**
 * Derives the display fields that the tables expect from the raw API response.
 * The API populates `incidentType` and `platform` as objects; the tables render
 * flat aliases: type, portal, portalInitial, date, time, reporterId.
 * Calling this in the slice means every table/component gets consistent data
 * without each one needing its own defensive checks.
 */
const normalizeReport = (report) => {
  if (!report) return report;

  // incidentType -> type label
  const type =
    report.type ||
    (report.incidentType && (report.incidentType.name || report.incidentType)) ||
    '';

  // platform -> portal label + initial
  const platformName =
    report.portal ||
    (report.platform && (report.platform.name || report.platform)) ||
    '';
  const portalInitial = platformName ? platformName.charAt(0).toLowerCase() : 'o';

  // submittedBy -> reporterId (for admin "Reported By" link)
  const reporterId =
    report.reporterId ||
    (report.submittedBy && (report.submittedBy.id || report.submittedBy._id || report.submittedBy)) ||
    '';

  // createdAt -> human-readable date + time
  let date = report.date || '';
  let time = report.time || '';
  if (!date && report.createdAt) {
    const d = new Date(report.createdAt);
    date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  return {
    ...report,
    type,
    portal: platformName,
    portalInitial,
    reporterId,
    date,
    time,
    rawStatus: report.status,
    status: toDisplayStatus(report.status),
  };
};

export const fetchReports = createAsyncThunk('reports/fetchReports', async (params, { rejectWithValue }) => {
  try {
    const res = await reportsService.getAll(params);
    return res.data.data; // { reports, total, page, totalPages }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addReport = createAsyncThunk('reports/addReport', async (formData, { rejectWithValue }) => {
  try {
    const res = await reportsService.create(formData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateReportStatus = createAsyncThunk('reports/updateReportStatus', async ({ id, newStatus, changedByName = "System", note = "", cancelledByUser = false }, { rejectWithValue }) => {
  try {
    const res = await reportsService.updateStatus(id, newStatus, note);
    return { ...res.data.data, cancelledByUser }; // attach the frontend flag just in case
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const resubmitReport = createAsyncThunk('reports/resubmitReport', async ({ id }, { rejectWithValue }) => {
  try {
    const res = await reportsService.resubmit(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const cancelReport = createAsyncThunk('reports/cancelReport', async ({ id, reason }, { rejectWithValue }) => {
  try {
    const res = await reportsService.cancel(id, reason);
    return { ...res.data.data, cancelledByUser: true };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addReportRemark = createAsyncThunk('reports/addReportRemark', async ({ id, authorName, message }, { rejectWithValue }) => {
  try {
    const res = await reportsService.addRemark(id, message);
    return { id, remarkEntry: res.data.data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateReportVisibility = createAsyncThunk('reports/updateReportVisibility', async ({ id, publicVisibility }, { rejectWithValue }) => {
  try {
    const res = await reportsService.updateVisibility(id, publicVisibility);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const fetchReportById = createAsyncThunk('reports/fetchReportById', async (id, { rejectWithValue }) => {
  try {
    const res = await reportsService.getById(id);
    // Backend returns { report, activityHistory }
    const payload = res.data.data;

    // Normalize each activity entry so ReportTimelineCard gets changedByName
    // (backend populates changedBy as { fullName, email })
    const activityHistory = (payload.activityHistory || []).map(entry => ({
      ...entry,
      changedByName:
        entry.changedByName ||
        (entry.changedBy && (entry.changedBy.fullName || entry.changedBy.email)) ||
        'System',
    }));

    return {
      report: normalizeReport(payload.report),
      activityHistory,
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

// --- Slice ---

// Shared by updateReportStatus/resubmitReport/cancelReport fulfilled cases --
// all three return the updated report doc from the backend and need the same
// list + detail-view sync logic.
const applyStatusUpdate = (state, action) => {
  const existing = state.list.find(r => r._id === action.payload._id || r.id === action.payload.id);
  if (existing) {
    existing.rawStatus = action.payload.status;
    existing.status = toDisplayStatus(action.payload.status);
    if (action.payload.cancelledByUser) existing.cancelledByUser = true;
  }
  if (state.currentReport && (state.currentReport._id === action.payload._id || state.currentReport.id === action.payload.id)) {
    state.currentReport.rawStatus = action.payload.status;
    state.currentReport.status = toDisplayStatus(action.payload.status);
    if (action.payload.cancelledByUser) state.currentReport.cancelledByUser = true;
  }
};

const initialState = {
  list: [],
  total: 0,
  page: 1,
  totalPages: 1,
  status: 'idle',
  error: null,
  // Single-report detail view (includes activityHistory)
  currentReport: null,
  currentReportStatus: 'idle', // idle | loading | succeeded | failed
  currentReportError: null,
};

export const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReports.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = (action.payload.reports || []).map(normalizeReport);
        state.total = action.payload.total || 0;
        state.page = action.payload.page || 1;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addReport.fulfilled, (state, action) => {
        state.list.unshift(normalizeReport(action.payload));
      })
      .addCase(updateReportStatus.fulfilled, applyStatusUpdate)
      .addCase(resubmitReport.fulfilled, applyStatusUpdate)
      .addCase(cancelReport.fulfilled, applyStatusUpdate)
      .addCase(addReportRemark.fulfilled, (state, action) => {
        const existing = state.list.find(r => r._id === action.payload.id || r.id === action.payload.id);
        if (existing) {
          existing.remarks = [...(existing.remarks || []), action.payload.remarkEntry];
        }
        if (state.currentReport && (state.currentReport._id === action.payload.id || state.currentReport.id === action.payload.id)) {
          state.currentReport.remarks = [...(state.currentReport.remarks || []), action.payload.remarkEntry];
        }
      })
      .addCase(updateReportVisibility.fulfilled, (state, action) => {
        const existing = state.list.find(r => r._id === action.payload._id || r.id === action.payload.id);
        if (existing) existing.publicVisibility = action.payload.publicVisibility;
        if (state.currentReport && (state.currentReport._id === action.payload._id || state.currentReport.id === action.payload.id)) {
          state.currentReport.publicVisibility = action.payload.publicVisibility;
        }
      })
      .addCase(fetchReportById.pending, (state) => {
        state.currentReportStatus = 'loading';
        state.currentReportError = null;
      })
      .addCase(fetchReportById.fulfilled, (state, action) => {
        state.currentReportStatus = 'succeeded';
        const { report, activityHistory } = action.payload;
        state.currentReport = { ...report, activityHistory };
        // Also update the list entry if it exists so status badges stay in sync
        const idx = state.list.findIndex(r => r._id === report._id || r.id === report.id);
        if (idx !== -1) {
          state.list[idx] = { ...state.list[idx], ...report, activityHistory };
        }
      })
      .addCase(fetchReportById.rejected, (state, action) => {
        state.currentReportStatus = 'failed';
        state.currentReportError = action.payload;
        state.currentReport = null;
      });
  }
});

export default reportsSlice.reducer;
