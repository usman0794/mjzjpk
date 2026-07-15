import React from "react";
import PropTypes from "prop-types";
import classNames from "classnames";
import {
  Card,
  CardHeader,
  CardBody
} from "shards-react";

import Chart from "@/config/chart-setup";

class UsersByDevice extends React.Component {
  constructor(props) {
    super(props);

    this.canvasRef = React.createRef();
  }

  componentDidMount() {
    const chartConfig = {
      type: "pie",
      data: this.props.chartData,
      options: {
        ...{
          legend: {
            display: false
          },
          cutoutPercentage: 0,
          tooltips: {
            custom: false,
            mode: "index",
            position: "nearest"
          }
        },
        ...this.props.chartOptions
      }
    };

    this.chartInstance = new Chart(this.canvasRef.current, chartConfig);
  }

  toggleSlice(idx) {
    if (this.chartInstance) {
      const meta = this.chartInstance.getDatasetMeta(0);
      meta.data[idx].hidden = !meta.data[idx].hidden;
      this.chartInstance.update();
      this.forceUpdate();
    }
  }

  render() {
    const { title, chartData, canvasHeight, wrapperClass } = this.props;
    return (
      <Card small className={wrapperClass || "h-100"}>
        <CardHeader className="border-bottom">
          <h6 className="m-0">{title}</h6>
        </CardHeader>
        <CardBody className="d-flex flex-column py-4">
          <canvas
            height={canvasHeight || "140"}
            ref={this.canvasRef}
            className="m-auto users-by-device__canvas"
          />
          <div className="mt-4 d-flex flex-wrap justify-content-center px-3">
            {chartData.labels.map((label, idx) => {
              const isHidden = this.chartInstance && this.chartInstance.getDatasetMeta(0).data[idx].hidden;
              return (
                <div
                  key={idx}
                  className={classNames(
                    "d-flex align-items-center mb-3 users-by-device__legend-item",
                    isHidden && "users-by-device__legend-item--hidden"
                  )}
                  onClick={() => this.toggleSlice(idx)}
                >
                  <span
                    className="users-by-device__swatch"
                    style={{ backgroundColor: chartData.datasets[0].backgroundColor[idx] }}
                  ></span>
                  <span
                    className={classNames(
                      "text-muted users-by-device__label",
                      isHidden && "users-by-device__label--hidden"
                    )}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    );
  }
}

UsersByDevice.propTypes = {
  /**
   * The component's title.
   */
  title: PropTypes.string,
  /**
   * The chart config object.
   */
  chartConfig: PropTypes.object,
  /**
   * The Chart.js options.
   */
  chartOptions: PropTypes.object,
  /**
   * The chart data.
   */
  chartData: PropTypes.object,
  /**
   * Optional custom height for the canvas
   */
  canvasHeight: PropTypes.string,
  /**
   * Optional custom class for the wrapper Card
   */
  wrapperClass: PropTypes.string
};

UsersByDevice.defaultProps = {
  title: "Reports by Status"
};

export default UsersByDevice;


