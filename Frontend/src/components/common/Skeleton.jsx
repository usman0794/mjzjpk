import React from "react";
import { Card, CardBody, Row, Col } from "shards-react";

// Add some basic CSS for the skeleton animation if not present globally
const skeletonStyle = {
  backgroundColor: "#e2e5e7",
  backgroundImage: "linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0))",
  backgroundSize: "40px 100%",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "left -40px top 0",
  animation: "shine 1s ease infinite",
  borderRadius: "4px"
};

export const SkeletonText = ({ lines = 1, className = "" }) => {
  return (
    <div className={`skeleton-text ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{ ...skeletonStyle, height: "16px", marginBottom: "8px", width: i === lines - 1 && lines > 1 ? "60%" : "100%" }}></div>
      ))}
    </div>
  );
};

export const SkeletonCard = ({ style, className = "" }) => {
  return (
    <Card className={`mb-4 ${className}`} style={style}>
      <CardBody>
        <div style={{ ...skeletonStyle, height: "24px", width: "40%", marginBottom: "16px" }}></div>
        <SkeletonText lines={4} />
      </CardBody>
    </Card>
  );
};

export const SkeletonForm = ({ fields = 4, className = "" }) => {
  return (
    <Card className={`mb-4 ${className}`}>
      <CardBody>
        <div style={{ ...skeletonStyle, height: "28px", width: "30%", marginBottom: "24px" }}></div>
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="mb-3">
            <div style={{ ...skeletonStyle, height: "14px", width: "20%", marginBottom: "8px" }}></div>
            <div style={{ ...skeletonStyle, height: "38px", width: "100%" }}></div>
          </div>
        ))}
        <div style={{ ...skeletonStyle, height: "38px", width: "100px", marginTop: "16px" }}></div>
      </CardBody>
    </Card>
  );
};

export const SkeletonTable = ({ rows = 5, columns = 4, className = "" }) => {
  return (
    <Card className={`mb-4 ${className}`}>
      <CardBody className="p-0 pb-3">
        <table className="table mb-0">
          <thead className="bg-light">
            <tr>
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="border-0">
                  <div style={{ ...skeletonStyle, height: "16px", width: "80%" }}></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i}>
                {Array.from({ length: columns }).map((_, j) => (
                  <td key={j}>
                    <div style={{ ...skeletonStyle, height: "16px", width: "100%" }}></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </CardBody>
    </Card>
  );
};

export const SkeletonProfile = ({ className = "" }) => {
  return (
    <div className={`d-flex align-items-center mb-3 ${className}`}>
      <div style={{ ...skeletonStyle, width: "40px", height: "40px", borderRadius: "50%", marginRight: "16px" }}></div>
      <div className="flex-grow-1">
        <div style={{ ...skeletonStyle, height: "14px", width: "40%", marginBottom: "6px" }}></div>
        <div style={{ ...skeletonStyle, height: "12px", width: "60%" }}></div>
      </div>
    </div>
  );
};

export const SkeletonDashboard = ({ className = "" }) => {
  return (
    <div className={className}>
      <Row>
        {Array.from({ length: 4 }).map((_, i) => (
          <Col lg="3" md="6" sm="12" className="mb-4" key={i}>
            <Card className="card-small">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div style={{ ...skeletonStyle, height: "12px", width: "60px", marginBottom: "8px" }}></div>
                    <div style={{ ...skeletonStyle, height: "24px", width: "80px" }}></div>
                  </div>
                  <div style={{ ...skeletonStyle, height: "40px", width: "40px", borderRadius: "50%" }}></div>
                </div>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>
      <Row>
        <Col lg="8" md="12" className="mb-4">
          <SkeletonCard style={{ height: "350px" }} />
        </Col>
        <Col lg="4" md="12" className="mb-4">
          <SkeletonCard style={{ height: "350px" }} />
        </Col>
      </Row>
    </div>
  );
};
