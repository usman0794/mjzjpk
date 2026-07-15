import React, { useState } from "react";
import PropTypes from "prop-types";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormTextarea } from "shards-react";

// Cancelling a report is the user-initiated equivalent of an admin
// rejecting it -- both land on the same "Rejected" status, distinguished
// only by the cancelledByUser flag (see reportsSlice.updateReportStatus).
// A reason is required either way, so whoever looks at the report later
// can tell why it didn't go through.
const CancelReportModal = ({ open, onConfirm, onCancel }) => {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const trimmedReason = reason.trim();

  const handleClose = () => {
    setReason("");
    onCancel();
  };

  const handleConfirm = async () => {
    if (!trimmedReason || submitting) return;
    setSubmitting(true);
    try {
      await onConfirm(trimmedReason);
      setReason("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} toggle={handleClose} size="sm">
      <ModalHeader>Cancel Report</ModalHeader>
      <ModalBody>
        <p className="mb-3">
          Are you sure you want to cancel this report? This action cannot be undone.
        </p>
        <label className="text-muted small font-weight-bold mb-1" htmlFor="cancel-report-reason">
          Reason for cancelling <span className="text-danger">*</span>
        </label>
        <FormTextarea
          id="cancel-report-reason"
          placeholder="Let us know why you're cancelling this report..."
          rows="3"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {!trimmedReason && (
          <span className="text-muted small">A reason is required to cancel this report.</span>
        )}
      </ModalBody>
      <ModalFooter>
        <Button theme="white" outline onClick={handleClose}>Go Back</Button>
        <Button theme="danger" disabled={!trimmedReason || submitting} onClick={handleConfirm}>
          {submitting ? "Cancelling..." : "Confirm Cancellation"}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

CancelReportModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
};

export default CancelReportModal;
