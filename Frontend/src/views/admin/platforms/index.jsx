import React, { useState, useEffect, useRef } from "react";
import { Container } from "shards-react";

import { usePlatforms } from "@/store/hooks/usePlatforms";
import PlatformsTable from "./components/PlatformsTable";
import PlatformFormModal from "./components/PlatformFormModal";
import PlatformFieldsModal from "./components/PlatformFieldsModal";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";

const PlatformsAdmin = () => {
  const {
    platforms,
    modalMode,
    editingPlatform,
    openAddModal,
    openEditModal,
    closeModal,
    addPlatform,
    updatePlatform,
    requestDelete,
    cancelDelete,
    confirmDelete,
    toggleStatus
  } = usePlatforms();
  const pendingDeleteId = usePlatforms().pendingDeleteId;

  // State to manage which platform's fields we are viewing
  const [managingFieldsForId, setManagingFieldsForId] = useState(null);

  // Feedback banner shown at the top of the page after any mutation. Uses the
  // same alert pattern as admin/users and admin/support so styling stays
  // consistent across admin screens.
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", message: string }
  const feedbackTimer = useRef(null);
  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 4000);
  };
  useEffect(() => () => { if (feedbackTimer.current) clearTimeout(feedbackTimer.current); }, []);

  const platformToManageFields = platforms.find(p => p.id === managingFieldsForId);

  const handleFormSubmit = async (values) => {
    try {
      if (modalMode === "add") {
        await addPlatform(values);
        showFeedback("success", `Platform "${values.name}" was created successfully.`);
      } else if (modalMode) {
        await updatePlatform(modalMode, values);
        showFeedback("success", `Platform "${values.name}" was updated successfully.`);
      }
    } catch (err) {
      showFeedback("error", err || "Failed to save platform. Please try again.");
      throw new Error("submit failed");
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const platform = platforms.find(p => p.id === id);
      await toggleStatus(id);
      if (platform) {
        showFeedback("success", `Platform "${platform.name}" status updated.`);
      }
    } catch (err) {
      showFeedback("error", err || "Failed to update status.");
    }
  };

  const handleDelete = async () => {
    try {
      const platform = platforms.find(p => p.id === pendingDeleteId);
      await confirmDelete();
      if (platform) {
        showFeedback("success", `Platform "${platform.name}" was deleted.`);
      }
    } catch (err) {
      showFeedback("error", err || "Failed to delete platform.");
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
      <PlatformsTable
        platforms={platforms}
        onAdd={openAddModal}
        onEdit={openEditModal}
        onDelete={requestDelete}
        onToggleStatus={handleToggleStatus}
        onManageFields={(id) => setManagingFieldsForId(id)}
      />

      <PlatformFormModal
        open={Boolean(modalMode && !managingFieldsForId)}
        editingPlatform={editingPlatform}
        onSubmit={handleFormSubmit}
        onClose={closeModal}
      />

      {managingFieldsForId && (
        <PlatformFieldsModal
          open={true}
          platform={platformToManageFields}
          onClose={() => setManagingFieldsForId(null)}
        />
      )}

      <DeleteConfirmModal
        open={Boolean(pendingDeleteId)}
        title="Delete Platform"
        bodyText={<>Are you sure you want to delete <strong>{platforms.find(p => p.id === pendingDeleteId)?.name}</strong>?</>}
        extraContent="This may affect existing reports."
        onConfirm={handleDelete}
        onCancel={cancelDelete}
      />
    </Container>
  );
};

export default PlatformsAdmin;
