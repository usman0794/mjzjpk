import React, { useState, useEffect } from "react";
import { Modal, ModalBody, ModalHeader, Form, FormInput, FormSelect, Button, Row, Col } from "shards-react";

const EditUserModal = ({ open, onClose, user, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    status: "Active"
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        status: user.status ? user.status.toLowerCase() : "active"
      });
    }
  }, [user]);

  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setFormError("Please fill in all required fields.");
      return;
    }
    setFormError("");
    setSubmitting(true);
    try {
      await onSubmit(user.id, formData);
      onClose();
    } catch (err) {
      setFormError(
        (typeof err === "string" && err) ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save changes. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} toggle={onClose} size="md">
      <ModalHeader className="border-bottom">Edit User Profile</ModalHeader>
      <ModalBody>
        {formError && (
          <div className="alert alert-danger d-flex align-items-center mb-3 rounded" role="alert">
            <i className="material-icons mr-2">error</i>
            <span>{formError}</span>
          </div>
        )}
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md="12" className="form-group">
              <label htmlFor="name">Full Name</label>
              <FormInput 
                id="name" 
                name="name" 
                placeholder="Full Name" 
                value={formData.name} 
                onChange={handleChange} 
              />
            </Col>
            <Col md="12" className="form-group">
              <label htmlFor="email">Email Address</label>
              <FormInput 
                type="email" 
                id="email" 
                name="email" 
                placeholder="Email Address" 
                value={formData.email} 
                onChange={handleChange} 
              />
            </Col>
            <Col md="6" className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <FormInput 
                id="phone" 
                name="phone" 
                placeholder="Phone Number" 
                value={formData.phone} 
                onChange={handleChange} 
              />
            </Col>
            <Col md="6" className="form-group">
              <label htmlFor="status">Status</label>
              <FormSelect id="status" name="status" value={formData.status} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </FormSelect>
            </Col>
            <Col md="12" className="form-group">
              <label htmlFor="joinDate">Joined Date</label>
              <FormInput 
                id="joinDate" 
                name="joinDate" 
                value={user?.joinDate || user?.createdAt ? new Date(user?.createdAt || user?.joinDate).toLocaleDateString() : "N/A"} 
                disabled 
              />
            </Col>
          </Row>
          <div className="d-flex justify-content-end mt-3 border-top pt-3">
            <Button theme="white" type="button" onClick={onClose} className="mr-2">Cancel</Button>
            <Button theme="primary" type="submit">Save Changes</Button>
          </div>
        </Form>
      </ModalBody>
    </Modal>
  );
};

export default EditUserModal;
