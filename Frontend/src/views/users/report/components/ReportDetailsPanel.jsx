import React, { useState } from "react";
import PropTypes from "prop-types";
import { Card, CardBody, Button, Row, Col } from "shards-react";

import { useNavigate, Link } from "react-router-dom";
import { useSharedReports } from "@/store/hooks/useSharedReports";
import { useAuth } from "@/store/hooks/useAuth";
import { REPORT_STATUS } from "@/utils/reportUtils";
import { CancelReportModal } from "@/views/users/report/components";
import { config } from "@/config/env";

// formValues comes straight from a dynamic backend form and may contain
// populated reference objects ({_id, name}) instead of primitives -- never
// render those directly, or React throws "Objects are not valid as a child".
const renderFieldValue = (value) => {
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (value && typeof value === "object") {
    return value.name ?? value.title ?? value.label ?? "-";
  }
  return value || "-";
};

const getPortalTheme = (portalInitial) => {
  switch (portalInitial?.toLowerCase()) {
    case 'f': return "primary";
    case 't': return "info";
    case 'w': return "success";
    case 'p': return "primary";
    default: return "secondary";
  }
};

// Once a report is approved or rejected, it can no longer be edited.
const isEditLocked = (status) =>
  status === REPORT_STATUS.APPROVED || status === REPORT_STATUS.REJECTED;

// Business rules (final, confirmed):
// - Resubmit is available only while the report is On Hold.
// - Cancel/Close is available only while In Progress, or already Rejected.
const canResubmit = (status) => status === REPORT_STATUS.ON_HOLD;
const canCancel = (status) => status === REPORT_STATUS.UNDER_REVIEW || status === REPORT_STATUS.REJECTED;

const getImageUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/')) return `${config.API_BASE_URL}${url}`;
  return `${config.API_BASE_URL}/${url}`;
};

