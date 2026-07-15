/**
 * lib/validation.js
 * =================
 * Central validation system for the entire app.
 *
 * ARCHITECTURE:
 *   rules.*        — pure functions: (value) => errorString | null
 *   useFormValidation(schema, initialValues)
 *                  — React hook that drives one form:
 *                    - tracks value / touched / error per field
 *                    - real-time validation once a field has been touched
 *                    - exposes getFieldProps() for native shards-react inputs
 *                    - exposes getSelectProps() for react-select fields
 *                    - handleSubmit(onValid) validates all, focuses first error
 *                    - setServerErrors(map) merges server-side errors via same UI
 *
 * USAGE (AddReportPlaceholder, UserAccountDetails, ChangePasswordForm):
 *
 *   const schema = {
 *     fullName: [rules.required('Full Name is required')],
 *     email:    [rules.required(), rules.email()],
 *   };
 *
 *   const { getFieldProps, getSelectProps, handleSubmit, fieldStatus } = useFormValidation(schema, {
 *     fullName: user?.name ?? '',
 *     email:    user?.email ?? '',
 *   });
 *
 *   // In JSX — native shards-react input:
 *   <ValidatedField name="fullName" label="Full Name" fieldStatus={fieldStatus}>
 *     <FormInput {...getFieldProps('fullName')} placeholder="..." />
 *   </ValidatedField>
 *
 *   // React-select:
 *   <ValidatedField name="platform" label="Platform" fieldStatus={fieldStatus}>
 *     <Select {...getSelectProps('platform')} options={platformOptions} />
 *   </ValidatedField>
 */

import { useState, useRef, useCallback } from 'react';

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------

export const rules = {
  /**
   * Field must be non-empty (after trim).
   */
  required: (msg = 'This field is required.') =>
    (value) => {
      if (value === null || value === undefined) return msg;
      // react-select value is an object/array; everything else convert to string
      if (typeof value === 'object') {
        if (Array.isArray(value)) return value.length === 0 ? msg : null;
        return msg; // null already handled above, so object means nothing selected
      }
      return String(value).trim() === '' ? msg : null;
    },

  /**
   * Must be a valid email address.
   */
  email: (msg = 'Please enter a valid email address.') =>
    (value) => {
      if (!value || String(value).trim() === '') return null; // let required() handle empty
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(String(value).trim()) ? null : msg;
    },

  /**
   * International phone: Country code + number.
   * Accepts E.164 format (e.g. +923001234567).
   */
  phone: (msg = 'Enter a valid international phone number (e.g. +923001234567).') =>
    (value) => {
      if (!value || String(value).trim() === '') return null;
      const digits = String(value).replace(/[\s\-().]/g, '');
      return /^\+[1-9]\d{6,14}$/.test(digits) ? null : msg;
    },

  /**
   * Minimum character length (after trim).
   */
  minLength: (min, msg) =>
    (value) => {
      if (!value || String(value).trim() === '') return null;
      const effective = msg || `Must be at least ${min} characters.`;
      return String(value).trim().length < min ? effective : null;
    },

  /**
   * Maximum character length.
   */
  maxLength: (max, msg) =>
    (value) => {
      if (!value) return null;
      const effective = msg || `Must be no more than ${max} characters.`;
      return String(value).length > max ? effective : null;
    },

  /**
   * Must match another field's current value. Pass a getter function so the
   * rule always reads the live value, not a stale closure copy.
   *   rules.matches(() => values.newPassword, 'Passwords must match.')
   */
  matches: (getOtherValue, msg = 'Values do not match.') =>
    (value) => {
      if (!value) return null;
      return value === getOtherValue() ? null : msg;
    },

  /**
   * Generic regex pattern.
   */
  pattern: (regex, msg = 'Invalid format.') =>
    (value) => {
      if (!value || String(value).trim() === '') return null;
      return regex.test(String(value)) ? null : msg;
    },

  /**
   * Password strength: 6+ chars, at least 1 upper, 1 lower, 1 digit, 1 special.
   */
  strongPassword: (msg = 'Password must be 6+ characters with uppercase, lowercase, number and special character.') =>
    (value) => {
      if (!value || String(value).trim() === '') return null;
      const v = String(value);
      if (v.length < 6) return msg;
      if (!/[A-Z]/.test(v)) return msg;
      if (!/[a-z]/.test(v)) return msg;
      if (!/[0-9]/.test(v)) return msg;
      if (!/[^A-Za-z0-9]/.test(v)) return msg;
      return null;
    },
};

// ---------------------------------------------------------------------------
// Validation status constants (used by ValidatedField)
// ---------------------------------------------------------------------------

export const FIELD_STATUS = {
  NEUTRAL: 'neutral',  // not yet touched
  VALID:   'valid',
  INVALID: 'invalid',
};

// ---------------------------------------------------------------------------
// useFormValidation hook
// ---------------------------------------------------------------------------

/**
 * @param {Object} schema         — { fieldName: [ruleFn, ruleFn, ...], ... }
 * @param {Object} initialValues  — { fieldName: initialValue, ... }
 * @returns hook API (see below)
 */
