import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import ReactDOM from "react-dom";
import {
  Card,
  CardBody,
  Button,
  FormSelect,
  Badge,
  Row,
  Col
} from "shards-react";

import { useReportsFilter } from "@/store/hooks/useSharedReports";
import { getBadgeTheme, getPortalTheme, REPORT_STATUS_OPTIONS } from "@/utils/reportUtils";



// ---------------------------------------------------------------------------
// MyReportsTable
// ---------------------------------------------------------------------------
const MyReportsTable = ({ reports }) => {
  const { filteredReports, activeStatus, setActiveStatus } = useReportsFilter({ reports });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentReports = filteredReports.slice(startIndex, startIndex + itemsPerPage);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeStatus]);

  return (
    <div>
      {/* Header Area */}
      <Row className="mb-4 pt-4 align-items-center">
        <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
          <h3 className="mb-0 my-reports-table__title">My Reports</h3>
          <span className="text-muted my-reports-table__subtitle">All scam reports you have submitted</span>
        </Col>
        <Col xs="12" md="6" className="d-flex justify-content-md-end justify-content-center align-items-center">
          <FormSelect
            className="mr-3 my-reports-table__status-select"
            value={activeStatus}
            onChange={(e) => setActiveStatus(e.target.value)}
          >
            <option value="All Status">All Status</option>
            {REPORT_STATUS_OPTIONS.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </FormSelect>
          <Button tag={Link} to="/add-report" theme="primary" className="d-flex align-items-center text-nowrap text-white text-decoration-none">
            <i className="material-icons mr-1">add</i> Create New Report
          </Button>
        </Col>
      </Row>

      <Card small className="mb-4">
        <CardBody className="p-0 pb-3">
          {/* Desktop Table Layout */}
          <div className="table-responsive d-none d-lg-block">
            <table className="table mb-0 table-hover text-nowrap">
              <thead className="bg-light">
                <tr>
                  <th scope="col" className="border-0 text-center">Report ID</th>
                  <th scope="col" className="border-0 text-center">Scammer Info</th>
                  <th scope="col" className="border-0 text-center">Type</th>
                  <th scope="col" className="border-0 text-center">Portal</th>
                  <th scope="col" className="border-0 text-center">Status</th>
                  <th scope="col" className="border-0 text-center">Date Submitted</th>
                  <th scope="col" className="border-0 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentReports.map((report) => (
                  <tr key={report.id}>
                    <td className="font-weight-bold align-middle text-center my-reports-table__cell-fiord-blue">{report.reportId}</td>
                    <td className="align-middle text-center">
                      <div className="font-weight-bold my-reports-table__cell-fiord-blue">{report.scammerName}</div>
                      <div className="text-muted small">{report.scammerPhone}</div>
                    </td>
                    <td className="align-middle text-center">
                      <Badge theme="light" className="text-primary">{report.type}</Badge>
                    </td>
                    <td className="align-middle text-center my-reports-table__cell-fiord-blue">{report.portal}</td>
                    <td className="align-middle text-center">
                      <Badge theme={getBadgeTheme(report.status)} pill>{report.status}</Badge>
                    </td>
                    <td className="align-middle text-center">
                      <div className="font-weight-bold my-reports-table__cell-fiord-blue">{report.date}</div>
                      <div className="text-muted small">{report.time}</div>
                    </td>
                    <td className="text-center align-middle">
                      <div className="d-flex justify-content-center align-items-center">
                        <Link to={`/report-details/${report.id}`}>
                          <Button outline theme="primary" size="sm">
                            View
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredReports.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      No reports found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="d-lg-none p-3">
            {currentReports.map((report) => (
              <Card className="mb-3 p-3 shadow-sm" key={report.id}>
                <Link to={`/report-details/${report.id}`} className="text-decoration-none text-dark">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div className="d-flex align-items-center">
                      <div
                        className={`text-white d-flex align-items-center justify-content-center rounded-circle mr-3 font-weight-bold bg-${getPortalTheme(report.portalInitial)} my-reports-table__portal-avatar`}
                      >
                        {(report.portalInitial || 'o').toUpperCase()}
                      </div>
                      <div>
                        <h6 className="m-0 font-weight-bold text-dark">{report.scammerName || "-"}</h6>
                        {report.scammerPhone && (
                          <span className="text-muted small">{report.scammerPhone}</span>
                        )}
                      </div>
                    </div>
                    <i className="material-icons text-muted">chevron_right</i>
                  </div>
                  <div className="ml-5 pl-2 mt-1">
                    <div className="d-flex align-items-center flex-wrap" style={{ gap: "6px" }}>
                      <Badge theme={getBadgeTheme(report.status)} pill className="mb-0 d-inline-block">{report.status}</Badge>
                      {report.portal && (
                        <Badge theme="light" className="text-secondary mb-0 d-inline-block">{report.portal}</Badge>
                      )}
                      {report.type && (
                        <Badge theme="light" className="text-primary mb-0 d-inline-block">{report.type}</Badge>
                      )}
                    </div>
                    {report.reportId && (
                      <div className="text-muted small font-weight-bold mt-2">{report.reportId}</div>
                    )}
                    <span className="text-muted small d-block mt-1">{report.date}</span>
                  </div>
                </Link>
              </Card>
            ))}
            {filteredReports.length === 0 && (
              <p className="text-center text-muted py-4 mb-0">No reports found.</p>
            )}
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 border-top">
              <span className="text-muted small">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredReports.length)} of {filteredReports.length} reports
              </span>
              <nav aria-label="Table pagination">
                <ul className="pagination mb-0">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                      <i className="material-icons">chevron_left</i>
                    </Button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                      <Button
                        theme={currentPage === i + 1 ? "primary" : "white"}
                        size="sm"
                        className="page-link px-3 py-1"
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </Button>
                    </li>
                  ))}
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                      <i className="material-icons">chevron_right</i>
                    </Button>
                  </li>
                </ul>
              </nav>
            </div>
          )}

          {totalPages <= 1 && filteredReports.length > 0 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-2 border-top">
              <span className="text-muted small">Showing {filteredReports.length} of {reports.length} reports</span>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

MyReportsTable.propTypes = {
  reports: PropTypes.array.isRequired
};

export default MyReportsTable;
