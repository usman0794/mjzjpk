import React, { useState } from "react";
import PropTypes from "prop-types";
import { Modal, ModalBody, ModalHeader, Form, FormGroup, FormInput, FormSelect, Button, Col, Row } from "shards-react";

const AddUserModal = ({ open, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    status: "active"
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ name: "", email: "", role: "user", status: "active" });
    onClose();
  };

  return (
    <Modal open={open} toggle={onClose} size="sm">
      <ModalHeader className="border-bottom">Add New User</ModalHeader>
      <ModalBody>
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <label htmlFor="name">Full Name</label>
            <FormInput 
              id="name" 
              name="name"
              placeholder="e.g. John Doe" 
              value={formData.name}
              onChange={handleChange}
              required
            />
          </FormGroup>
          <FormGroup>
            <label htmlFor="email">Email Address</label>
            <FormInput 
              type="email"
              id="email" 
              name="email"
              placeholder="john@example.com" 
              value={formData.email}
              onChange={handleChange}
              required
            />
          </FormGroup>
          <Row>
            <Col md="6">
              <FormGroup>
                <label htmlFor="role">Role</label>
                <FormSelect id="role" name="role" value={formData.role} onChange={handleChange}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </FormSelect>
              </FormGroup>
            </Col>
            <Col md="6">
              <FormGroup>
                <label htmlFor="status">Status</label>
                <FormSelect id="status" name="status" value={formData.status} onChange={handleChange}>
                  <option value="active">Active</option>
                  <option value="blocked">Blocked</option>
                </FormSelect>
              </FormGroup>
            </Col>
          </Row>
          <div className="d-flex justify-content-end mt-4">
            <Button theme="white" type="button" onClick={onClose} className="mr-2">Cancel</Button>
            <Button theme="primary" type="submit">Create User</Button>
          </div>
        </Form>
      </ModalBody>
    </Modal>
  );
};

AddUserModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default AddUserModal;
