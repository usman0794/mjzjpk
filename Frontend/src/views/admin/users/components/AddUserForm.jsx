import React from "react";
import { Container, Row, Card, CardBody, CardHeader } from "shards-react";

import PageTitle from "@/components/common/PageTitle";

// Placeholder "Add New" user page. Ready for a real form to be dropped in.
const AddUserForm = () => (
  <Container fluid className="main-content-container px-4">
    <Row noGutters className="page-header py-4">
      <PageTitle title="Add New User" subtitle="Users" className="text-sm-left mb-3" />
    </Row>

    <Row>
      <Card small className="col-12 mb-4">
        <CardHeader className="border-bottom">
          <h6 className="m-0">Add New User</h6>
        </CardHeader>
        <CardBody className="p-0 pb-3">
          <div className="px-4 py-3 text-muted">
            Add-user form goes here.
          </div>
        </CardBody>
      </Card>
    </Row>
  </Container>
);

export default AddUserForm;
