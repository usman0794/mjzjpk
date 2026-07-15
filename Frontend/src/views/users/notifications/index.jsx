import React from "react";
import { Container, Row, Col, Card, CardBody } from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import NotificationList from "@/views/users/notifications/components/NotificationList";
import { useNotifications } from "@/store/hooks/useNotifications";
import { SkeletonProfile } from "@/components/common/Skeleton";

const NotificationsPage = () => {
  const { notifications, deleteNotification, markAsRead, status } = useNotifications();

  const isLoading = status === 'idle' || status === 'loading';
  const isFailed = status === 'failed';

  return (
    <Container fluid className="main-content-container px-4 pb-4">
      <Row noGutters className="page-header py-4">
        <PageTitle title="Notifications" subtitle="Overview" md="12" className="ml-sm-auto mr-sm-auto mb-3" />
      </Row>

      <Row>
        <Col>
          <Card small className="mb-4 shadow-sm">
            <CardBody className="p-0 pb-3">
              {isLoading ? (
                <div className="p-4">
                  <SkeletonProfile />
                  <SkeletonProfile />
                  <SkeletonProfile />
                </div>
              ) : isFailed ? (
                <div className="p-4 text-center text-muted">
                  <i className="material-icons mb-2" style={{ fontSize: '2rem' }}>error_outline</i>
                  <p className="mb-0">Failed to load notifications. Please refresh the page.</p>
                </div>
              ) : (
                <NotificationList notifications={notifications} handleDelete={deleteNotification} handleMarkRead={markAsRead} />
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NotificationsPage;
