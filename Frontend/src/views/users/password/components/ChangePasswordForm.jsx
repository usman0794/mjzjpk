import React, { useMemo, useState } from "react";
import { Row, Col, Form, FormInput, Button } from "shards-react";
import "@/assets/styles/ChangePassword.css";

import ValidatedField from "@/components/common/ValidatedField";
import { useFormValidation, rules } from "@/utils/validation";
import authService from "@/services/authService";

const labelStyle = { color: 'rgb(134, 142, 150)', display: 'block', fontWeight: 'bold' };

const ChangePasswordForm = () => {
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Schema is built inside the component so rules.matches() can close over
  // a live getter for values.newPassword via the hook's own values reference.
  const valuesRef = React.useRef({});

  const schema = useMemo(() => ({
    oldPassword: [
      rules.required('Old Password is required.'),
    ],
    newPassword: [
      rules.required('New Password is required.'),
      rules.strongPassword(),
    ],
    confirmPassword: [
      rules.required('Please confirm your new password.'),
      rules.matches(
        () => valuesRef.current.newPassword,
        'Passwords do not match.'
      ),
    ],
  }), []);

  const {
    values, errors, fieldStatus,
    getFieldProps, handleSubmit, resetForm,
  } = useFormValidation(schema, {
    oldPassword:     '',
    newPassword:     '',
    confirmPassword: '',
  });

  // Keep the ref in sync with the latest values so the matches() rule always
  // reads the current newPassword when confirmPassword is re-validated.
  valuesRef.current = values;

  const onValidSubmit = async (formValues) => {
    setSubmitError("");
    try {
      // Backend integration: Real POST /api/v1/auth/change-password call
      await authService.changePassword({
        currentPassword: formValues.oldPassword,
        newPassword: formValues.newPassword,
        confirmPassword: formValues.confirmPassword
      });
      setSubmitSuccess(true);
      resetForm();
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to change your password. Please try again.";
      setSubmitError(message);
    }
  };

  return (
    <Form noValidate onSubmit={handleSubmit(onValidSubmit)}>
      <Row>
        <Col sm="12">
          {submitSuccess && (
            <div className="alert alert-success d-flex align-items-center mb-4 rounded" role="alert">
              <i className="material-icons mr-2">check_circle</i>
              <span>Password updated successfully!</span>
            </div>
          )}

          {submitError && (
            <div className="alert alert-danger d-flex align-items-center mb-4 rounded" role="alert">
              <i className="material-icons mr-2">error</i>
              <span>{submitError}</span>
            </div>
          )}

          <div className="mb-4 mt-2 p-3 rounded" style={{ backgroundColor: '#f8f9fa', borderLeft: '4px solid #007bff', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
            <div className="d-flex align-items-center mb-2">
              <i className="material-icons text-primary mr-2" style={{ fontSize: '20px' }}>info</i>
              <strong style={{ color: '#3d5170', fontSize: '1.05rem' }}>Password Requirements</strong>
            </div>
            <p className="m-0" style={{ color: '#5a6169', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Your password must be at least <strong>6 characters</strong> long, and contain at least <strong>1 Uppercase</strong>, <strong>1 Lowercase</strong>, <strong>1 Numeric</strong> and <strong>1 special character</strong>.
            </p>
          </div>

          {/* Old Password */}
          <div className="form-group">
            <ValidatedField name="oldPassword" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Old Password">
              <FormInput
                type="password"
                id="current_password"
                {...getFieldProps('oldPassword')}
                placeholder="Old Password"
              />
            </ValidatedField>
          </div>

          {/* New Password */}
          <div className="form-group">
            <ValidatedField name="newPassword" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="New Password">
              <FormInput
                type="password"
                id="new_password"
                {...getFieldProps('newPassword')}
                placeholder="New Password"
              />
            </ValidatedField>
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <ValidatedField name="confirmPassword" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Repeat Password">
              <FormInput
                type="password"
                id="new_password_confirmation"
                {...getFieldProps('confirmPassword')}
                placeholder="Type Again New Password"
              />
            </ValidatedField>
          </div>

          <hr />

          <div className="form-group">
            <Button type="submit" outline theme="primary" className="mr-2">
              Password Update Now
            </Button>
          </div>
        </Col>
      </Row>
    </Form>
  );
};

export default ChangePasswordForm;
