/**
 * components/common/ValidatedField.js
 * =====================================
 * Reusable validation wrapper used by every form in the app.
 *
 * Renders the child input with correct valid/invalid props injected,
 * plus an error message (red) or success indicator (green) underneath,
 * both matching the existing project color palette (#dc3545 / #28a745)
 * already established in custom-layout.css.
 *
 * USAGE:
 *
 *   // Native shards-react input (FormInput / FormTextarea / FormSelect):
 *   <ValidatedField name="fullName" label="Full Name" fieldStatus={fieldStatus}>
 *     <FormInput {...getFieldProps('fullName')} placeholder="Your name" />
 *   </ValidatedField>
 *
 *   // react-select:
 *   <ValidatedField name="platform" label="Platform" fieldStatus={fieldStatus} errors={errors}>
 *     <Select {...getSelectProps('platform')} options={platformOptions} styles={getSelectStyles('platform', fieldStatus)} />
 *   </ValidatedField>
 *
 * PROPS:
 *   name        {string}  — matches the key in fieldStatus / errors
 *   fieldStatus {object}  — from useFormValidation hook
 *   errors      {object}  — from useFormValidation hook (optional, reads from fieldStatus if absent)
 *   label       {string}  — optional; rendered as <label> when provided
 *   labelStyle  {object}  — optional inline style for the label element
 *   required    {bool}    — shows a red asterisk in the label
 *   className   {string}  — extra class on the wrapper div
 *   children    {node}    — the actual input component
 *
 * DESIGN CONTRACT:
 *   - Uses only colours already in the project: #dc3545 (red) and #28a745 (green)
 *   - Uses material-icons already loaded in the project: 'error' and 'check_circle'
 *   - Does NOT modify layout, spacing, or any existing visual appearance
 *   - Valid / invalid state propagated to shards-react inputs via their own
 *     valid/invalid boolean props (is-valid/is-invalid CSS classes)
 *   - react-select and other custom inputs receive a wrapper div with
 *     vf-select--valid / vf-select--invalid class (styled in custom-layout.css)
 */

import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { FIELD_STATUS } from '@/utils/validation';

// ── Small helper: inject valid/invalid props into a single shards-react child ──
function cloneWithValidation(child, status) {
  if (!React.isValidElement(child)) return child;

  const isValid   = status === FIELD_STATUS.VALID;
  const isInvalid = status === FIELD_STATUS.INVALID;

  // Only inject for known shards-react components that accept these props.
  // react-select, plain <input>, and custom wrappers are handled differently.
  const type = child.type;
  const displayName = typeof type === 'function'
    ? (type.displayName || type.name || '')
    : '';

  const isShardsInput = ['FormInput', 'FormTextarea', 'FormSelect'].includes(displayName);

  if (isShardsInput) {
    return React.cloneElement(child, {
      valid:   isValid   || undefined,
      invalid: isInvalid || undefined,
    });
  }

  return child;
}

// ── Main component ─────────────────────────────────────────────────────────────

const ValidatedField = ({
  name,
  fieldStatus = {},
  errors = {},
  label,
  labelStyle,
  required = false,
  className,
  children,
  // 'isCustomInput' — set to true for react-select / custom wrappers so we
  // apply the border class on a wrapper div rather than trying to inject props
  isCustomInput = false,
  hideSuccessText = false,
}) => {
  const status     = fieldStatus[name] || FIELD_STATUS.NEUTRAL;
  const errorMsg   = errors[name];
  const isValid    = status === FIELD_STATUS.VALID;
  const isInvalid  = status === FIELD_STATUS.INVALID;
  const isNeutral  = status === FIELD_STATUS.NEUTRAL;

  return (
    <div className={classNames('vf-field', className)}>
      {/* Label */}
      {label && (
        <label className="main-sidebar__nav-title" style={labelStyle}>
          {label}
          {required && <span className="add-report__label-asterisk" aria-hidden="true"> *</span>}
        </label>
      )}

      {/* Input — either inject valid/invalid or wrap for custom inputs */}
      {isCustomInput ? (
        <div
          className={classNames({
            'vf-select--valid':   isValid,
            'vf-select--invalid': isInvalid,
          })}
        >
          {children}
        </div>
      ) : (
        cloneWithValidation(children, status)
      )}

      {/* Feedback message (Only show on error) */}
      {isInvalid && (
        <div
          className={classNames('vf-feedback', 'vf-feedback--invalid')}
          role="alert"
          aria-live="polite"
        >
          <i className="material-icons vf-feedback__icon" aria-hidden="true">
            error
          </i>
          <span className="vf-feedback__text">
            {errorMsg || 'Please check this field.'}
          </span>
        </div>
      )}
    </div>
  );
};

ValidatedField.propTypes = {
  name:          PropTypes.string.isRequired,
  fieldStatus:   PropTypes.object.isRequired,
  errors:        PropTypes.object,
  label:         PropTypes.string,
  labelStyle:    PropTypes.object,
  required:      PropTypes.bool,
  className:     PropTypes.string,
  children:      PropTypes.node.isRequired,
  isCustomInput: PropTypes.bool,
  hideSuccessText: PropTypes.bool,
};

export default ValidatedField;

