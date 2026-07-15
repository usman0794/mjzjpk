import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardBody,
  Button,
  Badge,
  Row,
  Col
} from "shards-react";

const PlatformsTable = ({ platforms, onAdd, onEdit, onDelete, onToggleStatus, onManageFields }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const totalPages = Math.ceil(platforms.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentPlatforms = platforms.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div>
      {/* Header Area */}
      <Row className="mb-4 pt-4 align-items-center">
        <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
          <h3 className="mb-0 my-reports-table__title">Platforms Management</h3>
          <span className="text-muted my-reports-table__subtitle">Manage the platforms available in the report form and their dynamic fields</span>
        </Col>
        <Col xs="12" md="6" className="d-flex justify-content-md-end justify-content-center align-items-center">
          <Button theme="primary" className="d-flex align-items-center text-nowrap" onClick={onAdd}>
            <i className="material-icons mr-1">add</i> Add Platform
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
                  <th scope="col" className="border-0 text-center">Platform</th>
                  <th scope="col" className="border-0 text-center">Description</th>
                  <th scope="col" className="border-0 text-center">Added Date</th>
                  <th scope="col" className="border-0 text-center">Status</th>
                  <th scope="col" className="border-0 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPlatforms.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No platforms found. Click "Add Platform" to create one.
                    </td>
                  </tr>
                ) : (
                  currentPlatforms.map((platform) => (
                    <tr key={platform.id}>
                      <td className="font-weight-bold align-middle text-center my-reports-table__cell-fiord-blue">
                        <div className="d-flex align-items-center justify-content-center">
                          {platform.icon && (
                            <i className="material-icons mr-2 text-muted" style={{ fontSize: '18px' }}>{platform.icon}</i>
                          )}
                          {platform.name}
                        </div>
                      </td>
                      <td className="align-middle text-center text-wrap" style={{ maxWidth: "360px", whiteSpace: "normal" }}>
                        <span className="text-muted">{platform.description || "—"}</span>
                      </td>
                      <td className="align-middle text-center text-muted">
                        {platform.createdAt ? new Date(platform.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="align-middle text-center">
                        <Badge
                          theme={platform.status === "Active" ? "soft-success" : "soft-danger"}
                          pill
                          className="incident-types__status-badge px-2 py-1"
                        >
                          {platform.status}
                        </Badge>
                      </td>
                      <td className="text-center align-middle">
                        <div className="d-flex justify-content-center align-items-center">
                          <Button outline theme="info" size="sm" className="mr-2" onClick={() => onManageFields(platform.id)}>
                            Manage Fields
                          </Button>
                          <Button outline theme="primary" size="sm" className="mr-2" onClick={() => onEdit(platform.id)}>
                            Edit
                          </Button>
                          <Button outline theme="danger" size="sm" onClick={() => onDelete(platform.id)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="d-lg-none p-3">
            {currentPlatforms.map((platform) => (
              <Card className="mb-3 p-3 shadow-sm" key={platform.id}>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div className="d-flex align-items-center">
                    {platform.icon && <i className="material-icons mr-2 text-muted">{platform.icon}</i>}
                    <div>
                      <h6 className="m-0 font-weight-bold text-dark">{platform.name}</h6>
                      <span className="text-muted">{platform.description || "—"}</span>
                    </div>
                  </div>
                  <Badge
                    theme={platform.status === "Active" ? "soft-success" : "soft-danger"}
                    pill
                    className="incident-types__status-badge px-2 py-1"
                  >
                    {platform.status}
                  </Badge>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                  <span className="text-muted">Added: {platform.createdAt ? new Date(platform.createdAt).toLocaleDateString() : "—"}</span>
                  <div>
                    <Button outline theme="info" size="sm" className="mr-1" onClick={() => onManageFields(platform.id)}>Fields</Button>
                    <Button outline theme="primary" size="sm" className="mr-1" onClick={() => onEdit(platform.id)}>Edit</Button>
                    <Button outline theme="danger" size="sm" onClick={() => onDelete(platform.id)}>Delete</Button>
                  </div>
                </div>
              </Card>
            ))}
            {currentPlatforms.length === 0 && (
              <p className="text-center text-muted py-4 mb-0">
                No platforms yet. Tap "Add Platform" above to create one.
              </p>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 border-top">
              <span className="text-muted small">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, platforms.length)} of {platforms.length} platforms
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
        </CardBody>
      </Card>
    </div>
  );
};

PlatformsTable.propTypes = {
  platforms: PropTypes.array.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
  onManageFields: PropTypes.func.isRequired
};

export default PlatformsTable;
