
import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Modal, ModalHeader, ModalBody, ModalFooter,
  Form, FormInput, FormTextarea, FormSelect, Button
} from 'shards-react';
import ValidatedField from '@/components/common/ValidatedField';
import { useFormValidation, rules } from '@/utils/validation';

const labelStyle = { color: 'rgb(134, 142, 150)', display: 'block', fontWeight: 'bold' };

const buildSchema = () => ({
  name:        [rules.required('Role name is required.'), rules.minLength(2)],
  description: [rules.maxLength(240)],
});

const RoleForm = ({ editingRole, onSubmit, onClose }) => {
  const schema = useMemo(() => buildSchema(), []);
  const isEdit = Boolean(editingRole);

  const { errors, fieldStatus, getFieldProps, handleSubmit, resetForm } = useFormValidation(schema, {
    name:        editingRole?.name ?? '',
    description: editingRole?.description ?? '',
    status:      editingRole?.status ? String(editingRole.status).toLowerCase() : 'active',
  });

  const handleClose = () => { resetForm(); onClose(); };

  return (
    <>
      <ModalHeader toggle={handleClose}>{isEdit ? 'Edit Report Role' : 'Add Report Role'}</ModalHeader>
      <Form onSubmit={handleSubmit((vals) => onSubmit(vals))}>
        <ModalBody>
          <ValidatedField name="name" label="Role Name" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
            <FormInput placeholder="e.g. PM, PMM, Buyer..." {...getFieldProps('name')} />
          </ValidatedField>
          <ValidatedField name="description" label="Description" fieldStatus={fieldStatus} errors={errors} labelStyle={labelStyle} className="mt-3">
            <FormTextarea rows="3" placeholder="Short description (optional)" {...getFieldProps('description')} />
          </ValidatedField>
          {isEdit && (
            <ValidatedField name="status" label="Status" fieldStatus={fieldStatus} errors={errors} labelStyle={labelStyle} className="mt-3">
              <FormSelect {...getFieldProps('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </FormSelect>
            </ValidatedField>
          )}
        </ModalBody>
        <ModalFooter>
          <Button theme="white" type="button" outline onClick={handleClose}>Cancel</Button>
          <Button theme="accent" type="submit">{isEdit ? 'Save Changes' : 'Add Role'}</Button>
        </ModalFooter>
      </Form>
    </>
  );
};

RoleForm.propTypes = {
  editingRole: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

const RoleFormModal = ({ open, editingRole, onSubmit, onClose }) => (
  <Modal open={open} toggle={onClose}>
    <RoleForm
      key={editingRole?.id ?? 'add'}
      editingRole={editingRole}
      onSubmit={onSubmit}
      onClose={onClose}
    />
  </Modal>
);

RoleFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  editingRole: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default RoleFormModal;
