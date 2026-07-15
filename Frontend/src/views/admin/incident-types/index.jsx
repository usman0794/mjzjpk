import React from "react";
import { Container } from "shards-react";

import { useIncidentTypes } from "@/store/hooks/useIncidentTypes";
import { useToast } from "@/store/hooks/useToast";
import IncidentTypesTable from "@/views/admin/incident-types/components/IncidentTypesTable";
import IncidentTypeFormModal from "@/views/admin/incident-types/components/IncidentTypeFormModal";
import DeleteConfirmModal from "@/views/admin/incident-types/components/DeleteConfirmModal";

const IncidentTypes = () => {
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
  } = useIncidentTypes();

  const { showSuccess, showError, Toast } = useToast();

  const typeToDelete = types.find(t => t.id === pendingDeleteId) || null;

  const handleFormSubmit = async (values) => {
    try {
      if (modalMode === "add") {
        await addType(values);
        showSuccess("Category added successfully.");
      } else if (modalMode) {
        await updateType(modalMode, values);
        showSuccess("Category updated successfully.");
      }
    } catch (err) {
      showError(err || "Failed to save category.");
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await confirmDelete();
      showSuccess("Category deleted successfully.");
    } catch (err) {
      showError(err || "Failed to delete category.");
    }
  };

  return (
    <Container fluid className="main-content-container px-4">
      {Toast}
      <IncidentTypesTable
        types={types}
        onAdd={openAddModal}
        onEdit={openEditModal}
        onDelete={requestDelete}
        onToggleStatus={toggleStatus}
      />

      <IncidentTypeFormModal
        open={Boolean(modalMode)}
        editingType={editingType}
        onSubmit={handleFormSubmit}
        onClose={closeModal}
      />

      <DeleteConfirmModal
        open={Boolean(pendingDeleteId)}
        incidentType={typeToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={cancelDelete}
      />
    </Container>
  );
};

export default IncidentTypes;
