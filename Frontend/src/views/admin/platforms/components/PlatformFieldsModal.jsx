import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Form,
  FormGroup,
  FormInput,
  FormSelect,
  FormCheckbox,
  Badge,
  Row,
  Col
} from "shards-react";
import { usePlatforms } from "@/store/hooks/usePlatforms";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";

const fieldTypesList = [
  { label: 'Text', value: 'text' },
  { label: 'Number', value: 'number' },
  { label: 'URL', value: 'url' },
  { label: 'Date', value: 'date' },
  { label: 'Email', value: 'email' },
  { label: 'Phone Number', value: 'phone' },
  { label: 'Select', value: 'select' },
  { label: 'Radio', value: 'radio' },
  { label: 'Checkbox', value: 'checkbox' }
];

const PlatformFieldsModal = ({ open, platform, onClose }) => {
  const {
    getPlatformFields,
    fieldModalMode: modalMode,
    fields: allFieldsRaw,
    pendingDeleteFieldId,
    openAddFieldModal: openAddModal,
    openEditFieldModal: openEditModal,
    closeFieldModal: closeModal,
    addField,
    updateField,
    requestDeleteField: requestDelete,
    confirmDeleteField: confirmDelete,
    cancelDeleteField,
    toggleFieldStatus: toggleStatus
  } = usePlatforms();

  const platformFields = platform ? getPlatformFields(platform.id) : [];
  const editingField = modalMode && modalMode !== 'add'
    ? platformFields.find(f => f.id === modalMode) || null
    : null;

  // HTML5 Drag and Drop State
  const [draggedId, setDraggedId] = useState(null);
  
  // We manage an optimistic local list for drag and drop to look smooth
  const [localFields, setLocalFields] = useState([]);
  
  // platformFields is rebuilt as a brand-new array on every render, so
  // depending on the array reference made this effect fire on every render
  // (setState -> re-render -> setState ...), i.e. "Maximum update depth
  // exceeded". Depend on a stable signature and only resync when the field
  // data actually changes.
  const fieldsSignature = platformFields
    .map((f) => `${f.id}:${f.displayOrder}:${f.status}:${f.label}:${f.type}:${f.required}:${f.fieldKey}`)
    .join("|");

  useEffect(() => {
    setLocalFields([...platformFields]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldsSignature]);

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, id) => {
    e.preventDefault();
    if (draggedId === id) return;

    const draggedIndex = localFields.findIndex(f => f.id === draggedId);
    const targetIndex = localFields.findIndex(f => f.id === id);
    
    if (draggedIndex < 0 || targetIndex < 0) return;

    const newLocal = [...localFields];
    const [draggedItem] = newLocal.splice(draggedIndex, 1);
    newLocal.splice(targetIndex, 0, draggedItem);
    
    setLocalFields(newLocal);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    // Apply new order
    localFields.forEach((field, index) => {
      if (field.displayOrder !== index + 1) {
        updateField(field.id, { ...field, displayOrder: index + 1 });
      }
    });
  };

  if (!platform) return null;

  return (
    <Modal open={open} toggle={onClose} size="lg">
      <ModalHeader toggle={onClose}>
        Manage Fields: {platform.name}
      </ModalHeader>
      <ModalBody>
        {!modalMode ? (
          <div>
            <div className="d-flex justify-content-between mb-3">
              <p className="text-muted m-0">Drag and drop rows to reorder fields.</p>
              <Button theme="primary" size="sm" onClick={openAddModal}>
                <i className="material-icons mr-1">add</i> Add Field
              </Button>
            </div>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead className="bg-light">
                  <tr>
                    <th scope="col" className="border-0">#</th>
                    <th scope="col" className="border-0">Label</th>
                    <th scope="col" className="border-0">Type</th>
                    <th scope="col" className="border-0">Required</th>
                    <th scope="col" className="border-0">Status</th>
                    <th scope="col" className="border-0 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {localFields.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4">No fields found.</td>
                    </tr>
                  ) : (
                    localFields.map((field, index) => (
                      <tr 
                        key={field.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, field.id)}
                        onDragOver={(e) => handleDragOver(e, field.id)}
                        onDragEnd={handleDragEnd}
                        style={{ cursor: 'grab', opacity: draggedId === field.id ? 0.5 : 1 }}
                      >
                        <td><i className="material-icons text-muted" style={{fontSize: '14px', verticalAlign: 'middle'}}>drag_indicator</i> {index + 1}</td>
                        <td>
                          <strong>{field.label}</strong>
                          <div className="text-muted" style={{fontSize: '11px'}}>{field.fieldKey}</div>
                        </td>
                        <td>{field.type}</td>
                        <td>{field.required ? "Yes" : "No"}</td>
                        <td>
                          <Badge
                            theme={field.status === "Active" ? "success" : "secondary"}
                            style={{cursor: 'pointer'}}
                            onClick={() => toggleStatus(field.id)}
                          >
                            {field.status}
                          </Badge>
                        </td>
                        <td className="text-right">
                          <Button theme="white" size="sm" className="mr-2" onClick={() => openEditModal(field.id)}>
                            <i className="material-icons text-primary">edit</i>
                          </Button>
                          <Button theme="white" size="sm" onClick={() => {
                            requestDelete(field.id);
                          }}>
                            <i className="material-icons text-danger">delete</i>
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <FieldForm 
            editingField={editingField} 
            onSave={(values) => {
              if (modalMode === "add") addField(platform.id, values);
              else updateField(editingField.id, values);
            }} 
            onCancel={closeModal} 
          />
        )}
      </ModalBody>
      {!modalMode && (
        <ModalFooter>
          <Button theme="secondary" onClick={onClose}>Close</Button>
        </ModalFooter>
      )}

      <DeleteConfirmModal
        open={Boolean(pendingDeleteFieldId)}
        title="Delete Field"
        bodyText={<>Are you sure you want to delete this field?</>}
        onConfirm={() => { confirmDelete(); }}
        onCancel={cancelDeleteField}
      />
    </Modal>
  );
};

// Inline Form for adding/editing a field
const FieldForm = ({ editingField, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    label: "",
    fieldKey: "",
    type: "text",
    placeholder: "",
    required: false,
    validationRules: "",
    options: "",
    status: "Active"
  });

  useEffect(() => {
    if (editingField) {
      setFormData({
        label: editingField.label,
        fieldKey: editingField.fieldKey,
        type: editingField.type,
        placeholder: editingField.placeholder || "",
        required: editingField.required,
        validationRules: editingField.validationRules || "",
        options: editingField.options || "",
        status: editingField.status
      });
    }
  }, [editingField]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.label.trim() || !formData.fieldKey.trim()) return;
    onSave(formData);
  };

  const needsOptions = ["select", "radio", "checkbox"].includes(formData.type);

  return (
    <Form onSubmit={handleSubmit}>
      <h6 className="mb-4">{editingField ? "Edit Field" : "Add New Field"}</h6>
      <Row form>
        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Field Label *</label>
            <FormInput name="label" value={formData.label} onChange={handleChange} required placeholder="e.g., Profile URL" />
          </FormGroup>
        </Col>
        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Field Key (Unique identifier) *</label>
            <FormInput name="fieldKey" value={formData.fieldKey} onChange={handleChange} required placeholder="e.g., profileUrl" />
          </FormGroup>
        </Col>
        
        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Field Type</label>
            <FormSelect name="type" value={formData.type} onChange={handleChange}>
              {fieldTypesList.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </FormSelect>
          </FormGroup>
        </Col>
        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Placeholder</label>
            <FormInput name="placeholder" value={formData.placeholder} onChange={handleChange} placeholder="e.g., Enter URL here" />
          </FormGroup>
        </Col>

        {needsOptions && (
          <Col md="12" className="mb-3">
            <FormGroup>
              <label>Options (comma separated)</label>
              <FormInput name="options" value={formData.options} onChange={handleChange} placeholder="Option 1, Option 2, Option 3" required={needsOptions} />
            </FormGroup>
          </Col>
        )}

        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Validation Rules (regex or string)</label>
            <FormInput name="validationRules" value={formData.validationRules} onChange={handleChange} placeholder="e.g., ^https?://" />
          </FormGroup>
        </Col>

        <Col md="6" className="mb-3">
          <FormGroup>
            <label>Status</label>
            <FormSelect name="status" value={formData.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </FormSelect>
          </FormGroup>
        </Col>

        <Col md="12" className="mb-3 d-flex align-items-center">
           <FormCheckbox name="required" checked={formData.required} onChange={handleChange}>
              Required Field
           </FormCheckbox>
        </Col>
      </Row>
      <div className="d-flex justify-content-end mt-3 border-top pt-3">
        <Button theme="white" type="button" className="mr-2" onClick={onCancel}>Cancel</Button>
        <Button theme="primary" type="submit">Save Field</Button>
      </div>
    </Form>
  );
};

PlatformFieldsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  platform: PropTypes.object,
  onClose: PropTypes.func.isRequired
};

export default PlatformFieldsModal;
