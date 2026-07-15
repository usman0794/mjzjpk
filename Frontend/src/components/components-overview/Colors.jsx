import React from "react";
import { Row, Col } from "shards-react";

const Colors = () => (
  <Row className="mb-2">
    <Col lg="12">
      <span className="d-block mb-2 text-muted colors-overview__label">
        <strong>Colors</strong>
      </span>
    </Col>

    <Col className="mb-4">
      <div className="bg-primary text-white text-center rounded p-3 colors-overview__swatch">
        Primary
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-secondary text-white text-center rounded p-3 colors-overview__swatch">
        Secondary
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-success text-white text-center rounded p-3 colors-overview__swatch">
        Success
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-info text-white text-center rounded p-3 colors-overview__swatch">
        Info
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-warning text-white text-center rounded p-3 colors-overview__swatch">
        Warning
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-danger text-white text-center rounded p-3 colors-overview__swatch">
        Danger
      </div>
    </Col>
    <Col className="mb-4">
      <div className="bg-dark text-white text-center rounded p-3 colors-overview__swatch">
        Dark
      </div>
    </Col>
  </Row>
);

export default Colors;
