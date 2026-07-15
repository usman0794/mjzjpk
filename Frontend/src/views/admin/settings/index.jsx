import React, { useState } from "react";
import {
  Container, Row, Col, Card, CardHeader, CardBody, Form, Button, FormSelect, Badge
} from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import { SkeletonForm } from "@/components/common/Skeleton";
import { useImageProviderSettings } from "@/store/hooks/useImageProviderSettings";

// Admin page to select the active image storage provider. Styled with the
// same shards-react building blocks as the existing Support Settings page so
// it blends into the current admin design without introducing anything new.
const AdminImageProviderSettings = () => {
  const { activeProvider, providers, updateProvider, isLoaded } = useImageProviderSettings();
  const [selected, setSelected] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);

  // The dropdown reflects the saved value until the admin changes it.
  const currentValue = selected != null ? selected : activeProvider || "";

  if (!isLoaded) {
    return (
      <Container fluid className="main-content-container px-4">
        <Row noGutters className="page-header py-4">
          <PageTitle sm="4" title="Image Provider" subtitle="Admin Content" className="text-sm-left" />
        </Row>
        <Row>
          <Col lg="8">
            <Card small className="mb-4">
              <CardBody>
                <SkeletonForm fields={2} />
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  const onSave = async (e) => {
    e.preventDefault();
    try {
      setSaveError(null);
      setSaving(true);
      await updateProvider(currentValue);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err) {
      setSaveSuccess(false);
      setSaveError(err || "Failed to update the image provider.");
    } finally {
      setSaving(false);
    }
  };

  const activeMeta = providers.find((p) => p.key === currentValue);
  const isSelectedConfigured = activeMeta ? activeMeta.configured : true;

  return (
    <Container fluid className="main-content-container px-4">
      <Row noGutters className="page-header py-4">
        <PageTitle sm="4" title="Image Provider" subtitle="Admin Content" className="text-sm-left" />
      </Row>

      <Form onSubmit={onSave}>
        <Row>
          <Col lg="8">
            <Card small className="mb-4">
              <CardHeader className="border-bottom">
                <h6 className="m-0">Image Storage Provider</h6>
              </CardHeader>
              <CardBody>
                {saveSuccess && (
                  <div className="alert alert-success d-flex align-items-center mb-4 rounded mx-0" role="alert">
                    <i className="material-icons mr-2">check_circle</i>
                    <span>Image provider updated successfully!</span>
                  </div>
                )}
                {saveError && (
                  <div className="alert alert-danger d-flex align-items-center mb-4 rounded mx-0" role="alert">
                    <i className="material-icons mr-2">error</i>
                    <span>{saveError}</span>
                  </div>
                )}

                <p className="text-muted">
                  Choose where newly uploaded images (profile pictures and report
                  evidence) are stored. Only one provider can be active at a time,
                  and the selected provider controls all new uploads.
                </p>

                <Row>
                  <Col md="6" className="mb-3">
                    <label htmlFor="activeProvider">Active Provider</label>
                    <FormSelect
                      id="activeProvider"
                      value={currentValue}
                      onChange={(e) => setSelected(e.target.value)}
                    >
                      {providers.map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.label}{!p.configured ? " (not configured)" : ""}
                        </option>
                      ))}
                    </FormSelect>
                  </Col>
                  <Col md="6" className="mb-3 d-flex align-items-end">
                    <span>
                      Status:{" "}
                      {isSelectedConfigured ? (
                        <Badge theme="success">Ready</Badge>
                      ) : (
                        <Badge theme="warning">Credentials required</Badge>
                      )}
                    </span>
                  </Col>
                </Row>

                {!isSelectedConfigured && (
                  <div className="alert alert-warning rounded mx-0" role="alert">
                    <i className="material-icons mr-2 align-middle">info</i>
                    <span className="align-middle">
                      This provider has no API credentials configured yet. Uploads will
                      fail until credentials are added to the backend environment. Select
                      <strong> Local Storage </strong> to keep uploads working in the meantime.
                    </span>
                  </div>
                )}

                <hr className="my-4" />
                <div className="d-flex justify-content-end">
                  <Button theme="white" type="button" className="mr-2" onClick={() => setSelected(null)}>
                    Discard
                  </Button>
                  <Button theme="primary" type="submit" disabled={saving}>
                    <i className="material-icons mr-1">save</i> Save Settings
                  </Button>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default AdminImageProviderSettings;
