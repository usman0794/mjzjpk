import { useSelector, useDispatch } from 'react-redux';
import { fetchReports, addReport, updateReportStatus, resubmitReport, cancelReport, addReportRemark, updateReportVisibility } from '@/store/slices/reportsSlice';
import { useEffect, useState } from 'react';
import { useAuth } from '@/store/hooks/useAuth';

export function useSharedReports() {
  const dispatch = useDispatch();
  const reports = useSelector(state => state.reports.list);
  const status = useSelector(state => state.reports.status);

  const { isAuthenticated } = useAuth(); // We need to import useAuth

  useEffect(() => {
    if (status === 'idle' && isAuthenticated) {
      dispatch(fetchReports({ limit: 1000 }));
    }
  }, [status, dispatch, isAuthenticated]);

  const normalizedReports = (reports || []).map((report) => ({
    ...report,
    status: typeof report?.status === 'string' ? report.status : report?.status || 'reported'
  }));

  return {
    reports: normalizedReports,
    addReport: (data) => {
      // Returns the dispatch promise so callers can `await` it and check `.unwrap()` or `.match()`
      return dispatch(addReport(data));
    },
    updateReportStatus: (id, newStatus, options = {}) => dispatch(updateReportStatus({ id, newStatus, ...options })),
    resubmitReport: (id) => dispatch(resubmitReport({ id })),
    cancelReport: (id, reason) => dispatch(cancelReport({ id, reason })),
    addReportRemark: (id, authorName, message) => dispatch(addReportRemark({ id, authorName, message })),
    updateReportVisibility: (id, publicVisibility) => dispatch(updateReportVisibility({ id, publicVisibility })),
    getReportById: (id) => normalizedReports.find(r => r.id === id || r._id === id) || null,
    isLoaded: status === 'succeeded',
    isError: status === 'failed',
  };
}

export function useReportsFilter({ initialStatus = "All Status", reports: explicitReports } = {}) {
  const [activeStatus, setActiveStatus] = useState(initialStatus);
  const sharedState = useSharedReports();

  // If a parent component fetches its own reports (e.g. an admin page), use those.
  // Otherwise, fallback to the shared user reports from the hook.
  const reports = explicitReports || sharedState.reports;

  const filteredReports =
    activeStatus === "All Status" || activeStatus === "All"
      ? reports
      : reports.filter(report => report.status === activeStatus);

  return {
    reports,
    filteredReports,
    activeStatus,
    setActiveStatus
  };
}
