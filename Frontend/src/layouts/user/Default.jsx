import React from "react";
import PropTypes from "prop-types";
import { Container, Row, Col } from "shards-react";

import MainNavbar from "@/components/layout/MainNavbar/MainNavbar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";

const DefaultLayout = ({ children, noNavbar = false }) => (
  <Container fluid>
    <Row>
      <Col className="main-content p-0 pb-5" tag="main">
        {!noNavbar && <MainNavbar />}
        {children}
      </Col>
    </Row>
    <MobileBottomNav />
  </Container>
);

DefaultLayout.propTypes = {
  /**
   * Whether to display the navbar, or not.
   */
  noNavbar: PropTypes.bool
};

export default DefaultLayout;
