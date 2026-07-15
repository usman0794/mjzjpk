import React from "react";
import { Container, Row, Col } from "shards-react";

import MyReportsTable from "@/views/users/report/components/MyReportsTable";
import { useSharedReports } from "@/store/hooks/useSharedReports";
import { useAuth } from "@/store/hooks/useAuth";
import { SkeletonTable } from "@/components/common/Skeleton";

const MyReports = () => {
  const { reports, isLoaded } = useSharedReports();
  const { user } = useAuth();

  const userReports = reports.filter((report) => {
    const ownerId = report?.submittedBy?.id || report?.submittedBy?._id || report?.submittedBy || report?.reporterId;
    return ownerId && String(ownerId) === String(user?.id || user?._id || "");
  });

  return (
    <Container fluid className="main-content-container px-4">
      {/* Header handled inside MyReportsTable */}
      <Row className="my-reports-panel-row">
        <Col lg="12" md="12" className="mx-auto mb-4">
          {!isLoaded ? (
            <>
              {/* Header Area exactly matching MyReportsTable to prevent layout shift */}
              <Row className="mb-4 pt-4 align-items-center">
                <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
                  <h3 className="mb-0 my-reports-table__title">My Reports</h3>
                  <span className="text-muted my-reports-table__subtitle">Manage and track the status of your submitted scam reports</span>
                </Col>
              </Row>
              <SkeletonTable rows={5} columns={6} />
            </>
          ) : (
            <MyReportsTable
              reports={userReports}
            />
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default MyReports;




