import React from "react";
import { Container, Row, Col, Card, CardBody } from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import NotificationList from "@/views/users/notifications/components/NotificationList";
import { useNotifications } from "@/store/hooks/useNotifications";
import { SkeletonProfile } from "@/components/common/Skeleton";

const AdminNotificationsPage = () => {
  const { notifications, deleteNotification, markAsRead, isLoaded } = useNotifications();

  return (
    <Container fluid className="main-content-container px-4 pb-4">
      <Row noGutters className="page-header py-4">
        <PageTitle title="System Notifications" subtitle="Admin Alerts" md="12" className="ml-sm-auto mr-sm-auto mb-3" />
      </Row>

      <Row>
        <Col>
          <Card small className="mb-4 shadow-sm">
            <CardBody className="p-0 pb-3">
              {!isLoaded ? (
                <div className="p-4">
                  <SkeletonProfile />
                  <SkeletonProfile />
                  <SkeletonProfile />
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

export default AdminNotificationsPage;
