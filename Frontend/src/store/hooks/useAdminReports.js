import { useState, useMemo } from "react";
import { useSharedReports } from "@/store/hooks/useSharedReports";

export function useAdminReports() {
  const { reports, updateReportStatus, getReportById, isLoaded } = useSharedReports();
  const [activeStatus, setActiveStatus] = useState("All Status");

  const filteredReports = useMemo(() => (
    activeStatus === "All Status"
      ? reports
      : reports.filter(report => report.status === activeStatus)
  ), [reports, activeStatus]);

  return {
    reports,
    filteredReports,
    activeStatus,
    setActiveStatus,
    updateReportStatus,
    getReportById,
    isLoaded
  };
}
