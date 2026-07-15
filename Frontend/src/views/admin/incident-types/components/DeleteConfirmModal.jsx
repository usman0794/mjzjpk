import React from "react";
import PropTypes from "prop-types";
import SharedDeleteConfirmModal from "@/components/common/DeleteConfirmModal";

const DeleteConfirmModal = ({ open, incidentType, onConfirm, onCancel }) => {
  const extraContent = incidentType?.reportsCount > 0 ? (
    <p className="text-danger small mt-3 mb-0">
      {incidentType.reportsCount} existing report{incidentType.reportsCount === 1 ? "" : "s"} currently use this category. They will keep their existing label but won't be re-assignable to it going forward.
    </p>
  ) : null;

  return (
    <SharedDeleteConfirmModal
      open={open}
      onConfirm={onConfirm}
      onCancel={onCancel}
      extraContent={extraContent}
    />
  );
};

DeleteConfirmModal.propTypes = {
  open: PropTypes.bool.isRequired,
  incidentType: PropTypes.object,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
};

export default DeleteConfirmModal;
