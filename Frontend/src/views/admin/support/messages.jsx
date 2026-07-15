import React, { useState } from "react";
import { Container, Row, Col, Card, CardHeader, CardBody, Button, Modal, ModalBody, ModalHeader, ModalFooter, FormSelect } from "shards-react";
import PageTitle from "@/components/common/PageTitle";
import { useSupportMessages } from "@/store/hooks/useSupportMessages";
import { SkeletonCard } from "@/components/common/Skeleton";
import { formatPhoneDisplay } from "@/utils/constants";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";

const AdminSupportMessages = () => {
  const { messages, markAsRead, deleteMessage, isLoaded } = useSupportMessages();
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter]);

  if (!isLoaded) {
    return (
      <Container fluid className="main-content-container px-4">
        <Row noGutters className="page-header py-4">
          <PageTitle sm="4" title="Support Messages" subtitle="Admin Content" className="text-sm-left" />
        </Row>
        <Card small className="mb-4">
          <CardBody className="p-4">
            <SkeletonCard style={{ height: '400px' }} />
          </CardBody>
        </Card>
      </Container>
    );
  }

  const handleView = (msg) => {
    setSelectedMessage(msg);
    setModalOpen(true);
  };

  const handleMarkAsRead = () => {
    if (selectedMessage && selectedMessage.status === "Unread") {
      markAsRead(selectedMessage.id);
      setSelectedMessage({ ...selectedMessage, status: "Read" });
    }
  };

  const toggleModal = () => setModalOpen(!modalOpen);

  const filteredMessages = messages.filter((msg) => {
    if (statusFilter === "all") return true;
    return String(msg.status || "").toLowerCase() === statusFilter;
  });

  const itemsPerPage = 20;

  const totalPages = Math.ceil(filteredMessages.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentMessages = filteredMessages.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Container fluid className="main-content-container px-4">
      <Row noGutters className="page-header py-4">
        <PageTitle sm="4" title="Support Messages" subtitle="Admin Content" className="text-sm-left" />
      </Row>

      <Row>
        <Col>
          <Card small className="mb-4">
            <CardHeader className="border-bottom d-flex justify-content-between align-items-center flex-wrap">
              <h6 className="m-0">User Messages</h6>
              <FormSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: "auto", minWidth: "170px" }}
              >
                <option value="all">All Messages</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </FormSelect>
            </CardHeader>
            <CardBody className="p-0 pb-3">
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th scope="col" className="border-0 text-center">Date</th>
                      <th scope="col" className="border-0 text-center">Name</th>
                      <th scope="col" className="border-0 text-center">Email</th>
                      <th scope="col" className="border-0 text-center">Subject</th>
                      <th scope="col" className="border-0 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessages.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          No messages found.
                        </td>
                      </tr>
                    ) : (
                      currentMessages.map((msg) => (
                        <tr key={msg.id}>
                          <td className="align-middle text-center text-muted">
                            {new Date(msg.date).toLocaleDateString()} {new Date(msg.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </td>
                          <td className="font-weight-bold align-middle text-center my-reports-table__cell-fiord-blue">
                            {msg.fullName}
                          </td>
                          <td className="align-middle text-center">
                            <a href={`mailto:${msg.email}`} className="text-primary">{msg.email}</a>
                          </td>
                          <td className="align-middle text-center text-wrap" style={{ maxWidth: "250px" }}>{msg.subject}</td>
                          <td className="text-center align-middle">
                            <div className="d-flex justify-content-center align-items-center">
                              <Button outline size="sm" theme="info" className="mr-2" onClick={() => handleView(msg)}>
                                View
                              </Button>
                              <Button outline size="sm" theme="danger" onClick={() => {
                                setPendingDeleteId(msg.id);
                              }}>
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 border-top">
                  <span className="text-muted small">
                    Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredMessages.length)} of {filteredMessages.length} messages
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
            </CardBody>
          </Card>
        </Col>
      </Row>

      {/* View Message Modal */}
      <Modal open={modalOpen} toggle={toggleModal} size="md" centered className="modal-dialog-centered">
        <ModalHeader toggle={toggleModal}>
          {selectedMessage?.subject || "Message Details"}
        </ModalHeader>
        <ModalBody>
          {selectedMessage && (
            <div>
              <p className="mb-2"><strong>From:</strong> {selectedMessage.fullName} ({selectedMessage.email})</p>
              <p className="mb-2"><strong>Phone:</strong> {formatPhoneDisplay(selectedMessage.phone)}</p>
              <p className="mb-2 text-muted"><small><strong>Received:</strong> {new Date(selectedMessage.date).toLocaleString()}</small></p>
              <hr />
              <p className="mt-3" style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                {selectedMessage.message}
              </p>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button theme="secondary" onClick={toggleModal}>
            Close
          </Button>
          {selectedMessage?.status === "Unread" && (
            <Button theme="success" onClick={handleMarkAsRead}>
              Mark As Read
            </Button>
          )}
        </ModalFooter>
      </Modal>

      <DeleteConfirmModal
        open={Boolean(pendingDeleteId)}
        title="Delete Message"
        bodyText={<>Are you sure you want to delete this message?</>}
        onConfirm={() => {
          if (pendingDeleteId) {
            deleteMessage(pendingDeleteId);
            setPendingDeleteId(null);
          }
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </Container>
  );
};

export default AdminSupportMessages;

