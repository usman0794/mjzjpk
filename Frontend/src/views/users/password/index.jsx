import React from "react";
import {
  Container, Row, Col, Card, CardHeader, ListGroup, ListGroupItem
} from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import ChangePasswordForm from "@/views/users/password/components/ChangePasswordForm";

const ChangePassword = () => {


  return (
    <Container fluid className="main-content-container px-4">
      <Row noGutters className="page-header py-4">
        <PageTitle
          title="New Password"
          subtitle="Update New Password"
          md="12"
          className="ml-sm-auto mr-sm-auto"
        />
      </Row>

      <Row>
        <Col lg="8" className="mb-4">
          <Card small className="mb-4">
            <CardHeader className="border-bottom">
              <h6 className="m-0">Update New Password</h6>
            </CardHeader>
            <ListGroup flush>
              <ListGroupItem className="p-4">
                <ChangePasswordForm />
              </ListGroupItem>
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ChangePassword;
