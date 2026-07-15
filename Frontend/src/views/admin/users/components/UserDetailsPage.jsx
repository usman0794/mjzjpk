import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, CardBody, Button, Badge } from "shards-react";

import { useAdminUsers } from "@/store/hooks/useAdminUsers";
import { SkeletonForm, SkeletonCard } from "@/components/common/Skeleton";
import EditUserModal from "./EditUserModal";
import PageTitle from "@/components/common/PageTitle";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";
import Avatar from "@/components/common/Avatar";
import reportsService from "@/services/reportsService";
import { getBadgeTheme, REPORT_STATUS } from "@/utils/reportUtils";

const UserDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getUserById, toggleBlockUser, updateUser, isLoaded } = useAdminUsers();
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [pendingBlockConfirm, setPendingBlockConfirm] = React.useState(false);
  
  const [recentReports, setRecentReports] = React.useState([]);
  const [loadingReports, setLoadingReports] = React.useState(false);

  React.useEffect(() => {
    if (isLoaded && id) {
      setLoadingReports(true);
      reportsService.getAll({ submittedBy: id, limit: 1000 })
        .then(res => setRecentReports(res.data.data.reports || []))
        .catch(err => console.error("Error fetching user reports", err))
        .finally(() => setLoadingReports(false));
    }
  }, [isLoaded, id]);

  if (!isLoaded) {
    return (
      <Container fluid className="main-content-container px-4 pb-4">
        {/* Header Area exactly matching loaded state to prevent layout shift */}
        <Row className="mb-4 pt-4 align-items-center">
          <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">
            <h3 className="mb-0 my-reports-table__title">User Profile</h3>
            <span className="text-muted my-reports-table__subtitle">Detailed view for user</span>
          </Col>
        </Row>
        <Row>
          <Col lg="4" className="mb-4"><SkeletonCard style={{ height: '300px' }} /></Col>
          <Col lg="8" className="mb-4"><SkeletonForm fields={6} /></Col>
        </Row>
      </Container>
    );
  }

  const user = getUserById(id);

  if (!user) {
    return (
      <Container fluid className="main-content-container px-4 py-4">
        <div className="text-center">
          <h4>User not found</h4>
          <Button onClick={() => navigate("/admin/users")}>Back to Users</Button>
        </div>
      </Container>
    );
  }

  const handleBlockToggle = () => {
    setPendingBlockConfirm(true);
  };

  const confirmBlockToggle = () => {
    toggleBlockUser(user.id);
    setPendingBlockConfirm(false);
  };

  return (
    <Container fluid className="main-content-container px-4">
      {/* Header Area */}
      <Row className="mb-4 pt-4 align-items-center">
        <Col xs="12" md="6" className="text-center text-md-left mb-3 mb-md-0">

          <h3 className="mb-0 my-reports-table__title">User Profile</h3>
          <span className="text-muted my-reports-table__subtitle">Detailed view for {user.name}</span>
        </Col>
        <Col xs="12" md="6" className="d-flex justify-content-md-end justify-content-center align-items-center">
          <Button 
            outline
            theme="primary"
            className="d-flex align-items-center text-nowrap mr-2" 
            onClick={() => setIsEditModalOpen(true)}
          >
            <i className="material-icons mr-1">edit</i> 
            Edit Details
          </Button>
          <Button 
            theme={user.status === "Blocked" ? "success" : "warning"} 
            className="d-flex align-items-center text-nowrap" 
            onClick={handleBlockToggle}
          >
            <i className="material-icons mr-1">{user.status === "Blocked" ? "check_circle" : "block"}</i> 
            {user.status === "Blocked" ? "Unblock User" : "Block User"}
          </Button>
        </Col>
      </Row>

      <Row>
        <Col lg="4" className="mb-4">
          <Card small className="mb-4 pt-3">
            <CardBody className="p-0">
              <div className="text-center px-4">
                <div className="mb-3 mx-auto text-center d-flex justify-content-center">
                  <Avatar src={user.avatar} name={user.name} size={110} />
                </div>
                <h4 className="mb-0 font-weight-bold">{user.name}</h4>
                <span className="text-muted d-block mb-2">{user.email}</span>
                
                <div className="d-flex justify-content-center align-items-center mb-4 mt-2">
                  <Badge theme={user.role === "Admin" ? "primary" : user.role === "Scammer" ? "danger" : "light"} outline className="mr-2">
                    {user.role}
                  </Badge>
                  <Badge theme={user.status === "Active" ? "soft-success" : "soft-danger"} pill>
                    {user.status}
                  </Badge>
                </div>
              </div>
              
              <div className="border-top px-4 py-3">
                <h6 className="m-0 mb-1 font-weight-bold text-muted">Account Details</h6>
                <ul className="list-unstyled text-muted mb-0">
                  <li className="d-flex justify-content-between mb-2">
                    <span>User ID:</span>
                    <span className="font-weight-bold text-dark">{user.id}</span>
                  </li>
                  <li className="d-flex justify-content-between mb-2">
                    <span>Joined On:</span>
                    <span className="font-weight-bold text-dark">{user.joinDate}</span>
                  </li>
                  <li className="d-flex justify-content-between">
                    <span>Total Reports Filed:</span>
                    <span className="font-weight-bold text-dark">
                      {recentReports.length > 0 ? recentReports.length : '0'}
                    </span>
                  </li>
                </ul>
              </div>
            </CardBody>
          </Card>
        </Col>
        
        <Col lg="8" className="mb-4">
          <Card small className="mb-4 h-100">
            <CardBody className="p-4 d-flex flex-column">
              <h5 className="font-weight-bold border-bottom pb-3 mb-3">Recent Reports</h5>
              {loadingReports ? (
                <div className="text-center py-4 text-muted">Loading reports...</div>
              ) : recentReports.length > 0 ? (
                              <div className="table-responsive">
                  <table className="table mb-0 text-nowrap">
                    <thead className="bg-light">
                      <tr>
                        <th className="border-0">Date</th>
                        <th className="border-0">Scammer Info</th>
                        <th className="border-0">Platform</th>
                        <th className="border-0">Status</th>
                        <th className="border-0 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentReports.slice(0, 5).map(report => (
                        <tr key={report._id || report.id}>
                          <td className="align-middle">{new Date(report.createdAt || report.date).toLocaleDateString()}</td>
                          <td className="align-middle font-weight-bold text-dark">{report.scammerName || "-"}</td>
                          <td className="align-middle">{report.portal || (report.platform?.name) || "-"}</td>
                          <td className="align-middle">
                            <Badge theme={getBadgeTheme(report.status)} pill>
                              {report.status || "-"}
                            </Badge>
                          </td>
                          <td className="align-middle text-right">
                            <Button size="sm" theme="white" onClick={() => navigate(`/admin/report/${report._id || report.id}`)}>
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="d-flex flex-column justify-content-center align-items-center h-100 text-center text-muted py-5">
                  <i className="material-icons mb-3" style={{ fontSize: '48px', color: '#e2e8f0' }}>assignment</i>
                  <p className="mb-0">This user has not submitted any reports yet.</p>
                </div>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

      <EditUserModal 
        open={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        user={user} 
        onSubmit={updateUser} 
      />

      <DeleteConfirmModal
        open={pendingBlockConfirm}
        title={user.status === "Blocked" ? "Confirm Unblock" : "Confirm Block"}
        bodyText={<>Are you sure you want to {user.status === "Blocked" ? "unblock" : "block"} <strong>{user.name}</strong>?</>}
        onConfirm={confirmBlockToggle}
        onCancel={() => setPendingBlockConfirm(false)}
      />
    </Container>
  );
};

export default UserDetailsPage;
