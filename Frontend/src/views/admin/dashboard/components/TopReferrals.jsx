import React, { useEffect } from "react";
import PropTypes from "prop-types";
import {
  Card,
  CardHeader,
  CardBody,
  ListGroup,
  ListGroupItem,
  CardFooter,
  Row,
  Col,
  FormSelect
} from "shards-react";
import { useSelector, useDispatch } from "react-redux";
import { fetchTopReferrals } from "@/store/slices/dashboardSlice";
import { SkeletonText } from "@/components/common/Skeleton";

const TopReferrals = ({ title = "Top Referrals" }) => {
  const dispatch = useDispatch();
  const referralData = useSelector(state => state.dashboard.referrals);
  const status = useSelector(state => state.dashboard.referralsStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchTopReferrals());
    }
  }, [status, dispatch]);

  return (
    <Card small>
      <CardHeader className="border-bottom">
        <h6 className="m-0">{title}</h6>
        <div className="block-handle" />
      </CardHeader>

      <CardBody className="p-0">
        {status === 'loading' && <div className="p-3"><SkeletonText lines={5} /></div>}
        {status === 'succeeded' && (
          <ListGroup small flush className="list-group-small">
            {referralData.map((item, idx) => (
              <ListGroupItem key={idx} className="d-flex px-3">
                <span className="text-semibold text-fiord-blue">{item.title}</span>
                <span className="ml-auto text-right text-semibold text-reagent-gray">
                  {item.value}
                </span>
              </ListGroupItem>
            ))}
          </ListGroup>
        )}
      </CardBody>

      <CardFooter className="border-top">
        <Row>
          {/* Time Span */}
          <Col>
            <FormSelect
              size="sm"
              value="last-week"
              style={{ maxWidth: "130px" }}
              onChange={() => {}}
            >
              <option value="last-week">Last Week</option>
              <option value="today">Today</option>
              <option value="last-month">Last Month</option>
              <option value="last-year">Last Year</option>
            </FormSelect>
          </Col>

          {/* View Full Report */}
          <Col className="text-right view-report">
            {/* eslint-disable-next-line */}
            <a href="#">Full report &rarr;</a>
          </Col>
        </Row>
      </CardFooter>
    </Card>
  );
};

TopReferrals.propTypes = {
  title: PropTypes.string
};

export default TopReferrals;
