import React from "react";
import PropTypes from "prop-types";
import { Card, CardBody } from "shards-react";

// Formats an ISO timestamp to match the "On 2026-06-18 06:59:28" style
// used in the reference design.
const formatActivityDate = (isoString) => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const ReportTimelineCard = ({ activityHistory, submittedDate, submittedTime, remarks = [], isAdmin = false, publicVisibility, onToggleVisibility }) => {
  const hasHistory = activityHistory && activityHistory.length > 0;
  const hasRemarks = remarks && remarks.length > 0;
  const isPublic = publicVisibility === "public";

  // Newest remarks first
  const sortedRemarks = [...remarks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <Card small className="shadow-sm border-0 h-100 report-timeline">
      <CardBody className="p-4">
        {isAdmin && onToggleVisibility && (
          <div className="mb-4 pb-4 border-bottom">
            <h6 className="font-weight-bold text-dark mb-2">Visibility</h6>
            <div className="d-flex align-items-center flex-wrap" style={{ gap: "10px" }}>
              <span
                className={`badge badge-pill font-weight-bold px-3 py-2 ${isPublic ? "badge-success" : "badge-secondary"}`}
                style={{ fontSize: "0.78rem" }}
              >
                {isPublic ? "Public" : "Hidden"}
              </span>
              <button
                type="button"
                className={`btn btn-sm ${isPublic ? "btn-outline-secondary" : "btn-outline-success"}`}
                style={{ padding: "6px 14px", fontSize: "0.8rem", fontWeight: 600 }}
                onClick={onToggleVisibility}
              >
                Make {isPublic ? "Hidden" : "Public"}
              </button>
            </div>
          </div>
        )}

        <h6 className="font-weight-bold text-dark mb-4">Report Status History :</h6>

        {!hasHistory && (
          <div className="report-timeline__entry mb-3">
            <span className="text-dark">
              Report <span className="font-weight-bold">Submitted</span>
            </span>
            <div className="text-muted small mt-1">On {submittedDate}, {submittedTime}</div>
          </div>
        )}

        {hasHistory && (
          <div style={{ maxHeight: "250px", overflowY: "auto", paddingRight: "10px" }} className="mb-4">
            {activityHistory.map((entry) => (
              <div key={entry.id || entry._id} className="report-timeline__entry mb-3 pb-3 border-bottom">
                <span className="text-dark">
                  Report moved from <span className="font-weight-bold">{entry.oldStatus || "Submitted"}</span> to{" "}
                  <span className="font-weight-bold">{entry.newStatus}</span> by{" "}
                  <span className="font-weight-bold text-primary">{entry.changedByName}</span>
                </span>
                <div className="text-muted small mt-1">On {formatActivityDate(entry.createdAt)}</div>
              </div>
            ))}
          </div>
        )}

        <h6 className="font-weight-bold text-dark mb-4">Remarks :</h6>
        {!hasRemarks && (
          <div className="text-muted small">No remarks have been added yet.</div>
        )}

        {hasRemarks && (
          <div style={{ maxHeight: "250px", overflowY: "auto", paddingRight: "10px" }}>
            {sortedRemarks.map((remark, idx) => {
              const rId = remark.id || remark._id || idx;
              return (
                <div key={rId} className="mb-3 pb-3 border-bottom">
                  <div className="font-weight-bold text-dark d-flex align-items-center mb-1">
                    <span className="text-primary mr-1">{remark.authorName || "User"}</span>
                    <span className="text-muted small font-weight-normal ml-auto">On {formatActivityDate(remark.createdAt)} :</span>
                  </div>
                  <div className="text-dark text-break bg-light p-2 rounded" style={{ fontSize: "0.85rem", whiteSpace: "pre-wrap" }}>
                    {remark.message || remark.note}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
};

ReportTimelineCard.propTypes = {
  activityHistory: PropTypes.array,
  submittedDate: PropTypes.string,
  submittedTime: PropTypes.string,
  remarks: PropTypes.array,
  isAdmin: PropTypes.bool,
  publicVisibility: PropTypes.string,
  onToggleVisibility: PropTypes.func
};

export default ReportTimelineCard;
