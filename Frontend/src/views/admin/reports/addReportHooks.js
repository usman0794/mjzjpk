import { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addReport } from '@/store/slices/reportsSlice';

// Returns platform options from Redux store (same store used by user-side form)
export function usePlatformOptions() {
  const { list } = useSelector(state => state.platforms);
  return useMemo(() => {
    return list
      .filter(p => String(p.status).toLowerCase() === 'active')
      .map(p => ({ value: p.id || p._id, label: p.name }));
  }, [list]);
}

// Returns incident type options from Redux store
export function useIncidentTypeOptions() {
  const { list } = useSelector(state => state.incidentTypes);
  return useMemo(() => {
    return list
      .filter(t => String(t.status).toLowerCase() === 'active')
      .map(t => ({ value: t._id || t.id, label: t.name }));
  }, [list]);
}

export function useAddReport() {
  const dispatch = useDispatch();
  const [submitted, setSubmitted] = useState(false);

  const submitReport = async (vals) => {
    const formData = new FormData();

    // --- Reporter info ---
    // Admin is logging a report on behalf of someone else.
    // reporterName is required by the model; use a meaningful default.
    formData.append('reporterName', vals.reporterName || 'Admin Entry');
    // reporterEmail is REQUIRED by createReportValidator
    formData.append('reporterEmail', vals.reporterEmail || 'admin@mjzj.pk');
    // reporterPhone is REQUIRED by createReportValidator (international format)
    formData.append('reporterPhone', vals.reporterPhone || '+920000000000');

    // --- Scammer info ---
    if (vals.scammerName) formData.append('scammerName', vals.scammerName);

    // --- Platform: must be a MongoDB ObjectId string ---
    formData.append('platform', vals.platform);

    // --- Incident type: must be a MongoDB ObjectId string ---
    formData.append('incidentType', vals.incidentType);

    // --- incidentDate: REQUIRED by createReportValidator (ISO8601) ---
    const dateToSend = vals.incidentDate
      ? new Date(vals.incidentDate).toISOString()
      : new Date().toISOString();
    formData.append('incidentDate', dateToSend);

    formData.append('description', vals.description);

    // Admin-created reports are hidden by default
    formData.append('publicVisibility', 'hidden');

    try {
      await dispatch(addReport(formData)).unwrap();
      setSubmitted(true);
    } catch (e) {
      // Propagate so the form can show the error
      throw e;
    }
  };

  const resetSubmitted = () => setSubmitted(false);

  return { submitted, submitReport, resetSubmitted };
}