const ReportDetailsPanel = ({ report, isAdmin = false, onEditClick }) => {
  const navigate = useNavigate();
  const { cancelReport, resubmitReport, addReportRemark } = useSharedReports();
  const { user } = useAuth();
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [reportImageFailures, setReportImageFailures] = useState({});
  const [scammerDpFailed, setScammerDpFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (report.scammer?.url) {
      navigator.clipboard.writeText(report.scammer.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const editLocked = isEditLocked(report.status);
  const showResubmit = canResubmit(report.status);
  const showCancel = canCancel(report.status);

  const handleConfirmCancel = async (reason) => {
    await cancelReport(report.id, reason);
    setCancelModalOpen(false);
    navigate("/my-reports");
  };

  const handleResubmit = async () => {
    await resubmitReport(report.id);
  };

  const handleAddRemark = (message) => {
    return addReportRemark(report.id, user?.name || "You", message);
  };

  const customFields = report.formValues ? Object.entries(report.formValues).filter(([key]) => !['fullName', 'email', 'phone', 'scammerLink', 'dateOfIncident', 'description', 'platform', 'role', 'typeOfIncident', 'scammerName', 'scammerRole', 'scammerPhone'].includes(key)) : [];

  // Show scammer name initials (e.g. "Scammer Bhai" → "SB") in the avatar fallback
  const getNameInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <Card small className="mb-4 shadow-sm border-0 h-100 report-details-panel">
      <CardBody className="p-4">
        {/* Header / Profile Section */}
        <div className="d-flex align-items-start mb-4">
          {/* Scammer DP / Avatar — shows name initials if no DP */}
          <div
            className={`text-white d-flex align-items-center justify-content-center rounded-circle mr-3 font-weight-bold report-details-panel__avatar overflow-hidden flex-shrink-0 ${!report.scammer.dp || scammerDpFailed ? `bg-${getPortalTheme(report.scammer.portalInitial)}` : ''}`}
            style={{ minWidth: 52, minHeight: 52, fontSize: '1rem', letterSpacing: '0.5px' }}
          >
            {report.scammer.dp && !scammerDpFailed ? (
              <img
                src={getImageUrl(report.scammer.dp)}
                alt="Scammer DP"
                className="w-100 h-100"
                style={{ objectFit: 'cover', borderRadius: '50%' }}
                onError={() => setScammerDpFailed(true)}
              />
            ) : (
              getNameInitials(report.scammer.url)
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h5 className="m-0 font-weight-bold text-dark d-flex align-items-center flex-wrap" style={{ gap: '4px' }}>
              {report.scammer.url}
              <i 
                className={`material-icons ml-1 report-details-panel__copy-icon ${copied ? 'text-success' : 'text-muted'}`} 
                style={{ fontSize: '18px', cursor: 'pointer' }}
                onClick={handleCopy}
                title="Copy to clipboard"
              >
                {copied ? 'check' : 'content_copy'}
              </i>
            </h5>

            {/* Styled tag row */}
            <div className="d-flex flex-wrap align-items-center mt-2" style={{ gap: '6px' }}>
              {report.scammer.portal && (
                <span
                  className="d-inline-flex align-items-center px-2 py-1 rounded-pill font-weight-bold"
                  style={{ fontSize: '0.72rem', background: '#e8f0fe', color: '#1a73e8', border: '1px solid #c5d8fb' }}
                >
                  <i className="material-icons mr-1" style={{ fontSize: '11px' }}>devices</i>
                  {report.scammer.portal}
                </span>
              )}
              {report.scammer.type && (
                <span
                  className="d-inline-flex align-items-center px-2 py-1 rounded-pill font-weight-bold"
                  style={{ fontSize: '0.72rem', background: '#f1f3f4', color: '#3c4043', border: '1px solid #dadce0' }}
                >
                  <i className="material-icons mr-1" style={{ fontSize: '11px' }}>person</i>
                  {report.scammer.type}
                </span>
              )}
              {report.incidentType && (
                <span
                  className="d-inline-flex align-items-center px-2 py-1 rounded-pill font-weight-bold"
                  style={{ fontSize: '0.72rem', background: '#fce8e6', color: '#c5221f', border: '1px solid #f5c6c5' }}
                >
                  <i className="material-icons mr-1" style={{ fontSize: '11px' }}>warning</i>
                  {report.incidentType}
                </span>
              )}
            </div>

            {/* Phone on its own line */}
            {report.scammer.phone && (
              <div className="d-flex align-items-center mt-2 text-muted" style={{ fontSize: '0.8rem' }}>
                <i className="material-icons mr-1" style={{ fontSize: '13px' }}>phone</i>
                {report.scammer.phone}
              </div>
            )}
          </div>
        </div>

        <div className="border-bottom mb-4"></div>

        {/* Description Section */}
        <div className="mb-4">
          <h6 className="font-weight-bold text-dark mb-2">Description</h6>
          <p className="text-muted m-0 report-details-panel__description">{report.description || "He took money and did not deliver products. Not responding."}</p>
        </div>


        {/* Details Grid Section */}
        <Row className="mb-4">
          {/* Scam Date */}
          <Col md="6" sm="12" className="mb-3 mb-md-0 d-flex align-items-center">
            <div className="rounded bg-light text-primary d-flex align-items-center justify-content-center mr-3 report-details-panel__detail-icon-wrap">
              <i className="material-icons report-details-panel__detail-icon">calendar_today</i>
            </div>
            <div>
              <div className="text-muted small">Scam Date</div>
              <div className="font-weight-bold text-dark">{report.incidentDate || "09 July 2025"}</div>
            </div>
          </Col>
          {/* Reporter Contact */}
          <Col md="6" sm="12" className="d-flex align-items-center border-left-md">
            <div className="rounded bg-light text-primary d-flex align-items-center justify-content-center mr-3 report-details-panel__detail-icon-wrap">
              <i className="material-icons report-details-panel__detail-icon">person_outline</i>
            </div>
            <div>
              <div className="text-muted small">Reporter Contact</div>
              <div className="font-weight-bold text-dark">{report.formValues?.fullName || report.reporter?.name || "—"}</div>
              <div className="text-muted" style={{ fontSize: '0.82rem' }}>{report.formValues?.phone || report.reporter?.number || ""}</div>
              {isAdmin && report.reporter?.id && (
                <Link to={`/admin/user/${report.reporter.id}`} className="text-primary small mt-1 d-inline-flex align-items-center font-weight-bold" style={{ textDecoration: 'none' }}>
                  <i className="material-icons mr-1" style={{ fontSize: '14px' }}>visibility</i> View Profile
                </Link>
              )}
            </div>
          </Col>
        </Row>

        {/* Full Form Values */}
        {report.formValues && (
          <div
            className="mb-4 rounded"
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              overflow: 'hidden',
              background: '#fff'
            }}
          >
            {/* Header */}
            <div
              className="px-3 py-2 d-flex align-items-center"
              style={{
                background: 'linear-gradient(90deg, #f8faff 0%, #f1f5ff 100%)',
                borderBottom: '1px solid #e2e8f0'
              }}
            >
              <i className="material-icons mr-2 text-primary" style={{ fontSize: '17px' }}>assignment</i>
              <span className="font-weight-bold text-dark" style={{ fontSize: '0.88rem' }}>Submitted Form Details</span>
            </div>

            <div className="p-3">
              {/* === Reporter Information === */}
              <div className="mb-3">
                <div
                  className="mb-2 px-2 py-1 rounded d-inline-flex align-items-center"
                  style={{ background: '#eef4ff', color: '#1a73e8', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}
                >
                  <i className="material-icons mr-1" style={{ fontSize: '11px' }}>person</i>
                  Reporter Information
                </div>
                <Row>
                  <Col md="6" className="mb-2">
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>Reporter Name</div>
                    <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{report.formValues.fullName || "—"}</div>
                  </Col>
                  <Col md="6" className="mb-2">
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>Reporter Phone</div>
                    <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{report.reporter?.number || report.formValues?.phone || "—"}</div>
                  </Col>
                </Row>
              </div>

              {/* Divider */}
              <div style={{ borderTop: '1px dashed #e2e8f0', marginBottom: '12px' }}></div>

              {/* === Scammer Information === */}
              <div>
                <div
                  className="mb-2 px-2 py-1 rounded d-inline-flex align-items-center"
                  style={{ background: '#fce8e6', color: '#c5221f', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}
                >
                  <i className="material-icons mr-1" style={{ fontSize: '11px' }}>warning</i>
                  Scammer Information
                </div>
                <Row>
                  {report.formValues.scammerName && (
                    <Col md="6" className="mb-2">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>Scammer Name / Username</div>
                      <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{report.formValues.scammerName}</div>
                    </Col>
                  )}
                  {report.formValues.scammerRole && (
                    <Col md="6" className="mb-2">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>Scammer Role</div>
                      <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{report.formValues.scammerRole}</div>
                    </Col>
                  )}
                  {report.formValues.scammerPhone && (
                    <Col md="6" className="mb-2">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>Scammer Phone</div>
                      <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{report.formValues.scammerPhone}</div>
                    </Col>
                  )}
                  {customFields
                    .filter(([, val]) => val !== null && val !== undefined && val !== "")
                    .map(([key, value]) => (
                      <Col md="6" className="mb-2" key={key}>
                        <div className="text-muted text-capitalize" style={{ fontSize: '0.72rem' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                        <div className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{renderFieldValue(value)}</div>
                      </Col>
                    ))
                  }
                </Row>
              </div>
            </div>
          </div>
        )}

        {/* Proof Images Section */}
        <div className="mb-5">
          <h6 className="font-weight-bold text-dark mb-3">Proof Images</h6>
          <div className="d-flex flex-wrap">
            {report.proofImages && report.proofImages.map((img, idx) => {
              return (
              <div key={idx} className="position-relative mr-3 mb-3 overflow-hidden rounded report-details-panel__proof-thumb">
                {img && !reportImageFailures[idx] ? (
                  <img
                    src={getImageUrl(img)}
                    alt={`Proof ${idx + 1}`}
                    className="w-100 h-100 object-fit-cover"
                    onError={() => setReportImageFailures((prev) => ({ ...prev, [idx]: true }))}
                  />
                ) : (
                  <div className="w-100 h-100 d-flex align-items-center justify-content-center report-details-panel__proof-thumb-fallback">
                    <i className="material-icons">broken_image</i>
                  </div>
                )}
                {idx === 2 ? (
                  <div className="position-absolute top-0 left-0 w-100 h-100 d-flex align-items-center justify-content-center text-white font-weight-bold report-details-panel__proof-overlay">
                    +1
                  </div>
                ) : (
                  <div className="position-absolute d-flex align-items-center justify-content-center text-white report-details-panel__proof-zoom">
                    <i className="material-icons report-details-panel__proof-zoom-icon">search</i>
                  </div>
                )}
              </div>
            )})}
          </div>
        </div>

      </CardBody>

      <CancelReportModal
        open={cancelModalOpen}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </Card>
  );
};

ReportDetailsPanel.propTypes = {
  report: PropTypes.object.isRequired,
  isAdmin: PropTypes.bool,
  onEditClick: PropTypes.func,
};

export default ReportDetailsPanel;

