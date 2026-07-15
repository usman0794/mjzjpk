
import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormInput, FormTextarea, FormSelect, Button
} from 'shards-react';
import ValidatedField from '@/components/common/ValidatedField';
import { useFormValidation, rules } from '@/utils/validation';
import { useRoles } from '@/store/hooks/useRoles';

const labelStyle = { color: 'rgb(134, 142, 150)', display: 'block', fontWeight: 'bold' };

const buildSchema = () => ({
  name:        [rules.required('Name is required.'), rules.minLength(3)],
  roleId:      [rules.required('Role is required.')],
  description: [rules.maxLength(240)],
});

const ScamCategoryForm = ({ editingType, onSubmit, onClose }) => {
  const { types: roles } = useRoles();
  const schema = useMemo(() => buildSchema(), []);
  const isEdit = Boolean(editingType);

  const { errors, fieldStatus, getFieldProps, handleSubmit, resetForm } = useFormValidation(schema, {
    name:        editingType?.name ?? '',
    roleId:      editingType?.roleId?.id ?? editingType?.roleId?._id ?? editingType?.roleId ?? '',
    description: editingType?.description ?? '',
  });

  const handleClose = () => { resetForm(); onClose(); };

  return (
    <>
      <ModalHeader toggle={handleClose}>{isEdit ? 'Edit Scam Category' : 'Add Scam Category'}</ModalHeader>
      <Form onSubmit={handleSubmit((vals) => onSubmit(vals))}>
        <ModalBody>
          {/* Role is MANDATORY and shown first */}
          <ValidatedField name="roleId" label="Report Role" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
            <FormSelect
              id="roleId"
              {...getFieldProps('roleId')}
              invalid={fieldStatus.roleId === 'invalid'}
              valid={fieldStatus.roleId === 'valid'}
            >
              <option value="">— Select a role —</option>
              {roles.filter(r => String(r.status).toLowerCase() === 'active').map(r => (
                <option key={r.id || r._id} value={r.id || r._id}>{r.name}</option>
              ))}
            </FormSelect>
          </ValidatedField>

          <ValidatedField name="name" label="Category Name" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} className="mt-3">
            <FormInput placeholder="e.g. Fake Escrow" {...getFieldProps('name')} />
          </ValidatedField>

          <ValidatedField name="description" label="Description" fieldStatus={fieldStatus} errors={errors} labelStyle={labelStyle} className="mt-3">
            <FormTextarea rows="3" placeholder="Short description (optional)" {...getFieldProps('description')} />
          </ValidatedField>
        </ModalBody>
        <ModalFooter>
          <Button theme="white" type="button" outline onClick={handleClose}>Cancel</Button>
          <Button theme="accent" type="submit">{isEdit ? 'Save Changes' : 'Add Scam Category'}</Button>
        </ModalFooter>
      </Form>
    </>
  );
};

ScamCategoryForm.propTypes = {
  editingType: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

const IncidentTypeFormModal = ({ open, editingType, onSubmit, onClose }) => (
  <Modal open={open} toggle={onClose}>
    <ScamCategoryForm
      key={editingType?.id ?? 'add'}
      editingType={editingType}
      onSubmit={onSubmit}
      onClose={onClose}
    />
  </Modal>
);

IncidentTypeFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  editingType: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default IncidentTypeFormModal;
