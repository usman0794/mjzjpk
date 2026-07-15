import React, { useMemo, useState } from "react";
import {
  Container, Row, Col, Card, CardBody, Form,
  FormInput, FormTextarea, FormSelect, Button, Alert
} from "shards-react";
import Select from "react-select";
import PageTitle from "@/components/common/PageTitle";
import ValidatedField from "@/components/common/ValidatedField";
import { useFormValidation, rules } from "@/utils/validation";
import {
  usePlatformOptions,
  useIncidentTypeOptions,
  useAddReport
} from "@/views/admin/reports/addReportHooks";

const labelStyle = { color: "rgb(134, 142, 150)", display: "block", fontWeight: "bold" };

// Validation schema — lenient for admin (no evidence upload required)
const buildSchema = () => ({
  scammerName:    [rules.required("Scammer name / profile link is required.")],
  platform:       [rules.required("Platform is required.")],
  incidentType:   [rules.required("Please select a scam category.")],
  reporterEmail:  [rules.required("Reporter email is required."), rules.email()],
  reporterPhone:  [rules.phone()],
  incidentDate:   [rules.required("Incident date is required.")],
  description:    [rules.required("A short description is required."), rules.minLength(10)]
});

// Admin's own "Add New Report" -- for logging a report that came in
// through a channel other than the in-app form (phone call, email, walk-in
// complaint). Deliberately lighter-weight: no evidence upload required.
const AddReportForm = () => {
  const platformOptions  = usePlatformOptions();
  const incidentOptions  = useIncidentTypeOptions();
  const { submitted, submitReport, resetSubmitted } = useAddReport();
  const [submitError, setSubmitError] = useState("");

  const schema = useMemo(() => buildSchema(), []);
  const { values, errors, fieldStatus, getFieldProps, handleSubmit, resetForm, setAllValues } =
    useFormValidation(schema, {
      scammerName:   "",
      platform:      "",
      incidentType:  "",
      reporterEmail: "",
      reporterPhone: "",
      incidentDate:  "",
      description:   ""
    });

  const handleAddAnother = () => {
    resetForm();
    resetSubmitted();
    setSubmitError("");
  };

  const onSubmit = async (vals) => {
    setSubmitError("");
    try {
      await submitReport(vals);
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to submit report. Please try again."
      );
    }
  };

  return (
    <Container fluid className="main-content-container px-4">
      <Row noGutters className="page-header py-4">
        <PageTitle title="Add New Report" subtitle="Reports" className="text-sm-left mb-3" />
      </Row>

      <Card small className="mb-4">
        <CardBody>
          {submitted ? (
            <div className="text-center py-5">
              <i className="material-icons text-success mb-2" style={{ fontSize: 64 }}>check_circle</i>
              <h5>Report logged</h5>
              <p className="text-muted">The report has been added and will appear in All Reports.</p>
              <Button theme="primary" onClick={handleAddAnother}>Add Another Report</Button>
            </div>
          ) : (
            <Form onSubmit={handleSubmit(onSubmit)}>
              {submitError && (
                <Alert theme="danger" className="d-flex align-items-center mb-3">
                  <i className="material-icons mr-2">error_outline</i>
                  {submitError}
                </Alert>
              )}

              <Row form>
                {/* Scammer Name */}
                <Col md="6" className="form-group mb-3">
                  <ValidatedField name="scammerName" label="Scammer Name / Profile Link" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
                    <FormInput placeholder="e.g. facebook.com/seller.123" {...getFieldProps("scammerName")} />
                  </ValidatedField>
                </Col>

                {/* Platform — Select dropdown (sends ObjectId to backend) */}
                <Col md="6" className="form-group mb-3">
                  <label style={labelStyle}>
                    Platform <span className="text-danger">*</span>
                  </label>
                  <Select
                    options={platformOptions}
                    value={platformOptions.find(o => o.value === values.platform) || null}
                    onChange={(opt) => {
                      const fakeEvent = { target: { name: "platform", value: opt ? opt.value : "" } };
                      getFieldProps("platform").onChange(fakeEvent);
                    }}
                    onBlur={() => getFieldProps("platform").onBlur({ target: { name: "platform" } })}
                    placeholder="Select platform"
                    isClearable
                    classNamePrefix="react-select"
                    styles={{
                      control: (base) => ({
                        ...base,
                        borderColor: errors.platform ? '#c32227' : base.borderColor
                      })
                    }}
                  />
                  {errors.platform && (
                    <div className="invalid-feedback d-block" style={{ fontSize: "0.8rem" }}>{errors.platform}</div>
                  )}
                  {platformOptions.length === 0 && (
                    <Alert theme="warning" className="mt-2 mb-0 py-2 px-3 small">
                      No active platforms yet — add one first.
                    </Alert>
                  )}
                </Col>

                {/* Scam Category — Select dropdown (sends ObjectId to backend) */}
                <Col md="6" className="form-group mb-3">
                  <label style={labelStyle}>
                    Scam Category <span className="text-danger">*</span>
                  </label>
                  <Select
                    options={incidentOptions}
                    value={incidentOptions.find(o => o.value === values.incidentType) || null}
                    onChange={(opt) => {
                      const fakeEvent = { target: { name: "incidentType", value: opt ? opt.value : "" } };
                      getFieldProps("incidentType").onChange(fakeEvent);
                    }}
                    onBlur={() => getFieldProps("incidentType").onBlur({ target: { name: "incidentType" } })}
                    placeholder="Select scam category"
                    isClearable
                    classNamePrefix="react-select"
                    styles={{
                      control: (base) => ({
                        ...base,
                        borderColor: errors.incidentType ? '#c32227' : base.borderColor
                      })
                    }}
                  />
                  {errors.incidentType && (
                    <div className="invalid-feedback d-block" style={{ fontSize: "0.8rem" }}>{errors.incidentType}</div>
                  )}
                  {incidentOptions.length === 0 && (
                    <Alert theme="warning" className="mt-2 mb-0 py-2 px-3 small">
                      No active scam categories yet — add one first.
                    </Alert>
                  )}
                </Col>

                {/* Incident Date */}
                <Col md="6" className="form-group mb-3">
                  <ValidatedField name="incidentDate" label="Date of Incident" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
                    <FormInput
                      type="date"
                      max={new Date().toISOString().split("T")[0]}
                      {...getFieldProps("incidentDate")}
                    />
                  </ValidatedField>
                </Col>

                {/* Reporter Email */}
                <Col md="6" className="form-group mb-3">
                  <ValidatedField name="reporterEmail" label="Reporter Email" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
                    <FormInput
                      type="email"
                      placeholder="e.g. reporter@email.com"
                      {...getFieldProps("reporterEmail")}
                    />
                  </ValidatedField>
                </Col>

                {/* Reporter Phone (optional) */}
                <Col md="6" className="form-group mb-3">
                  <ValidatedField name="reporterPhone" label="Reporter Phone (optional)" fieldStatus={fieldStatus} errors={errors} labelStyle={labelStyle}>
                    <FormInput
                      placeholder="e.g. +923001234567"
                      {...getFieldProps("reporterPhone")}
                    />
                  </ValidatedField>
                </Col>

                {/* Description */}
                <Col md="12" className="form-group mb-3">
                  <ValidatedField name="description" label="Description" fieldStatus={fieldStatus} errors={errors} required labelStyle={labelStyle}>
                    <FormTextarea
                      rows="4"
                      placeholder="What happened, as reported to you"
                      {...getFieldProps("description")}
                    />
                  </ValidatedField>
                </Col>
              </Row>

              <div className="pt-2">
                <Button theme="accent" type="submit" className="mr-2 px-4">Save Report</Button>
                <Button theme="white" type="button" outline className="px-4" onClick={() => { resetForm(); setSubmitError(""); }}>Reset Form</Button>
              </div>
            </Form>
          )}
        </CardBody>
      </Card>
    </Container>
  );
};

export default AddReportForm;
