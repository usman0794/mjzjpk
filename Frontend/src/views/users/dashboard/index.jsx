import React from "react";
import PropTypes from "prop-types";
import { Container, Row, Col } from "shards-react";

import PageTitle from "@/components/common/PageTitle";
import SmallStats from "@/views/users/dashboard/components/SmallStats";
import UsersByDevice from "@/views/users/dashboard/components/UsersByDevice";
import { useUserDashboard } from "@/store/hooks/useUserDashboard";
import { SkeletonDashboard } from "@/components/common/Skeleton";

const Dashboard = ({ smallStats: smallStatsOverride }) => {
  const { firstRowStats, secondRowStats, usersByDeviceChartData, isLoaded } = useUserDashboard(
    smallStatsOverride ? { smallStats: smallStatsOverride } : undefined
  );

  return (
    <Container fluid className="main-content-container px-4">
      {/* Page Header */}
      <Row noGutters className="page-header py-4">
        <PageTitle title="Overview" subtitle="Dashboard" className="text-sm-left mb-3" />
      </Row>

      {!isLoaded ? (
        <div className="p-4">
          <SkeletonDashboard />
        </div>
      ) : (
        <Row>
        {/* Small Stats Blocks */}
        <Col lg="9" className="mb-4">
          <Row>
            {firstRowStats.map((stats, idx) => (
              <Col xs="12" md="6" className="col-lg mb-4" key={idx}>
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
            ))}
          </Row>
          <Row>
            {secondRowStats.map((stats, idx) => (
              <Col xs="12" md="6" className="col-lg mb-4" key={idx + firstRowStats.length}>
                <SmallStats
                  id={`small-stats-${idx + firstRowStats.length}`}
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
            ))}
          </Row>
        </Col>

        {/* Users by Device */}
        <Col lg="3" md="6" sm="12" className="mb-4">
          <UsersByDevice chartData={usersByDeviceChartData} />
        </Col>
      </Row>
      )}
    </Container>
  );
};

Dashboard.propTypes = {
  /**
   * The small stats dataset.
   */
  smallStats: PropTypes.array
};

export default Dashboard;
