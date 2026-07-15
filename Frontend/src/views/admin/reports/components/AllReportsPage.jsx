import React, { useEffect } from "react";
import { Container, Row, Col } from "shards-react";
import { useParams, useNavigate } from "react-router-dom";

import { useAdminReports } from "@/store/hooks/useAdminReports";
import { useSharedReports } from "@/store/hooks/useSharedReports";
import { useToast } from "@/store/hooks/useToast";
import AllReportsTable from "@/views/admin/reports/components/AllReportsTable";
import { SkeletonTable } from "@/components/common/Skeleton";
import { REPORT_STATUS } from "@/utils/reportUtils";

const AllReportsPage = () => {
  const { status } = useParams();
  const navigate = useNavigate();
  const { reports, filteredReports, activeStatus, setActiveStatus, isLoaded } = useAdminReports();
  const { updateReportVisibility } = useSharedReports();
  const { showSuccess, showError, Toast } = useToast();

  const handleToggleVisibility = async (report) => {
    const next = report.publicVisibility === "public" ? "hidden" : "public";
    try {
      await updateReportVisibility(report._id || report.id, next).unwrap();
      showSuccess(next === "public" ? "Report is now public." : "Report is now hidden.");
    } catch (err) {
      showError(err || "Failed to update visibility.");
    }
  };

  useEffect(() => {
    if (status) {
      const map = {
        'reported': REPORT_STATUS.REPORTED,
        'under-review': REPORT_STATUS.UNDER_REVIEW,
        'on-hold': REPORT_STATUS.ON_HOLD,
        'approved': REPORT_STATUS.APPROVED,
        'rejected': REPORT_STATUS.REJECTED
      };
      const mapped = map[status.toLowerCase()];
      if (mapped) {
        setActiveStatus(mapped);
      }
    } else {
      setActiveStatus("All Status");
    }
  }, [status, setActiveStatus]);

  const handleStatusChange = (newStatus) => {
    if (newStatus === "All Status") {
      navigate('/admin/reports');
    } else {
      const reverseMap = {
        [REPORT_STATUS.REPORTED]: 'reported',
        [REPORT_STATUS.UNDER_REVIEW]: 'under-review',
        [REPORT_STATUS.ON_HOLD]: 'on-hold',
        [REPORT_STATUS.APPROVED]: 'approved',
        [REPORT_STATUS.REJECTED]: 'rejected'
      };
      navigate(`/admin/reports/${reverseMap[newStatus]}`);
    }
  };

  return (
    <Container fluid className="main-content-container px-4">
      {Toast && <div className="mb-2 mt-3">{Toast}</div>}
      {!isLoaded ? (
        <>
          {/* Header Area exactly matching AllReportsTable to prevent layout shift */}
          <Row className="mb-4 pt-4 align-items-center">
            <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
              <h3 className="mb-0 my-reports-table__title">All Reports</h3>
              <span className="text-muted my-reports-table__subtitle">Every scam report submitted across all users</span>
            </Col>
          </Row>
          <SkeletonTable rows={5} columns={6} />
        </>
      ) : (
        <AllReportsTable
          reports={reports}
          filteredReports={filteredReports}
          activeStatus={activeStatus}
          onStatusChange={handleStatusChange}
          onToggleVisibility={handleToggleVisibility}
        />
      )}
    </Container>
  );
};

export default AllReportsPage;