export function useFormValidation(schema = {}, initialValues = {}) {
  const [values,  setValues]  = useState(() => ({ ...initialValues }));
  const [touched, setTouched] = useState({});
  const [errors,  setErrors]  = useState({});

  // Refs map for focus-on-first-error behaviour (callback ref style, which is
  // what shards-react's innerRef expects).
  const fieldRefs = useRef({});

  // ── Run all rules for one field ────────────────────────────────────────────
  const validateField = useCallback((name, value, currentValues) => {
    const fieldRules = schema[name];
    if (!fieldRules || fieldRules.length === 0) return null;
    for (const rule of fieldRules) {
      // Pass currentValues so rules.matches() can read sibling fields
      const err = rule(value, currentValues);
      if (err) return err;
    }
    return null;
  }, [schema]);

  // ── Run all rules for all fields, return errors map ────────────────────────
  const validateAll = useCallback((currentValues) => {
    const nextErrors = {};
    for (const name of Object.keys(schema)) {
      const err = validateField(name, currentValues[name], currentValues);
      if (err) nextErrors[name] = err;
    }
    return nextErrors;
  }, [schema, validateField]);

  // ── Derived "status" for ValidatedField ────────────────────────────────────
  const fieldStatus = {};
  for (const name of Object.keys(schema)) {
    if (!touched[name]) {
      fieldStatus[name] = FIELD_STATUS.NEUTRAL;
    } else if (errors[name]) {
      fieldStatus[name] = FIELD_STATUS.INVALID;
    } else {
      fieldStatus[name] = FIELD_STATUS.VALID;
    }
  }

  // ── Change handler used by native inputs ───────────────────────────────────
  const handleChange = useCallback((name, rawValue) => {
    const nextValues = { ...values, [name]: rawValue };
    setValues(nextValues);

    // Only revalidate in real-time once the field has been touched
    if (touched[name]) {
      const err = validateField(name, rawValue, nextValues);
      setErrors(prev => ({ ...prev, [name]: err || undefined }));
    }
  }, [values, touched, validateField]);

  // ── Blur handler — marks field as touched, triggers first validation ────────
  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const err = validateField(name, values[name], values);
    setErrors(prev => ({ ...prev, [name]: err || undefined }));
  }, [values, validateField]);

  // ── Register a DOM ref (callback ref format for shards-react's innerRef) ───
  const registerRef = useCallback((name) => (el) => {
    if (el) fieldRefs.current[name] = el;
  }, []);

  // ── Focus and scroll to the first invalid field ─────────────────────────────
  const focusFirstError = useCallback((errorsMap) => {
    const schemaKeys = Object.keys(schema);
    for (const name of schemaKeys) {
      if (errorsMap[name]) {
        const el = fieldRefs.current[name];
        if (el) {
          // shards-react wraps inputs in a div; the actual <input> may be a child
          const input = (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')
            ? el
            : el.querySelector('input, textarea, select');
          if (input) {
            input.scrollIntoView({ behavior: 'smooth', block: 'center' });
            input.focus();
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
        break;
      }
    }
  }, [schema]);

  // ── handleSubmit — mark all touched, validate all, call onValid if clean ────
  const handleSubmit = useCallback((onValid) => (e) => {
    if (e && e.preventDefault) e.preventDefault();

    // Mark every field as touched so errors become visible
    const allTouched = {};
    for (const name of Object.keys(schema)) {
      allTouched[name] = true;
    }
    setTouched(allTouched);

    const nextErrors = validateAll(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    if (typeof onValid === 'function') {
      onValid(values);
    }
  }, [schema, values, validateAll, focusFirstError]);

  // ── setServerErrors — merge server-side errors into the same UI ────────────
  const setServerErrors = useCallback((serverErrors) => {
    // Mark those fields as touched so the error banner shows immediately
    const touchedFields = {};
    for (const name of Object.keys(serverErrors)) {
      touchedFields[name] = true;
    }
    setTouched(prev => ({ ...prev, ...touchedFields }));
    setErrors(prev => ({ ...prev, ...serverErrors }));
  }, []);

  // ── setValue — imperatively set a field value (geolocation auto-fill, etc.) ─
  const setValue = useCallback((name, value) => {
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    if (touched[name]) {
      const err = validateField(name, value, nextValues);
      setErrors(prev => ({ ...prev, [name]: err || undefined }));
    }
  }, [values, touched, validateField]);

  // ── setAllValues — imperatively set multiple field values at once ─────────
  const setAllValues = useCallback((newValuesMap) => {
    setValues(prev => ({ ...prev, ...newValuesMap }));
  }, []);

  // ── resetForm — clear all state back to initialValues ─────────────────────
  const resetForm = useCallback(() => {
    setValues({ ...initialValues });
    setTouched({});
    setErrors({});
  }, [initialValues]);

  // ── getFieldProps — props for shards-react FormInput / FormTextarea / FormSelect
  // The consumer uses: <FormInput {...getFieldProps('name')} />
  const getFieldProps = useCallback((name) => ({
    value: values[name] ?? '',
    onChange: (e) => handleChange(name, e.target.value),
    onBlur:  () => handleBlur(name),
    // shards-react's valid/invalid boolean props drive is-valid/is-invalid CSS
    valid:   touched[name] && !errors[name],
    invalid: touched[name] &&  Boolean(errors[name]),
    innerRef: registerRef(name),
  }), [values, touched, errors, handleChange, handleBlur, registerRef]);

  // ── getSelectProps — props for react-select (uncontrolled-style) ───────────
  const getSelectProps = useCallback((name) => ({
    value:    values[name] ?? null,
    onChange: (option) => {
      handleChange(name, option);
      // react-select doesn't fire onBlur when an option is selected, so touch here
      setTouched(prev => ({ ...prev, [name]: true }));
      const nextValues = { ...values, [name]: option };
      const err = validateField(name, option, nextValues);
      setErrors(prev => ({ ...prev, [name]: err || undefined }));
    },
    onBlur: () => handleBlur(name),
  }), [values, touched, errors, handleChange, handleBlur, validateField]);

  return {
    values,
    errors,
    touched,
    fieldStatus,
    getFieldProps,
    getSelectProps,
    setValue,
    handleSubmit,
    setServerErrors,
    resetForm,
    registerRef,
    setAllValues,
  };
}
