import { defaultSmallStats, deriveUsersByDeviceChartData } from "@/views/users/dashboard/model";
import { useAuth } from "@/store/hooks/useAuth";
import { useSharedReports } from "@/store/hooks/useSharedReports";
import { REPORT_STATUS } from "@/utils/reportUtils";

export function useUserDashboard({ smallStats: providedStats } = {}) {
  const { user } = useAuth();
  const { reports, isLoaded } = useSharedReports();

  let finalStats = providedStats;

  if (!providedStats) {
    const userReports = reports.filter((report) => {
      const ownerId = report?.submittedBy?.id || report?.submittedBy?._id || report?.submittedBy || report?.reporterId;
      return ownerId && String(ownerId) === String(user?.id || user?._id || "");
    });

    const totalReports = userReports.length;
    const reportedCount = userReports.filter(r => r.status === REPORT_STATUS.REPORTED).length;
    const inProgressReports = userReports.filter(r => r.status === REPORT_STATUS.UNDER_REVIEW).length;
    const pendingReports = userReports.filter(r => r.status === REPORT_STATUS.ON_HOLD).length;
    const approvedReports = userReports.filter(r => r.status === REPORT_STATUS.APPROVED).length;
    const rejectedReports = userReports.filter(r => r.status === REPORT_STATUS.REJECTED).length;

    finalStats = [...defaultSmallStats];
    finalStats[0] = { ...finalStats[0], value: reportedCount.toString() };
    finalStats[1] = { ...finalStats[1], value: inProgressReports.toString() };
    finalStats[2] = { ...finalStats[2], value: pendingReports.toString() };
    finalStats[3] = { ...finalStats[3], value: approvedReports.toString() };
    finalStats[4] = { ...finalStats[4], value: rejectedReports.toString() };
  }

  const firstRowStats = finalStats.slice(0, 3);
  const secondRowStats = finalStats.slice(3);

  return {
    smallStats: finalStats,
    firstRowStats,
    secondRowStats,
    usersByDeviceChartData: deriveUsersByDeviceChartData(finalStats),
    isLoaded
  };
}
