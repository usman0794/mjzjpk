import React, { useState } from "react";
import { Container, Row, Col, Card, CardBody, Button, Badge } from "shards-react";
import { useNavigate, useParams } from "react-router-dom";

import { useAdminUsers } from "@/store/hooks/useAdminUsers";
import { SkeletonTable } from "@/components/common/Skeleton";
import Avatar from "@/components/common/Avatar";

const AllUsersPage = () => {
  const { users, toggleBlockUser, deleteUser, isLoaded } = useAdminUsers();
  const navigate = useNavigate();
  const { status } = useParams();

  const [loadingUserId, setLoadingUserId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleToggleBlock = async (user) => {
    const userId = user._id || user.id;
    setLoadingUserId(userId);
    setSuccessMessage("");
    setErrorMessage("");
    try {
      const result = await toggleBlockUser(userId).unwrap();
      const newStatus = String(result.status).toLowerCase() === "active" ? "Active" : "Blocked";
      setSuccessMessage(`Status for ${user.fullName || user.name} successfully updated to ${newStatus}`);
      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (err) {
      setErrorMessage(err || "Failed to update user status.");
    } finally {
      setLoadingUserId(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const userStatus = user.status ? user.status.toLowerCase() : "";
    if (status === "active") return userStatus === "active";
    if (status === "blocked") return userStatus === "blocked";
    return true;
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

  // If filter changes, reset to page 1
  React.useEffect(() => {
    setCurrentPage(1);
  }, [status]);

  const pageTitle = status === "active" ? "Active Users" 
                  : status === "blocked" ? "Blocked Users" 
                  : "All Users";

  return (
    <Container fluid className="main-content-container px-4">
      {/* Header Area */}
      <Row className="mb-4 pt-4 align-items-center">
        <Col xs="12" className="text-center text-md-left mb-3 mb-md-0">
          <h3 className="mb-0 my-reports-table__title">{pageTitle}</h3>
          <span className="text-muted my-reports-table__subtitle">Manage registered users, view profiles, and block/unblock accounts</span>
        </Col>
      </Row>

      {successMessage && (
        <div className="alert alert-success d-flex align-items-center mb-4 rounded mx-0" role="alert" style={{ fontSize: '14px', padding: '12px 16px' }}>
          <i className="material-icons mr-2" style={{ fontSize: '20px' }}>check_circle</i>
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="alert alert-danger d-flex align-items-center mb-4 rounded mx-0" role="alert" style={{ fontSize: '14px', padding: '12px 16px' }}>
          <i className="material-icons mr-2" style={{ fontSize: '20px' }}>error</i>
          <span>{errorMessage}</span>
        </div>
      )}

      {!isLoaded ? (
        <SkeletonTable rows={5} columns={6} className="mt-4" />
      ) : (
      <Card small className="mb-4 mt-4">
        <CardBody className="p-0 pb-3">
          <>
              {/* Desktop Table Layout */}
          <div className="table-responsive d-none d-lg-block">
            <table className="table mb-0 table-hover text-nowrap">
              <thead className="bg-light">
                <tr>
                  <th scope="col" className="border-0 text-center">User</th>
                  <th scope="col" className="border-0 text-center">Email</th>
                  <th scope="col" className="border-0 text-center">Role</th>
                  <th scope="col" className="border-0 text-center">Joined</th>
                  <th scope="col" className="border-0 text-center">Status</th>
                  <th scope="col" className="border-0 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  currentUsers.map((user) => {
                    const userId = user._id || user.id;
                    const userName = user.fullName || user.name || "Unknown User";
                    const userRole = user.role === "admin" ? "Admin" : "User";
                    const userStatus = String(user.status).toLowerCase() === "active" ? "Active" : "Blocked";
                    const userJoinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A";

                    return (
                    <tr key={userId}>
                      <td className="font-weight-bold align-middle text-center my-reports-table__cell-fiord-blue">
                        <div className="d-inline-flex align-items-center justify-content-start text-left" style={{ width: '220px' }}>
                          <Avatar src={user.avatar} name={userName} size={35} className="mr-3" />
                          {userName}
                        </div>
                      </td>
                      <td className="align-middle text-center text-muted">{user.email || "-"}</td>
                      <td className="align-middle text-center">
                        <Badge 
                          theme={userRole === "Admin" ? "primary" : "secondary"} 
                          pill 
                          className="px-2 py-1"
                        >
                          {userRole}
                        </Badge>
                      </td>
                      <td className="align-middle text-center text-muted">{userJoinDate}</td>
                      <td className="align-middle text-center">
                        <Badge
                          theme={userStatus === "Active" ? "soft-success" : "soft-danger"}
                          pill
                          className="incident-types__status-badge"
                        >
                          {userStatus}
                        </Badge>
                      </td>
                      <td className="text-center align-middle">
                        <div className="d-flex justify-content-center align-items-center">
                          <Button outline theme="info" size="sm" className="mr-2" onClick={() => navigate(`/admin/user/${userId}`)}>
                            View
                          </Button>
                          <Button 
                            outline 
                            theme={userStatus === "Blocked" ? "success" : "warning"} 
                            size="sm" 
                            disabled={loadingUserId === userId}
                            onClick={() => handleToggleBlock(user)}
                          >
                            {loadingUserId === userId ? (
                              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            ) : (
                              userStatus === "Blocked" ? "Unblock" : "Block"
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )})
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="d-lg-none p-3">
            {currentUsers.map((user) => {
              const userId = user._id || user.id;
              const userName = user.fullName || user.name || "Unknown User";
              const userRole = user.role === "admin" ? "Admin" : "User";
              const userStatus = String(user.status).toLowerCase() === "active" ? "Active" : "Blocked";
              const userJoinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A";

              return (
              <Card className="mb-3 p-3 shadow-sm" key={userId}>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div className="d-flex align-items-center">
                    <Avatar src={user.avatar} name={userName} size={40} className="mr-3" />
                    <div>
                      <h6 className="m-0 font-weight-bold text-dark">{userName}</h6>
                      <span className="text-muted small">{user.email || "-"}</span>
                      <div className="text-muted small mt-1">Joined: {userJoinDate}</div>
                    </div>
                  </div>
                  <Badge
                    theme={userStatus === "Active" ? "soft-success" : "soft-danger"}
                    pill
                    className="incident-types__status-badge"
                  >
                    {userStatus}
                  </Badge>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-3">
                  <Badge theme={userRole === "Admin" ? "primary" : "secondary"} pill className="px-2 py-1">
                    {userRole}
                  </Badge>
                  <div>
                    <Button outline theme="info" size="sm" className="mr-1" onClick={() => navigate(`/admin/user/${userId}`)}>View</Button>
                    <Button 
                      outline 
                      theme={userStatus === "Blocked" ? "success" : "warning"} 
                      size="sm" 
                      disabled={loadingUserId === userId}
                      onClick={() => handleToggleBlock(user)}
                    >
                      {loadingUserId === userId ? (
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      ) : (
                        userStatus === "Blocked" ? "Unblock" : "Block"
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            )})}
            {currentUsers.length === 0 && (
              <p className="text-center text-muted py-4 mb-0">
                No users found.
              </p>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 border-top">
              <span className="text-muted small">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
              </span>
              <nav aria-label="Table pagination">
                <ul className="pagination mb-0">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                      <i className="material-icons">chevron_left</i>
                    </Button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                      <Button 
                        theme={currentPage === i + 1 ? "primary" : "white"} 
                        size="sm"
                        className="page-link px-3 py-1" 
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </Button>
                    </li>
                  ))}
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                      <i className="material-icons">chevron_right</i>
                    </Button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
          
          {totalPages <= 1 && filteredUsers.length > 0 && (
            <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-2 border-top">
              <span className="text-muted small">Showing {filteredUsers.length} users</span>
            </div>
          )}
        </>
        </CardBody>
      </Card>
      )}
    </Container>
  );
};

export default AllUsersPage;
