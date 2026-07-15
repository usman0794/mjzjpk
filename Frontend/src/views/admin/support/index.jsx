import React, { useState, useEffect } from "react";
import {
  Container, Row, Col, Card, CardHeader, CardBody, Form, Button,
  ListGroup, ListGroupItem, Badge, FormInput, FormSelect, InputGroup, InputGroupAddon, FormTextarea
} from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import ValidatedField from "@/components/common/ValidatedField";
import { useFormValidation, rules } from "@/utils/validation";
import { useSupportSettings } from "@/store/hooks/useSupportSettings";
import { SkeletonForm } from "@/components/common/Skeleton";
import { countryCodeOptions } from "@/utils/constants";

const AdminSupportSettings = () => {
  const { settings, updateSettings, isLoaded } = useSupportSettings();
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const schema = {
    companyName: [rules.required("Company Name is required")],
    supportEmail: [rules.required("Support Email is required"), rules.email("Invalid email")],
    phoneNumbers: [rules.required("Phone Numbers are required")],
    whatsappNumber: [],
    businessHours: [],
    supportDescription: [rules.required("Support Description is required")]
  };

  const {
    values,
    errors,
    fieldStatus,
    getFieldProps,
    getSelectProps,
    setValue,
    setAllValues,
    handleSubmit
  } = useFormValidation(schema, settings);

  // Sync settings when loaded
  useEffect(() => {
    if (isLoaded) {
      setAllValues(settings);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, settings]);

  if (!isLoaded) {
    return (
      <Container fluid className="main-content-container px-4">
        <Row noGutters className="page-header py-4">
          <PageTitle sm="4" title="Support Settings" subtitle="Admin Content" className="text-sm-left" />
        </Row>
        <Row>
          <Col lg="8">
            <Card small className="mb-4">
              <CardBody>
                <SkeletonForm fields={5} />
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  const onSave = async (formValues) => {
    try {
      setSaveError(null);
      await updateSettings({
        ...formValues
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err) {
      setSaveSuccess(false);
      setSaveError(err || "Failed to update support settings.");
    }
  };

  const splitPhone = (phoneStr) => {
    if (!phoneStr) return { code: '+92', part: '' };
    const match = countryCodeOptions.find(c => phoneStr.startsWith(c.value));
    if (match) return { code: match.value, part: phoneStr.substring(match.value.length) };
    return { code: '+92', part: phoneStr.replace(/^\+92/, '') };
  };

  const currentPhoneSplit = splitPhone(values.phoneNumbers);
  const currentWaSplit = splitPhone(values.whatsappNumber);

  const handlePhoneChange = (type, fieldName, currentSplit) => (e) => {
    const val = e.target.value;
    const newPhone = type === 'code' ? val + currentSplit.part : currentSplit.code + val;
    getFieldProps(fieldName).onChange({ target: { name: fieldName, value: newPhone } });
  };

  return (
    <Container fluid className="main-content-container px-4">
      <Row noGutters className="page-header py-4">
        <PageTitle sm="4" title="Support Settings" subtitle="Admin Content" className="text-sm-left" />
      </Row>



      <Form onSubmit={handleSubmit(onSave)}>
        <Row>
          <Col lg="8">
            <Card small className="mb-4">
              <CardHeader className="border-bottom">
                <h6 className="m-0">General Details</h6>
              </CardHeader>
              <CardBody>
                {saveSuccess && (
                  <div className="alert alert-success d-flex align-items-center mb-4 rounded mx-0" role="alert" style={{ fontSize: '14px', padding: '12px 16px' }}>
                    <i className="material-icons mr-2" style={{ fontSize: '20px' }}>check_circle</i>
                    <span>Support settings updated successfully!</span>
                  </div>
                )}
                {saveError && (
                  <div className="alert alert-danger d-flex align-items-center mb-4 rounded mx-0" role="alert" style={{ fontSize: '14px', padding: '12px 16px' }}>
                    <i className="material-icons mr-2" style={{ fontSize: '20px' }}>error</i>
                    <span>{saveError}</span>
                  </div>
                )}
                <Row>
                  <Col md="6" className="mb-3">
                    <ValidatedField
                      name="companyName"
                      label="Company Name"
                      fieldStatus={fieldStatus}
                      errors={errors}
                    >
                      <FormInput type="text" {...getFieldProps("companyName")} />
                    </ValidatedField>
                  </Col>
                  <Col md="6" className="mb-3">
                    <ValidatedField
                      name="supportEmail"
                      label="Support Email"
                      fieldStatus={fieldStatus}
                      errors={errors}
                    >
                      <FormInput type="email" {...getFieldProps("supportEmail")} />
                    </ValidatedField>
                  </Col>
                  <Col md="6" className="mb-3">
                    <ValidatedField name="phoneNumbers" label="Phone Numbers" fieldStatus={fieldStatus} errors={errors}>
                      <InputGroup>
                        <InputGroupAddon type="prepend">
                          <FormSelect
                            value={currentPhoneSplit.code}
                            onChange={handlePhoneChange('code', 'phoneNumbers', currentPhoneSplit)}
                            style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, minWidth: '80px' }}
                          >
                            {countryCodeOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.value}</option>
                            ))}
                          </FormSelect>
                        </InputGroupAddon>
                        <FormInput
                          id="phoneNumbers"
                          value={currentPhoneSplit.part}
                          onChange={handlePhoneChange('part', 'phoneNumbers', currentPhoneSplit)}
                          onBlur={getFieldProps('phoneNumbers').onBlur}
                        />
                      </InputGroup>
                    </ValidatedField>
                  </Col>
                  <Col md="6" className="mb-3">
                    <ValidatedField name="whatsappNumber" label="WhatsApp Number" fieldStatus={fieldStatus} errors={errors}>
                      <InputGroup>
                        <InputGroupAddon type="prepend">
                          <FormSelect
                            value={currentWaSplit.code}
                            onChange={handlePhoneChange('code', 'whatsappNumber', currentWaSplit)}
                            style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, minWidth: '80px' }}
                          >
                            {countryCodeOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.value}</option>
                            ))}
                          </FormSelect>
                        </InputGroupAddon>
                        <FormInput
                          id="whatsappNumber"
                          value={currentWaSplit.part}
                          onChange={handlePhoneChange('part', 'whatsappNumber', currentWaSplit)}
                          onBlur={getFieldProps('whatsappNumber').onBlur}
                        />
                      </InputGroup>
                    </ValidatedField>
                  </Col>
                  <Col md="6" className="mb-3">
                    <ValidatedField name="businessHours" label="Business Hours" fieldStatus={fieldStatus} errors={errors}>
                      <FormInput
                        id="businessHours"
                        placeholder="e.g. Mon-Fri, 9:00 AM - 6:00 PM"
                        {...getFieldProps("businessHours")}
                      />
                    </ValidatedField>
                  </Col>
                  <Col md="12">
                    <ValidatedField name="supportDescription" label="Support Description" fieldStatus={fieldStatus} errors={errors}>
                      <FormTextarea
                        id="supportDescription"
                        rows="3"
                        {...getFieldProps("supportDescription")}
                      />
                    </ValidatedField>
                  </Col>
                </Row>

                <hr className="my-4" />
                <div className="d-flex justify-content-between align-items-center">
                  <span className="d-flex align-items-center">
                    <i className="material-icons mr-1 text-muted">visibility</i>
                    <strong className="mr-2 text-muted">Visibility:</strong> 
                    <a href="/support" target="_blank" rel="noopener noreferrer" className="text-primary font-weight-bold">
                      View Public Page
                    </a>
                  </span>
                  <div>
                    <Button theme="white" type="button" className="mr-2" onClick={() => window.location.reload()}>Discard</Button>
                    <Button theme="primary" type="submit">
                      <i className="material-icons mr-1">save</i> Save Settings
                    </Button>
                  </div>
                </div>

              </CardBody>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default AdminSupportSettings;


