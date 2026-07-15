import React from "react";
import { ListGroupItem, Progress } from "shards-react";

const ProgressBars = () => (
  <ListGroupItem className="px-3">
    <div className="mb-2">
      <strong className="text-muted d-block mb-3">Progress Bars</strong>
      <Progress value={50} className="mb-3 progress-bars-overview__bar" />
      <Progress
        theme="success"
        className="mb-3 progress-bars-overview__bar"
        value={40}
      />
      <Progress
        theme="info"
        className="mb-3 progress-bars-overview__bar"
        value={60}
      />
      <Progress
        theme="danger"
        className="mb-3 progress-bars-overview__bar"
        value={80}
      />
    </div>
  </ListGroupItem>
);

export default ProgressBars;
