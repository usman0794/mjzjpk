import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Card, CardHeader, ListGroup, ListGroupItem,
  Row, Col, Form, FormInput, FormSelect, FormTextarea,
  Button, InputGroup, InputGroupAddon, InputGroupText,
} from "shards-react";
import ValidatedField from "@/components/common/ValidatedField";
import { useFormValidation, rules } from "@/utils/validation";
import { useAuth } from "@/store/hooks/useAuth";
import { countryCodeOptions } from "@/utils/constants";
import { useEffect } from "react";

const labelStyle = { color: '#868e96', display: 'block', fontWeight: 'bold' };

// ── Validation schema ─────────────────────────────────────────────────────────
const schema = {
  fullName:    [rules.required('Full Name is required.')],
  username:    [rules.required('Username is required.'), rules.minLength(3, 'Username must be at least 3 characters.')],
  email:       [rules.required('Email address is required.'), rules.email()],
  phone:       [rules.required('Phone number is required.'), rules.phone()],
  gender:      [rules.required('Please select your gender.')],
  description: [rules.minLength(10, 'Description must be at least 10 characters.')],
};

// ── Real submit (connected to backend) ──────────────────────────────────────────

const UserAccountDetails = ({ title = "Account Details" }) => {
  const { user, updateProfile } = useAuth();
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  const {
    values, errors, fieldStatus,
    getFieldProps, handleSubmit, resetForm, setAllValues
  } = useFormValidation(schema, {
    fullName:    user?.fullName || '',
    username:    user?.username || '',
    email:       user?.email || '',
    phone:       user?.phoneNumber || '',
    gender:      user?.gender || '',
    description: user?.description || '',
  });

  useEffect(() => {
    if (user) {
      setAllValues({
        fullName:    user.fullName || '',
        username:    user.username || '',
        email:       user.email || '',
        phone:       user.phoneNumber || '',
        gender:      user.gender || '',
        description: user.description || '',
      });
    }
  }, [user, setAllValues]);

  const onValidSubmit = async (formValues) => {
    try {
      await updateProfile({
        fullName: formValues.fullName,
        username: formValues.username,
        phoneNumber: formValues.phone,
        gender: formValues.gender,
        description: formValues.description
      }).unwrap();
      setSubmitError(null);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      setSubmitSuccess(false);
      setSubmitError(err || "Failed to update profile");
    }
  };
  const splitPhone = (phoneStr) => {
    if (!phoneStr) return { code: '+92', part: '' };
    const match = countryCodeOptions.find(c => phoneStr.startsWith(c.value));
    if (match) return { code: match.value, part: phoneStr.substring(match.value.length) };
    return { code: '+92', part: phoneStr.replace(/^\+92/, '') };
  };

  const currentPhoneSplit = splitPhone(values.phone);

  const handlePhoneChange = (type) => (e) => {
    const val = type === 'part' ? e.target.value.replace(/\D/g, '') : e.target.value;
    const newPhone = type === 'code' ? val + currentPhoneSplit.part : currentPhoneSplit.code + val;
    getFieldProps('phone').onChange({ target: { name: 'phone', value: newPhone } });
  };

  return (
    <Card small className="mb-4">
      <CardHeader className="border-bottom">
        <h6 className="m-0">{title}</h6>
      </CardHeader>
      <ListGroup flush>
        <ListGroupItem className="p-4">
          {submitSuccess && (
            <div className="alert alert-success d-flex align-items-center mb-4 rounded" role="alert">
              <i className="material-icons mr-2">check_circle</i>
              <span>Profile updated successfully!</span>
            </div>
          )}
          {submitError && (
            <div className="alert alert-danger d-flex align-items-center mb-4 rounded" role="alert">
              <i className="material-icons mr-2">error</i>
              <span>{submitError}</span>
            </div>
          )}
          <Form noValidate onSubmit={handleSubmit(onValidSubmit)}>
            <Row>
              <Col md="12">

                <Row form>
                  {/* Full Name */}
                  <Col md="5" className="form-group">
                    <ValidatedField name="fullName" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Full Name" hideSuccessText={submitSuccess}>
                      <FormInput
                        id="full_name"
                        {...getFieldProps('fullName')}
                        placeholder="Enter full name"
                      />
                    </ValidatedField>
                  </Col>

                  {/* Username */}
                  <Col md="7" className="form-group">
                    <ValidatedField name="username" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Username" hideSuccessText={submitSuccess}>
                      <InputGroup>
                        <InputGroupAddon type="prepend">
                          <InputGroupText>@</InputGroupText>
                        </InputGroupAddon>
                        <FormInput
                          id="username"
                          {...getFieldProps('username')}
                          placeholder="Enter username"
                        />
                      </InputGroup>
                    </ValidatedField>
                  </Col>
                </Row>

                <Row form>
                  {/* Email */}
                  <Col md="4" className="form-group">
                    <ValidatedField name="email" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Email Address" hideSuccessText={submitSuccess}>
                      <FormInput
                        type="email"
                        id="email"
                        {...getFieldProps('email')}
                        placeholder="Enter email"
                      />
                    </ValidatedField>
                  </Col>

                  {/* Phone */}
                  <Col md="4" className="form-group">
                    <ValidatedField name="phone" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Phone Number" hideSuccessText={submitSuccess}>
                      <InputGroup>
                        <InputGroupAddon type="prepend">
                          <FormSelect
                            value={currentPhoneSplit.code}
                            onChange={handlePhoneChange('code')}
                            style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, minWidth: '80px' }}
                          >
                            {countryCodeOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.value}
                              </option>
                            ))}
                          </FormSelect>
                        </InputGroupAddon>
                        <FormInput
                          id="phone"
                          value={currentPhoneSplit.part}
                          onChange={handlePhoneChange('part')}
                          onBlur={getFieldProps('phone').onBlur}
                          placeholder="3001234567"
                        />
                      </InputGroup>
                    </ValidatedField>
                  </Col>

                  {/* Gender */}
                  <Col md="4" className="form-group">
                    <ValidatedField name="gender" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Gender" hideSuccessText={submitSuccess}>
                      <FormSelect
                        id="gender"
                        {...getFieldProps('gender')}
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </FormSelect>
                    </ValidatedField>
                  </Col>
                </Row>

                <Row form>
                  {/* Description */}
                  <Col md="12" className="form-group">
                    <ValidatedField name="description" fieldStatus={fieldStatus} errors={errors} labelStyle={labelStyle} label="Description" hideSuccessText={submitSuccess}>
                      <FormTextarea
                        id="description"
                        {...getFieldProps('description')}
                        rows="3"
                        placeholder="Enter detailed description..."
                      />
                    </ValidatedField>
                  </Col>
                </Row>

                <hr />
                <div className="form-group col-md-4 px-0">
                  <Button type="submit" outline theme="primary" className="mb-2 mr-2">
                    Update Profile
                  </Button>
                </div>

              </Col>
            </Row>
          </Form>
        </ListGroupItem>
      </ListGroup>
    </Card>
  );
};

UserAccountDetails.propTypes = {
  title: PropTypes.string,
};

export default UserAccountDetails;



