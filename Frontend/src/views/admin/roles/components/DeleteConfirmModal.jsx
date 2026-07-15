import React from "react";
import PropTypes from "prop-types";
import SharedDeleteConfirmModal from "@/components/common/DeleteConfirmModal";

const DeleteConfirmModal = ({ open, role, onConfirm, onCancel }) => {
  const extraContent = role?.usersCount > 0 ? (
    <p className="text-danger small mt-3 mb-0">
      {role.usersCount} existing report{role.usersCount === 1 ? "" : "s"} currently use this type. They will keep their existing label but won't be re-assignable to it going forward.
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
  role: PropTypes.object,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
};

export default DeleteConfirmModal;
