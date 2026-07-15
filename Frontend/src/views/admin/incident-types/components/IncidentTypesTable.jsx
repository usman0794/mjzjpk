
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Card, CardBody, Button, Badge, Row, Col } from 'shards-react';

const S = {
  tdWrap:  { maxWidth: 220 },
  pointer: { cursor: 'pointer' },
  small:   { fontSize: 11 },
};

const IncidentTypesTable = ({ types, onAdd, onEdit, onDelete, onToggleStatus }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const totalPages = Math.ceil(types.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTypes = types.slice(startIndex, startIndex + itemsPerPage);
  const isActive = (s) => String(s).toLowerCase() === 'active';
  const getRoleName = (type) => {
    if (!type.roleId) return '—';
    if (typeof type.roleId === 'object') return type.roleId.name || '—';
    return '—';
  };

  return (
    <div>
      <Row className="mb-4 pt-4 align-items-center">
        <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
          <h3 className="mb-0 my-reports-table__title">Scam Categories</h3>
          <span className="text-muted my-reports-table__subtitle">Categories assigned to Report Roles</span>
        </Col>
        <Col xs="12" md="6" className="d-flex justify-content-md-end justify-content-center">
          <Button theme="primary" className="d-flex align-items-center text-nowrap" onClick={onAdd}>
            <i className="material-icons mr-1">add</i> Add Scam Category
          </Button>
        </Col>
      </Row>
      <Card small className="mb-4">
        <CardBody className="p-0 pb-3">
          <div className="table-responsive d-none d-lg-block">
            <table className="table mb-0 table-hover text-nowrap">
              <thead className="bg-light">
                <tr>
                  <th scope="col" className="border-0 text-center">Category Name</th>
                  <th scope="col" className="border-0 text-center">Report Role</th>
                  <th scope="col" className="border-0 text-center">Description</th>
                  <th scope="col" className="border-0 text-center">Status</th>
                  <th scope="col" className="border-0 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentTypes.map((type) => (
                  <tr key={type.id}>
                    <td className="font-weight-bold align-middle text-center my-reports-table__cell-fiord-blue">{type.name}</td>
                    <td className="align-middle text-center">
                      <Badge theme="primary" pill className="px-2 py-1">{getRoleName(type)}</Badge>
                    </td>
                    <td className="align-middle text-center text-wrap" style={S.tdWrap}>
                      <span className="text-muted">{type.description || '—'}</span>
                    </td>
                    <td className="align-middle text-center">
                      <Badge
                        theme={isActive(type.status) ? 'soft-success' : 'soft-danger'}
                        pill
                        className="incident-types__status-badge px-2 py-1"
                      >
                        {isActive(type.status) ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="text-center align-middle">
                      <div className="d-flex justify-content-center">
                        <Button outline theme="info" size="sm" className="mr-2" onClick={() => onEdit(type.id)}>Edit</Button>
                        <Button outline theme="danger" size="sm" onClick={() => onDelete(type.id)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {types.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted py-4">No scam categories yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="d-lg-none p-3">
            {currentTypes.map((type) => (
              <Card className="mb-3 p-3 shadow-sm" key={type.id}>
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <div>
                    <h6 className="m-0 font-weight-bold">{type.name}</h6>
                  <Badge theme="primary" pill className="mt-1 px-2 py-1">{getRoleName(type)}</Badge>
                  </div>
                  <Badge
                    theme={isActive(type.status) ? 'soft-success' : 'soft-danger'}
                    pill
                    className="incident-types__status-badge px-2 py-1"
                  >
                    {isActive(type.status) ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="text-muted small mb-2">{type.description || '—'}</p>
                <div className="d-flex justify-content-end mt-2 pt-3 border-top">
                  <Button outline theme="info" size="sm" className="mr-2" onClick={() => onEdit(type.id)}>Edit</Button>
                  <Button outline theme="danger" size="sm" onClick={() => onDelete(type.id)}>Delete</Button>
                </div>
              </Card>
            ))}
            {types.length === 0 && <p className="text-center text-muted py-4 mb-0">No scam categories yet.</p>}
          </div>
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 border-top">
              <span className="text-muted small">
                Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, types.length)} of {types.length}
              </span>
              <nav><ul className="pagination mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <Button theme="white" size="sm" outline className="page-link" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                    <i className="material-icons">chevron_left</i>
                  </Button>
                </li>
                {[...Array(totalPages)].map((_, i) => (
                  <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                    <Button theme={currentPage === i + 1 ? 'primary' : 'white'} size="sm" className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</Button>
                  </li>
                ))}
                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <Button theme="white" size="sm" outline className="page-link" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                    <i className="material-icons">chevron_right</i>
                  </Button>
                </li>
              </ul></nav>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

IncidentTypesTable.propTypes = {
  types: PropTypes.array.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleStatus: PropTypes.func.isRequired,
};

export default IncidentTypesTable;
