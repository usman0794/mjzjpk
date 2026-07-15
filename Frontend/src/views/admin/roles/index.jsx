import React, { useState, useRef, useEffect } from "react";
import { Container } from "shards-react";

import { useRoles } from "@/store/hooks/useRoles";
import RolesTable from "@/views/admin/roles/components/RolesTable";
import RoleFormModal from "@/views/admin/roles/components/RoleFormModal";
import DeleteConfirmModal from "@/views/admin/roles/components/DeleteConfirmModal";

const Roles = () => {
  const {
    types,
    modalMode,
    editingType,
    pendingDeleteId,
    openAddModal,
    openEditModal,
    closeModal,
    addType,
    updateType,
    requestDelete,
    cancelDelete,
    confirmDelete,
    toggleStatus
  } = useRoles();

  const [feedback, setFeedback] = useState(null);
  const feedbackTimer = useRef(null);
  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 4000);
  };
  useEffect(() => () => { if (feedbackTimer.current) clearTimeout(feedbackTimer.current); }, []);

  const typeToDelete = types.find(t => t.id === pendingDeleteId) || null;

  const handleFormSubmit = async (values) => {
    try {
      if (modalMode === "add") {
        await addType(values);
        showFeedback("success", "Role added successfully.");
      } else if (modalMode) {
        await updateType(modalMode, values);
        showFeedback("success", "Role updated successfully.");
      }
    } catch (err) {
      showFeedback("error", err || "Failed to save role.");
    }
  };

  const handleDelete = async () => {
    try {
      await confirmDelete();
      showFeedback("success", "Role deleted successfully.");
    } catch (err) {
      showFeedback("error", err || "Failed to delete role.");
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleStatus(id);
      showFeedback("success", "Role status updated.");
    } catch (err) {
      showFeedback("error", err || "Failed to update role status.");
    }
  };

  return (
    <Container fluid className="main-content-container px-4">
      {feedback && (
        <div
          className={`alert alert-${feedback.type === "success" ? "success" : "danger"} d-flex align-items-center mb-4 mt-3 rounded mx-0`}
          role="alert"
        >
          <i className="material-icons mr-2">{feedback.type === "success" ? "check_circle" : "error"}</i>
          <span>{feedback.message}</span>
          <button type="button" className="close ml-auto" aria-label="Close" onClick={() => setFeedback(null)}>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      )}
      <RolesTable
        types={types}
        onAdd={openAddModal}
        onEdit={openEditModal}
        onDelete={requestDelete}
        onToggleStatus={handleToggleStatus}
      />

      <RoleFormModal
        open={Boolean(modalMode)}
        editingRole={editingType}
        onSubmit={handleFormSubmit}
        onClose={closeModal}
      />

      <DeleteConfirmModal
        open={Boolean(pendingDeleteId)}
        role={typeToDelete}
        onConfirm={handleDelete}
        onCancel={cancelDelete}
      />
    </Container>
  );
};

export default Roles;
