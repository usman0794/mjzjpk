import React, { useState } from "react";
import { Container, Row, Col, Card, CardBody, Form, Button, FormInput, FormTextarea, InputGroup, InputGroupAddon, FormSelect } from "shards-react";
import ValidatedField from "@/components/common/ValidatedField";
import { useFormValidation, rules } from "@/utils/validation";
import { useSupportSettings } from "@/store/hooks/useSupportSettings";
import { useSupportMessages } from "@/store/hooks/useSupportMessages";
import { SkeletonForm } from "@/components/common/Skeleton";
import { countryCodeOptions, formatPhoneDisplay } from "@/utils/constants";
import "@/assets/styles/SupportPage.css"; // We'll create this or use inline styles

const schema = {
  fullName: [rules.required('Full Name is required.')],
  email: [rules.required('Email address is required.'), rules.email()],
  phone: [rules.required('Phone number is required.'), rules.phone()],
  subject: [rules.required('Subject is required.')],
  message: [rules.required('Message is required.')]
};

const SupportPage = () => {
  const { settings, isLoaded } = useSupportSettings();
  const { addMessage } = useSupportMessages();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const {
    values,
    errors,
    fieldStatus,
    getFieldProps,
    handleSubmit,
    resetForm
  } = useFormValidation(schema, {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const splitPhone = (phoneStr) => {
    if (!phoneStr) return { code: '+92', part: '' };
    const match = countryCodeOptions.find(c => phoneStr.startsWith(c.value));
    if (match) return { code: match.value, part: phoneStr.substring(match.value.length) };
    return { code: '+92', part: phoneStr.replace(/^\+92/, '') };
  };

  const currentPhoneSplit = splitPhone(values.phone);

  const handlePhoneChange = (type) => (e) => {
    const val = e.target.value;
    const newPhone = type === 'code' ? val + currentPhoneSplit.part : currentPhoneSplit.code + val;
    getFieldProps('phone').onChange({ target: { name: 'phone', value: newPhone } });
  };

  const onValidSubmit = async (formValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await addMessage({
        fullName: formValues.fullName,
        email: formValues.email,
        phone: formValues.phone,
        subject: formValues.subject,
        message: formValues.message
      }).unwrap();

      setSubmitSuccess(true);
      resetForm();
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      setSubmitError(err || "Failed to send your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isLoaded) return <div className="p-4"><SkeletonForm fields={4} /></div>;

  const {
    companyName = 'Support', supportEmail = '', phoneNumbers = '', whatsappNumber = '',
    businessHours = '', supportDescription = 'How can we help you today?'
  } = settings || {};

  const labelStyle = { color: '#868e96', display: 'block', fontWeight: 'bold' };

  return (
    <div className="support-page-wrapper">
      {/* Hero Section */}
      <div className="support-hero bg-primary text-white py-5 mb-5 text-center shadow-sm">
        <Container>
          <h1 className="text-white display-4 mb-3 font-weight-bold">How can we help you?</h1>
          <p className="lead text-white mx-auto" style={{ maxWidth: "700px" }}>
            {supportDescription}
          </p>
        </Container>
      </div>

      <Container fluid className="main-content-container px-4 pb-4">
        <Row>
          {/* Contact Information Cards */}
          <Col lg="4" md="12" className="mb-4">
            <h4 className="mb-4 font-weight-bold text-dark">Contact Information</h4>

            <Card small className="mb-4 support-contact-card border-0 shadow-sm">
              <CardBody className="d-flex align-items-center">
                <div className="support-icon-wrapper bg-soft-primary text-primary mr-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                  <i className="material-icons" style={{ fontSize: '24px' }}>email</i>
                </div>
                <div>
                  <h6 className="m-0 font-weight-bold">Email Us</h6>
                  <span className="text-muted">{supportEmail}</span>
                </div>
              </CardBody>
            </Card>

            <Card small className="mb-4 support-contact-card border-0 shadow-sm">
              <CardBody className="d-flex align-items-center">
                <div className="support-icon-wrapper bg-soft-success text-success mr-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                  <i className="material-icons" style={{ fontSize: '24px' }}>phone</i>
                </div>
                <div>
                  <h6 className="m-0 font-weight-bold">Call Us</h6>
                  <span className="text-muted">{formatPhoneDisplay(phoneNumbers)}</span>
                </div>
              </CardBody>
            </Card>

            {whatsappNumber && (
              <Card small className="mb-4 support-contact-card border-0 shadow-sm">
                <CardBody className="d-flex align-items-center">
                  <div className="support-icon-wrapper bg-soft-success text-success mr-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                    <i className="material-icons" style={{ fontSize: '24px' }}>chat</i>
                  </div>
                  <div>
                    <h6 className="m-0 font-weight-bold">WhatsApp</h6>
                    <span className="text-muted">{formatPhoneDisplay(whatsappNumber)}</span>
                  </div>
                </CardBody>
              </Card>
            )}

            {businessHours && (
              <Card small className="mb-4 support-contact-card border-0 shadow-sm">
                <CardBody className="d-flex align-items-center">
                  <div className="support-icon-wrapper bg-soft-primary text-primary mr-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                    <i className="material-icons" style={{ fontSize: '24px' }}>schedule</i>
                  </div>
                  <div>
                    <h6 className="m-0 font-weight-bold">Business Hours</h6>
                    <span className="text-muted">{businessHours}</span>
                  </div>
                </CardBody>
              </Card>
            )}

          </Col>

          {/* Contact Form */}
          <Col lg="8" md="12" className="mb-4">
            <h4 className="mb-4 font-weight-bold text-dark">Send us a Message</h4>
            <Card small className="mb-4 border-0 shadow-sm">
              <CardBody className="p-4 p-md-5">
                {submitSuccess && (
                  <div className="alert alert-success d-flex align-items-center mb-4 rounded" role="alert">
                    <i className="material-icons mr-2">check_circle</i>
                    <span>Message sent successfully! Our support team will get back to you soon.</span>
                  </div>
                )}
                {submitError && (
                  <div className="alert alert-danger d-flex align-items-center mb-4 rounded" role="alert">
                    <i className="material-icons mr-2">error</i>
                    <span>{submitError}</span>
                  </div>
                )}
                <Form onSubmit={handleSubmit(onValidSubmit)} noValidate>
                  <Row form>
                    <Col md="4" className="form-group mb-4">
                      <ValidatedField name="fullName" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Full Name">
                        <FormInput {...getFieldProps('fullName')} placeholder="Enter your full name" />
                      </ValidatedField>
                    </Col>
                    <Col md="4" className="form-group mb-4">
                      <ValidatedField name="email" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Email Address">
                        <FormInput type="email" {...getFieldProps('email')} placeholder="Enter your email address" />
                      </ValidatedField>
                    </Col>
                    <Col md="4" className="form-group mb-4">
                      <ValidatedField name="phone" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Phone Number">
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
                            value={currentPhoneSplit.part}
                            onChange={handlePhoneChange('part')}
                            onBlur={getFieldProps('phone').onBlur}
                            placeholder="3001234567" 
                          />
                        </InputGroup>
                      </ValidatedField>
                    </Col>
                    <Col md="12" className="form-group mb-4">
                      <ValidatedField name="subject" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Subject">
                        <FormInput {...getFieldProps('subject')} placeholder="What is this regarding?" />
                      </ValidatedField>
                    </Col>
                    <Col md="12" className="form-group mb-4">
                      <ValidatedField name="message" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle} label="Message">
                        <FormTextarea rows="5" {...getFieldProps('message')} placeholder="Write your message here..." />
                      </ValidatedField>
                    </Col>
                  </Row>
                  <Button theme="primary" type="submit" disabled={isSubmitting} className="px-5 shadow-sm">
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>

      </Container>
    </div>
  );
};

export default SupportPage;


