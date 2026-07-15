import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  FormInput,
  FormTextarea,
  FormSelect,
  Button,
  Row,
  Col
} from "shards-react";

const PlatformFormModal = ({ open, editingPlatform, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    description: "",
    status: "Active"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (editingPlatform) {
        setFormData({
          name: editingPlatform.name,
          icon: editingPlatform.icon || "",
          description: editingPlatform.description || "",
          status: editingPlatform.status
        });
      } else {
        setFormData({
          name: "",
          icon: "",
          description: "",
          status: "Active"
        });
      }
      setIsSubmitting(false);
    }
  }, [open, editingPlatform]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      // Parent awaits the dispatch; the slice closes the modal on
      // addPlatform.fulfilled / updatePlatform.fulfilled by setting
      // modalMode = null. If it throws, we stay open so the user can retry.
      await onSubmit({ ...formData });
    } catch (err) {
      // keep modal open; error state is surfaced via redux
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal open={open} toggle={onClose} size="md">
      <ModalHeader toggle={onClose}>
        {editingPlatform ? "Edit Platform" : "Add New Platform"}
      </ModalHeader>
      <Form onSubmit={handleSubmit}>
        <ModalBody>
          <Row form>
            <Col md="12" className="mb-3">
              <FormGroup>
                <label htmlFor="name">Platform Name *</label>
                <FormInput
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Telegram"
                />
              </FormGroup>
            </Col>

            <Col md="6" className="mb-3">
              <FormGroup>
                <label htmlFor="icon">Material Icon Name</label>
                <FormInput
                  id="icon"
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  placeholder="e.g., message, email"
                />
                <small className="text-muted d-block mt-1">
                  Standard Google Material Icon name.
                </small>
              </FormGroup>
            </Col>

            <Col md="6" className="mb-3">
              <FormGroup>
                <label htmlFor="status">Status</label>
                <FormSelect
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </FormSelect>
              </FormGroup>
            </Col>

            <Col md="12">
              <FormGroup className="mb-0">
                <label htmlFor="description">Description</label>
                <FormTextarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Internal description (optional)"
                  rows="3"
                />
              </FormGroup>
            </Col>
          </Row>
        </ModalBody>
        <ModalFooter>
          <Button theme="white" type="button" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button theme="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                {editingPlatform ? "Saving..." : "Creating..."}
              </>
            ) : (
              editingPlatform ? "Save Changes" : "Create Platform"
            )}
          </Button>
        </ModalFooter>
      </Form>
    </Modal>
  );
};

PlatformFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  editingPlatform: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired
};

export default PlatformFormModal;
