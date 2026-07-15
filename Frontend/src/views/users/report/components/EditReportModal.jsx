import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Button, FormTextarea, FormSelect, Row, Col
} from "shards-react";
import { REPORT_STATUS, REPORT_STATUS_OPTIONS, toBackendStatus } from "@/utils/reportUtils";
import UploadField from "@/components/common/UploadField";

// ------------------------------------------------------------------
// EditReportModal
// ------------------------------------------------------------------
// isAdmin=true  → Admin-only: change status + optional note/reason
// isAdmin=false → User: edit description + upload additional evidence
// ------------------------------------------------------------------
const EditReportModal = ({ open, report, isAdmin, onSave, onClose }) => {
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [description, setDescription] = useState("");
  const [newImages, setNewImages] = useState([]);
  const [remark, setRemark] = useState("");
  const [publicVisibility, setPublicVisibility] = useState("hidden");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Reset form values whenever the modal opens with a (possibly different) report
  useEffect(() => {
    if (open && report) {
      setStatus(report.status || REPORT_STATUS.REPORTED);
      setNote("");
      setDescription(report.description || "");
      setNewImages([]);
      setRemark("");
      setPublicVisibility(report.publicVisibility || "hidden");
      setError("");
    }
  }, [open, report]);

  const isRejecting = isAdmin && status === REPORT_STATUS.REJECTED;

  const handleSave = async () => {
    if (isAdmin) {
      const visibilityChanged = publicVisibility !== (report.publicVisibility || "hidden");
      if (status === report.status && !note.trim() && !remark.trim() && !visibilityChanged) {
        // "Reported to Reported" fix: if nothing changed (no status change,
        // no note, no remark, no visibility change), do nothing.
        onClose();
        return;
      }
      if (isRejecting && !note.trim()) {
        setError("A rejection reason is required.");
        return;
      }
    } else {
      if (!description.trim()) {
        setError("Description cannot be empty.");
        return;
      }
    }

    setSubmitting(true);
    setError("");
    try {
      if (isAdmin) {
        await onSave({
          status: toBackendStatus(status),
          note: note.trim() || undefined,
          remark: remark.trim() || undefined,
          publicVisibility: publicVisibility !== (report.publicVisibility || "hidden") ? publicVisibility : undefined,
        });
      } else {
        await onSave({
          status: status, // Include status in user save payload
          description: description.trim(),
          newImages,
          remark: remark.trim() || undefined,
        });
      }
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save changes. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!report) return null;

  return (
    <Modal open={open} toggle={onClose} size="md" centered>
      <ModalHeader toggle={onClose}>
        {isAdmin ? (
          <span className="d-flex align-items-center">
            <i className="material-icons mr-2 text-primary" style={{ fontSize: "20px" }}>edit</i>
            Update Report Status
          </span>
        ) : (
          <span className="d-flex align-items-center">
            <i className="material-icons mr-2 text-primary" style={{ fontSize: "20px" }}>edit</i>
            Edit Report
          </span>
        )}
      </ModalHeader>

      <ModalBody>
        {isAdmin ? (
          <>
            {/* Admin: Status selector */}
            <div className="mb-3">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Report Status <span className="text-danger">*</span>
              </label>
              <FormSelect
                value={status}
                onChange={(e) => { setStatus(e.target.value); setError(""); }}
                className="font-weight-bold"
              >
                {REPORT_STATUS_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </FormSelect>
            </div>

            {/* Note/Reason (mandatory only for Rejected) */}
            <div className="mb-3">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Note / Reason
                {isRejecting && <span className="text-danger"> *</span>}
                {!isRejecting && <span className="text-muted font-weight-normal"> (optional)</span>}
              </label>
              <FormTextarea
                rows="3"
                placeholder={
                  isRejecting
                    ? "Explain why this report is being rejected..."
                    : "Add an optional note for this status change..."
                }
                value={note}
                onChange={(e) => { setNote(e.target.value); setError(""); }}
                className={isRejecting && !note.trim() ? "border-danger" : ""}
              />
            </div>

            {/* Status preview badge */}
            <div className="d-flex align-items-center mb-3">
              <span className="text-muted small mr-2">Changing from:</span>
              <span className="badge badge-secondary px-2 py-1 mr-2">{report.status}</span>
              <i className="material-icons text-muted" style={{ fontSize: "16px" }}>arrow_forward</i>
              <span className={`badge badge-${
                status === REPORT_STATUS.APPROVED ? "success" :
                status === REPORT_STATUS.REJECTED ? "danger" :
                status === REPORT_STATUS.UNDER_REVIEW ? "info" :
                status === REPORT_STATUS.ON_HOLD ? "warning" : "secondary"
              } px-2 py-1 ml-2`}>{status}</span>
            </div>

            {/* Admin: Add Remark (Optional) - visible to the reporter */}
            <div className="mb-3 pt-3 border-top">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Add a Remark
                <span className="text-muted font-weight-normal"> (optional, visible to the reporter)</span>
              </label>
              <FormTextarea
                rows="2"
                placeholder="Type a remark for the reporter here..."
                value={remark}
                onChange={(e) => { setRemark(e.target.value); setError(""); }}
              />
            </div>

            {/* Admin: Public visibility toggle */}
            <div className="mb-2 pt-3 border-top">
              <label className="font-weight-bold text-muted small mb-2 d-block">
                Visibility
              </label>
              <div className="d-flex align-items-center flex-wrap" style={{ gap: "10px" }}>
                <span
                  className={`badge badge-pill font-weight-bold px-3 py-2 ${publicVisibility === "public" ? "badge-success" : "badge-secondary"}`}
                  style={{ fontSize: "0.78rem" }}
                >
                  {publicVisibility === "public" ? "Public" : "Hidden"}
                </span>
                <button
                  type="button"
                  className={`btn btn-sm ${publicVisibility === "public" ? "btn-outline-secondary" : "btn-outline-success"}`}
                  style={{ padding: "6px 14px", fontSize: "0.8rem", fontWeight: 600 }}
                  onClick={() => setPublicVisibility(v => (v === "public" ? "hidden" : "public"))}
                >
                  Make {publicVisibility === "public" ? "Hidden" : "Public"}
                </button>
              </div>
              <small className="text-muted d-block mt-2">
                Public reports are visible in anonymous scam lookups. Hidden reports are only visible to you and the reporter.
              </small>
            </div>
          </>
        ) : (
          <>
            {/* User: Allow changing status ONLY if currently On Hold */}
            {report.status === REPORT_STATUS.ON_HOLD && (
              <div className="mb-3 pb-3 border-bottom">
                <label className="font-weight-bold text-muted small mb-1 d-block">
                  Change Status
                  <span className="text-muted font-weight-normal"> (optional)</span>
                </label>
                <FormSelect
                  value={status}
                  onChange={(e) => { setStatus(e.target.value); setError(""); }}
                  className="font-weight-bold"
                >
                  <option value={REPORT_STATUS.ON_HOLD}>On Hold</option>
                  <option value={REPORT_STATUS.REPORTED}>Reported (Resubmit)</option>
                  <option value="Cancelled">Cancelled</option>
                </FormSelect>
              </div>
            )}

            {/* User: Edit description */}
            <div className="mb-3">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Description <span className="text-danger">*</span>
              </label>
              <FormTextarea
                rows="5"
                placeholder="Describe the scam in detail..."
                value={description}
                onChange={(e) => { setDescription(e.target.value); setError(""); }}
              />
              <div className="text-right mt-1" style={{ fontSize: "0.75rem", color: "#adb5bd" }}>
                {description.length}/1000
              </div>
            </div>

            {/* User: Upload additional evidence */}
            <div className="mb-3">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Additional Evidence Images
                <span className="text-muted font-weight-normal"> (optional)</span>
              </label>
              <Row>
                {newImages.map((file, idx) => (
                  <Col xs="4" key={idx} className="mb-2">
                    <div className="position-relative" style={{ height: "80px" }}>
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`evidence-${idx}`}
                        className="w-100 h-100 rounded border"
                        style={{ objectFit: "cover" }}
                      />
                      <div
                        className="position-absolute bg-danger text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                        style={{ width: "18px", height: "18px", top: "-6px", right: "-6px", cursor: "pointer" }}
                        onClick={() => setNewImages(imgs => imgs.filter((_, i) => i !== idx))}
                      >
                        <i className="material-icons" style={{ fontSize: "12px" }}>close</i>
                      </div>
                    </div>
                  </Col>
                ))}
                {newImages.length < 3 && (
                  <Col xs="4">
                    <div
                      className="border rounded d-flex align-items-center justify-content-center"
                      style={{ height: "80px", cursor: "pointer", borderStyle: "dashed", backgroundColor: "#f9fcff" }}
                      onClick={() => document.getElementById("edit-evidence-upload").click()}
                    >
                      <i className="material-icons text-primary" style={{ fontSize: "28px" }}>add_photo_alternate</i>
                    </div>
                    <input
                      id="edit-evidence-upload"
                      type="file"
                      multiple
                      accept="image/*"
                      className="d-none"
                      onChange={(e) => {
                        const files = Array.from(e.target.files);
                        setNewImages(prev => [...prev, ...files].slice(0, 3));
                        e.target.value = "";
                      }}
                    />
                  </Col>
                )}
              </Row>
              <small className="text-muted">Max 3 images (PNG, JPG, JPEG, max 5MB each)</small>
            </div>

            {/* User: Add Remark (Optional) */}
            <div className="mb-3 pt-3 border-top">
              <label className="font-weight-bold text-muted small mb-1 d-block">
                Add a Remark
                <span className="text-muted font-weight-normal"> (optional)</span>
              </label>
              <FormTextarea
                rows="2"
                placeholder="Type a new remark here..."
                value={remark}
                onChange={(e) => { setRemark(e.target.value); setError(""); }}
              />
            </div>
          </>
        )}

        {error && (
          <div className="alert alert-danger py-2 px-3 mt-2 mb-0 d-flex align-items-center">
            <i className="material-icons mr-2" style={{ fontSize: "16px" }}>error_outline</i>
            <small>{error}</small>
          </div>
        )}
      </ModalBody>

      <ModalFooter>
        <Button theme="white" outline onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          theme={isAdmin && isRejecting ? "danger" : "primary"}
          onClick={handleSave}
          disabled={submitting}
          className="d-flex align-items-center"
        >
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm mr-2" />
              Saving...
            </>
          ) : (
            <>
              <i className="material-icons mr-1" style={{ fontSize: "16px" }}>save</i>
              {isAdmin ? "Update Status" : "Save Changes"}
            </>
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

EditReportModal.propTypes = {
  open: PropTypes.bool.isRequired,
  report: PropTypes.object,
  isAdmin: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default EditReportModal;
