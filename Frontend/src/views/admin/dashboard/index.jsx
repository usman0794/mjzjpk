import React, { useEffect, useState } from "react";
import { Container, Row, Col } from "shards-react";

import PageTitle from "@/components/common/PageTitle";
import SmallStats from "@/views/users/dashboard/components/SmallStats";
import UsersByDevice from "@/views/users/dashboard/components/UsersByDevice";
import { defaultAdminStats, deriveReportsByStatusData } from "./model";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardOverview } from "@/store/slices/dashboardSlice";
import { SkeletonDashboard } from "@/components/common/Skeleton";
import { REPORT_STATUS } from "@/utils/reportUtils";

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { overview, overviewStatus } = useSelector(state => state.dashboard);
  const [showAlert, setShowAlert] = useState(true);

  useEffect(() => {
    dispatch(fetchDashboardOverview());
  }, [dispatch]);

  if (overviewStatus !== 'succeeded') {
    return (
      <Container fluid className="main-content-container px-4">
        <Row noGutters className="page-header py-4">
          <PageTitle title="Overview" subtitle="Admin Dashboard" className="text-sm-left mb-3" />
        </Row>
        <SkeletonDashboard />
      </Container>
    );
  }

  // Calculate dynamic counts from overview
  const totalUsers = overview.totalUsers || 0;
  const totalReports = overview.totalReports || 0;

  // Convert status breakdown to counts using the backend enum values as well as UI labels.
  const normalizeStatusKey = (value) => {
    if (typeof value !== 'string') return '';
    const normalized = value.trim().toLowerCase();
    // Maps both backend snake_case values and UI display labels to canonical REPORT_STATUS values.
    const map = {
      reported: REPORT_STATUS.REPORTED,
      on_hold: REPORT_STATUS.ON_HOLD,
      'on hold': REPORT_STATUS.ON_HOLD,
      in_progress: REPORT_STATUS.UNDER_REVIEW,
      'under review': REPORT_STATUS.UNDER_REVIEW,
      approved: REPORT_STATUS.APPROVED,
      rejected: REPORT_STATUS.REJECTED,
    };
    return map[normalized] || value;
  };

  let inProgressReports = 0, pendingReports = 0, approvedReports = 0, rejectedReports = 0, reportedStatusCount = 0;
  if (overview.statusBreakdown) {
    overview.statusBreakdown.forEach(s => {
      const mappedStatus = normalizeStatusKey(s._id);
      if (mappedStatus === REPORT_STATUS.REPORTED) reportedStatusCount = s.count;
      else if (mappedStatus === REPORT_STATUS.UNDER_REVIEW) inProgressReports = s.count;
      else if (mappedStatus === REPORT_STATUS.ON_HOLD) pendingReports = s.count;
      else if (mappedStatus === REPORT_STATUS.APPROVED) approvedReports = s.count;
      else if (mappedStatus === REPORT_STATUS.REJECTED) rejectedReports = s.count;
    });
  }

  // Map values to default template
  const dynamicStats = [...defaultAdminStats];
  dynamicStats[0] = { ...dynamicStats[0], value: totalUsers.toString() };
  dynamicStats[1] = { ...dynamicStats[1], value: "0" }; // Blocked users not tracked by overview natively, leave or add to backend
  dynamicStats[2] = { ...dynamicStats[2], value: reportedStatusCount.toString() };
  dynamicStats[3] = { ...dynamicStats[3], value: inProgressReports.toString() };
  dynamicStats[4] = { ...dynamicStats[4], value: pendingReports.toString() };
  dynamicStats[5] = { ...dynamicStats[5], value: approvedReports.toString() };
  dynamicStats[6] = { ...dynamicStats[6], value: rejectedReports.toString() };

  const chartData = deriveReportsByStatusData(dynamicStats);

  return (
    <Container fluid className="main-content-container px-4">
      {/* Page Header */}
      <Row noGutters className="page-header py-4">
        <PageTitle title="Overview" subtitle="Admin Dashboard" className="text-sm-left mb-3" />
      </Row>

      {/* Dashboard Content */}
      {reportedStatusCount === 0 && showAlert && (
        <Row className="mb-4">
          <Col xs="12">
            <div className="alert alert-primary alert-dismissible fade show d-flex align-items-center justify-content-between m-0 rounded shadow-sm" role="alert">
              <div className="d-flex align-items-center">
                <i className="material-icons mr-2">info</i>
                <span><strong>All Clean!</strong> There are no pending reports awaiting review.</span>
              </div>
              <button type="button" className="close" onClick={() => setShowAlert(false)} aria-label="Close" style={{ position: 'relative', top: 'auto', right: 'auto', padding: 0, margin: 0 }}>
                <span aria-hidden="true" style={{ fontSize: '1.5rem', lineHeight: 1 }}>&times;</span>
              </button>
            </div>
          </Col>
        </Row>
      )}
      <Row>
        <Col xl="9" lg="8" md="12" className="mb-4">
          <Row>
            {dynamicStats.map((stats, idx) => {
              const lgValue = idx < 4 ? "3" : "4";
              return (
                <Col lg={lgValue} md={stats.attrs.md} sm={stats.attrs.sm} className="mb-4" key={`stat-${idx}`}>
                  <SmallStats
                    id={`small-stats-${idx}`}
                    variation="1"
                    chartData={stats.datasets}
                    chartLabels={stats.chartLabels}
                    label={stats.label}
                    value={stats.value}
                    percentage={stats.percentage}
                    increase={stats.increase}
                    decrease={stats.decrease}
                  />
                </Col>
              );
            })}
          </Row>
        </Col>

        {/* Reports by Status Pie Chart */}
        <Col xl="3" lg="4" md="12" sm="12" className="mb-4">
          <UsersByDevice chartData={chartData} canvasHeight="180" wrapperClass="shadow-sm" />
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
