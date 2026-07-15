import React from "react";
import PropTypes from "prop-types";
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from "shards-react";

const DeleteConfirmModal = ({ open, title, bodyText, onConfirm, onCancel, extraContent }) => (
  <Modal open={open} toggle={onCancel} centered size="md" className="delete-confirm-responsive">
    <ModalHeader className="text-danger" toggle={onCancel}>
      <div className="d-flex align-items-center">
        <i className="material-icons mr-2">warning</i>
        <h5 className="m-0 font-weight-bold">{title || "Confirm Delete"}</h5>
      </div>
    </ModalHeader>
    <ModalBody className="p-4 p-md-5 text-center">
        <h5 className="mb-0" style={{ fontWeight: "normal", color: "#495057", lineHeight: "1.5" }}>
          {bodyText || "Are you sure you want to proceed with this deletion?"}
        </h5>
        {extraContent && (
          <div className="text-danger small mt-3 mb-0">
            {extraContent}
          </div>
        )}
      </ModalBody>
    <ModalFooter className="d-flex justify-content-center justify-content-sm-end pb-4 pr-4">
      <Button theme="white" onClick={onCancel} className="mr-2 px-4 shadow-sm">
        Cancel
      </Button>
      <Button theme="danger" onClick={() => onConfirm()} className="px-4 shadow-sm">
        Delete
      </Button>
    </ModalFooter>
  </Modal>
);

DeleteConfirmModal.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.string,
  bodyText: PropTypes.node,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  extraContent: PropTypes.node,
};

export default DeleteConfirmModal;
