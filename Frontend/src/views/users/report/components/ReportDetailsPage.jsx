import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Container, Row, Col, Badge, Card, CardBody, Button } from "shards-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { getBadgeTheme, REPORT_STATUS, toBackendStatus } from "@/utils/reportUtils";
import PageTitle from "@/components/common/PageTitle";
import { ReportDetailsPanel, ReportTimelineCard, EditReportModal } from "@/views/users/report/components";
import { useSharedReports } from "@/store/hooks/useSharedReports";
import { fetchReportById } from "@/store/slices/reportsSlice";
import { useAuth } from "@/store/hooks/useAuth";
import { SkeletonForm, SkeletonCard } from "@/components/common/Skeleton";
import reportsService from "@/services/reportsService";
import { useToast } from "@/store/hooks/useToast";

const ReportDetailsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const location = useLocation();
  const isAdmin = location.pathname.includes('/admin/');

  const { updateReportStatus, addReportRemark, resubmitReport, updateReportVisibility } = useSharedReports();
  const { user } = useAuth();
  const { showSuccess, showError, Toast } = useToast();

  const currentReport = useSelector(state => state.reports.currentReport);
  const currentReportStatus = useSelector(state => state.reports.currentReportStatus);

  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchReportById(id));
    }
  }, [id, dispatch]);

  const isLoading = currentReportStatus === 'idle' || currentReportStatus === 'loading';

  if (isLoading) {
    return (
      <Container fluid className="main-content-container px-4 pb-4">
        <div className="pt-4 pb-2">
          <span className="text-muted d-inline-flex align-items-center text-decoration-none">
            <i className="material-icons mr-1">arrow_back</i> Back to Reports
          </span>
        </div>
        <Row noGutters className="page-header pb-4 d-flex align-items-center justify-content-between">
          <PageTitle
            title="Report Details"
            subtitle="Here's what we found. Review the report status and details below."
            className="text-sm-left mb-3 text-center text-md-left mb-sm-0 col-12 col-sm-8"
          />
        </Row>
        <Row className="align-items-stretch">
          <Col lg="7" md="12" className="mb-4 d-flex flex-column"><SkeletonForm fields={6} /></Col>
          <Col lg="5" md="12" className="mb-4 d-flex flex-column"><SkeletonCard style={{ height: '300px' }} /></Col>
        </Row>
      </Container>
    );
  }

  const report = (currentReport && (currentReport.id === id || currentReport._id === id))
    ? currentReport
    : null;

  const handleBack = (e) => {
    e.preventDefault();
    navigate(-1);
  };

  if (!report) {
    return (
      <Container fluid className="main-content-container px-4 pb-4">
        <div className="pt-4 pb-2">
          <a href="#" onClick={handleBack} className="text-muted d-inline-flex align-items-center text-decoration-none">
            <i className="material-icons mr-1">arrow_back</i> Back
          </a>
        </div>
        <div className="text-center py-5">
          <h4>Report not found</h4>
        </div>
      </Container>
    );
  }

  // Handle save from EditReportModal
  const handleEditSave = async ({ status, note, description, newImages, remark, publicVisibility }) => {
    const reportId = report._id || report.id;

    if (isAdmin) {
      // Admin: update report status (only if it actually changed), add a
      // remark, and/or change visibility -- all optional and independent.
      let updated = false;

      if (status && status !== report.rawStatus && status !== report.status) {
        await updateReportStatus(reportId, status, {
          changedByName: user?.name || "Admin",
          note: note || undefined,
        }).unwrap();
        updated = true;
      }

      if (remark) {
        await addReportRemark(reportId, user?.name || "Admin", remark).unwrap();
        updated = true;
      }

      if (publicVisibility && publicVisibility !== report.publicVisibility) {
        await updateReportVisibility(reportId, publicVisibility).unwrap();
        updated = true;
      }

      if (updated) {
        dispatch(fetchReportById(id));
        showSuccess("Report updated successfully.");
      }
    } else {
      // User editing description / evidence and/or adding a remark
      let updated = false;

      // 1. Handle user status change (only allowed from On Hold)
      //    "Reported" = resubmit, "Cancelled" = cancel (asks for reason separately)
      if (status && status !== report.rawStatus && status !== report.status) {
        const backendStatus = status.toLowerCase();
        if (backendStatus === 'reported') {
          await resubmitReport(reportId).unwrap();
          showSuccess("Report resubmitted successfully.");
          updated = true;
        } else if (backendStatus === 'rejected' || status === 'Cancelled') {
          // Cancellation requires a reason — handled by CancelReportModal normally.
          // If somehow reached here, show an error.
          showError("Please use the Cancel button to cancel a report with a reason.");
          return;
        }
      }

      // 2. Process Remark if provided
      if (remark) {
        await addReportRemark(reportId, user?.name || "You", remark).unwrap();
        updated = true;
      }

      // 3. Process Description / Images if they actually changed
      const descChanged = description !== undefined && description !== report.description;
      const imagesAdded = newImages && newImages.length > 0;

      if (descChanged || imagesAdded) {
        const fd = new FormData();
        if (description !== undefined) fd.append("description", description);
        if (imagesAdded) {
          newImages.forEach(img => fd.append("evidenceImages", img));
        }
        await reportsService.update(reportId, fd);
        updated = true;
      }

      if (updated) {
        dispatch(fetchReportById(id));
        if (!remark && !descChanged && !imagesAdded) {
          // Only status changed
        } else {
          showSuccess("Report updated successfully.");
        }
      }
    }
  };

  // Quick toggle from the sidebar Visibility widget (doesn't require
  // opening the full edit modal).
  const handleToggleVisibility = async () => {
    const reportId = report._id || report.id;
    const next = report.publicVisibility === "public" ? "hidden" : "public";
    try {
      await updateReportVisibility(reportId, next).unwrap();
      dispatch(fetchReportById(id));
      showSuccess(next === "public" ? "Report is now public." : "Report is now hidden.");
    } catch (err) {
      showError(err || "Failed to update visibility.");
    }
  };

  const extractLabel = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field.name ?? field.title ?? field.label ?? '';
  };

  const scammerRoleLabel = extractLabel(report.scammerRole) || extractLabel(report.role);
  const platformLabel = extractLabel(report.platform) || report.portal || "Unknown";

  const reportDisplayData = {
    ...report,
    scammer: {
      url: report.scammerName || "Unknown",
      type: scammerRoleLabel,
      portal: platformLabel,
      portalInitial: platformLabel.charAt(0),
      dp: report.scammerProfilePic || report.scammerDp || null,
      phone: report.scammerPhone || ""
    },
    incidentType: extractLabel(report.incidentType),
    reporter: {
      // submittedBy is populated as { _id, fullName, email } from the backend
      id: report.submittedBy?._id || report.reporterId || "",
      name: report.reporterName || report.formValues?.fullName || "Anonymous",
      number: report.reporterPhone || ""
    },
    description: report.description,
    totalReports: "1 Report",
    incidentDate: report.incidentDate ? new Date(report.incidentDate).toLocaleDateString() : (report.dateOfIncident || report.date),
    proofImages: report.evidenceImages || report.evidenceFiles || [],
    formValues: {
      fullName: report.reporterName || report.formValues?.fullName,
      email: report.reporterEmail || report.formValues?.email,
      // Scammer info shown inside Submitted Form Details
      scammerName: report.scammerName || null,
      scammerRole: scammerRoleLabel || null,
      scammerPhone: report.scammerPhone || null,
      ...report.dynamicFields
    }
  };

  const isEditLocked = !isAdmin && (report.status === REPORT_STATUS.APPROVED || report.status === REPORT_STATUS.REJECTED);

  return (
    <Container fluid className="main-content-container px-4 pb-4">
      {Toast && <div className="mb-2 mt-3">{Toast}</div>}

      {/* Page Header */}
      <div className="pt-4 pb-2">
        <a href="#" onClick={handleBack} className="text-muted d-inline-flex align-items-center text-decoration-none">
          <i className="material-icons mr-1">arrow_back</i> Back to Reports
        </a>
      </div>

      <Row noGutters className="page-header pb-4 d-flex align-items-center justify-content-between">
        <PageTitle
          title="Report Details"
          subtitle="Here's what we found. Review the report status and details below."
          className="text-sm-left mb-3 text-center text-md-left mb-sm-0 col-12 col-sm-8"
        />
        <Col xs="12" sm="4" className="d-flex justify-content-sm-end justify-content-center align-items-center mt-3 mt-sm-0" style={{ gap: "10px" }}>
          <Badge
            pill
            theme={getBadgeTheme(report.status)}
            className="d-flex align-items-center px-3 py-2 font-weight-bold report-details-page__status-badge"
          >
            {report.status}
          </Badge>
          <Button
            theme="primary"
            size="sm"
            outline
            className="d-flex align-items-center"
            disabled={isEditLocked}
            title={isEditLocked ? "This report has been finalized and cannot be edited." : undefined}
            onClick={() => setEditModalOpen(true)}
          >
            <i className="material-icons mr-1" style={{ fontSize: "16px" }}>edit</i>
            {isAdmin ? "Edit Status" : "Edit Report"}
          </Button>
        </Col>
      </Row>

      <Row className="align-items-stretch">
        {/* Left Column - Details */}
        <Col lg="7" md="12" className="mb-4 d-flex flex-column">
          <ReportDetailsPanel
            report={reportDisplayData}
            isAdmin={isAdmin}
            onEditClick={() => setEditModalOpen(true)}
          />
        </Col>

        {/* Right Column - Timeline + Remarks */}
        <Col lg="5" md="12" className="mb-4 d-flex flex-column">
          <ReportTimelineCard
            activityHistory={report.activityHistory}
            submittedDate={report.date}
            submittedTime={report.time}
            remarks={report.remarks}
            isAdmin={isAdmin}
            publicVisibility={report.publicVisibility}
            onToggleVisibility={handleToggleVisibility}
          />
        </Col>
      </Row>

      {/* Edit Modal (shared for Admin & User) */}
      <EditReportModal
        open={editModalOpen}
        report={report}
        isAdmin={isAdmin}
        onSave={handleEditSave}
        onClose={() => setEditModalOpen(false)}
      />
    </Container>
  );
};

export default ReportDetailsPage;
