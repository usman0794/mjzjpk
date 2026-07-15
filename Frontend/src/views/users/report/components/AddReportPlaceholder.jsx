import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Row, Col, Card, CardBody, FormGroup, Button,
  FormInput, FormTextarea, FormFeedback, FormCheckbox, FormSelect,
  InputGroup, InputGroupAddon
} from 'shards-react';
import Select from 'react-select';
import PageTitle from '@/components/common/PageTitle';
import { usePlatforms } from '@/store/hooks/usePlatforms';
import { useRoles } from '@/store/hooks/useRoles';
import incidentTypesService from '@/services/incidentTypesService';
import reportsService from '@/services/reportsService';
import { useToast } from '@/store/hooks/useToast';
import { useAuth } from '@/store/hooks/useAuth';
import { useSharedReports } from '@/store/hooks/useSharedReports';
import UploadField from '@/components/common/UploadField';
import { countryCodeOptions } from '@/utils/constants';

const INITIAL = {
  reporterName: '', reporterEmail: '', reporterPhoneCode: '+92', reporterPhone: '',
  scammerName: '', scammerPhone: '', scammerRole: null, platform: null, incidentType: null, incidentDate: '',
  description: '', evidenceImages: [], publicVisibility: 'hidden', dynamicFields: {},
  scammerDp: null, agreed: false
};

const LS = { color: '#3d5170', fontWeight: '600', display: 'block', marginBottom: 6, fontSize: '0.85rem' };
const SH = { fontSize: '0.72rem', letterSpacing: '0.04em' };
const H_STYLE = { color: '#3d5170', fontWeight: 'bold', fontSize: '1.1rem' };
const ICON_STYLE = { color: '#007bff', fontSize: '20px', verticalAlign: 'middle' };

const AddReportFormContent = ({ roles, editReport }) => {
  const navigate = useNavigate();
  const { showSuccess, showError, Toast } = useToast();
  const { platforms, error: platformError, getPlatformFields } = usePlatforms();

  const [fv, setFv] = useState(INITIAL);
  const [cats, setCats] = useState([]);
  const [catsLoading, setCL] = useState(false);
  const [submitting, setSubmit] = useState(false);
  const [errors, setErrors] = useState({});
  const [scammerDpFailed, setScammerDpFailed] = useState(false);

  const { user } = useAuth();
  const { addReport } = useSharedReports();

  useEffect(() => {
    if (editReport) {
      // Parse phone code if possible
      let pCode = '+92';
      let pNum = editReport.reporterPhone ?? '';
      if (editReport.reporterPhone) {
        const match = countryCodeOptions?.find(c => editReport.reporterPhone.startsWith(c.value));
        if (match) {
          pCode = match.value;
          pNum = editReport.reporterPhone.substring(match.value.length);
        }
      }

      // Backend populates platform/incidentType/scammerRole as objects {_id, name}.
      // Extract the string ID so the Select components can match the option values.
      const extractId = (field) => {
        if (!field) return null;
        if (typeof field === 'string') return field;
        return field._id?.toString() ?? field.id?.toString() ?? null;
      };

      setFv({
        reporterName: editReport.reporterName ?? '',
        reporterEmail: editReport.reporterEmail ?? '',
        reporterPhoneCode: pCode,
        reporterPhone: pNum,
        scammerName: editReport.scammerName ?? '',
        scammerPhone: editReport.scammerPhone ?? '',
        scammerRole: extractId(editReport.scammerRole),
        platform: extractId(editReport.platform),
        incidentType: extractId(editReport.incidentType),
        incidentDate: editReport.incidentDate ? new Date(editReport.incidentDate).toISOString().split('T')[0] : '',
        description: editReport.description ?? '',
        evidenceImages: [],
        publicVisibility: editReport.publicVisibility ?? 'hidden',
        dynamicFields: editReport.dynamicFields ?? {},
        scammerDp: null,
        agreed: false
      });
    } else if (user) {
      // Auto-fill logged in user info for new reports
      let pCode = '+92';
      let pNum = user.phoneNumber ?? '';
      if (user.phoneNumber) {
        const match = countryCodeOptions?.find(c => user.phoneNumber.startsWith(c.value));
        if (match) {
          pCode = match.value;
          pNum = user.phoneNumber.substring(match.value.length);
        }
      }
      setFv(prev => ({
        ...prev,
        reporterName: user.fullName || user.name || prev.reporterName,
        reporterEmail: user.email || prev.reporterEmail,
        reporterPhoneCode: pCode,
        reporterPhone: pNum,
      }));
    }
  }, [editReport, user]);

  useEffect(() => {
    if (!fv.scammerRole) { setCats([]); setFv(p => ({ ...p, incidentType: null })); return; }
    let cancelled = false;
    setCL(true);
    incidentTypesService.getByRole(fv.scammerRole)
      .then(res => {
        if (cancelled) return;
        const raw = Array.isArray(res?.data?.data) ? res.data.data : Array.isArray(res?.data) ? res.data : [];
        setCats(raw);
      })
      .catch(() => { if (!cancelled) setCats([]); })
      .finally(() => { if (!cancelled) setCL(false); });
    return () => { cancelled = true; };
  }, [fv.scammerRole]);

  const platformOpts = useMemo(() => platforms.filter(p => String(p.status).toLowerCase() === 'active').map(p => ({ value: p.id, label: p.name })), [platforms]);
  const roleOpts = useMemo(() => roles.filter(r => String(r.status).toLowerCase() === 'active').map(r => ({ value: r.id, label: r.name })), [roles]);
  const catOpts = useMemo(() => cats.filter(c => String(c.status).toLowerCase() === 'active').map(c => ({ value: c.id, label: c.name })), [cats]);

  const activePlatformFields = useMemo(() => {
    if (!fv.platform) return [];
    return getPlatformFields(fv.platform).filter(f => String(f.status).toLowerCase() === 'active');
  }, [fv.platform, getPlatformFields]);

  const set = useCallback((field) => (val) => setFv(p => ({ ...p, [field]: val })), []);
  const setDynamic = useCallback((key) => (val) => setFv(p => ({ ...p, dynamicFields: { ...p.dynamicFields, [key]: val } })), []);

  useEffect(() => {
    if (editReport && activePlatformFields.length > 0) {
      setFv(p => {
        let updated = false;
        const newDyn = { ...p.dynamicFields };
        activePlatformFields.forEach(f => {
          if (f.type === 'phone' && typeof newDyn[f.fieldKey] === 'string' && newDyn[f.fieldKey].startsWith('+') && !newDyn[f.fieldKey + '_code']) {
            const fullNum = newDyn[f.fieldKey];
            const match = countryCodeOptions?.find(c => fullNum.startsWith(c.value));
            if (match) {
              newDyn[f.fieldKey + '_code'] = match.value;
              newDyn[f.fieldKey] = fullNum.substring(match.value.length);
              updated = true;
            }
          }
        });
        if (updated) return { ...p, dynamicFields: newDyn };
        return p;
      });
    }
  }, [editReport, activePlatformFields]);

  const validate = () => {
    const e = {};
    if (!fv.reporterName.trim()) e.reporterName = 'Full Name is required.';
    if (!fv.reporterEmail.trim()) e.reporterEmail = 'Email address is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fv.reporterEmail)) e.reporterEmail = 'Invalid email address.';
    if (!fv.reporterPhone.trim()) e.reporterPhone = 'Phone number is required.';
    if (!fv.scammerName.trim()) e.scammerName = 'Scammer name / username is required.';
    if (!fv.scammerRole) e.scammerRole = 'Please select a role.';
    if (!fv.platform) e.platform = 'Please select a platform.';
    if (!fv.incidentType) e.incidentType = 'Please select a scam category.';
    if (!fv.incidentDate) e.incidentDate = 'Date of incident is required.';
    if (!fv.description.trim()) e.description = 'Please provide a detailed description.';
    if (!fv.agreed) e.agreed = 'You must agree to the reporting guidelines.';
    if (!fv.evidenceImages.length && !editReport) e.evidenceImages = 'Please upload at least one image as evidence.';

    activePlatformFields.forEach(field => {
      const val = fv.dynamicFields[field.fieldKey];
      if (field.required) {
        if (field.type === 'checkbox') {
          if (!val) e[`dynamic_${field.fieldKey}`] = `${field.label} is required.`;
        } else {
          if (!val || (typeof val === 'string' && !val.trim())) {
            e[`dynamic_${field.fieldKey}`] = `${field.label} is required.`;
          }
        }
      }
      if (val && typeof val === 'string' && field.validationRules) {
        try {
          const regex = new RegExp(field.validationRules);
          if (!regex.test(val)) {
            e[`dynamic_${field.fieldKey}`] = 'Invalid format';
          }
        } catch (err) {
          // ignore bad regex from admin
        }
      }
    });

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmit(true);
    try {
      const fd = new FormData();
      fd.append('reporterName', fv.reporterName);
      fd.append('reporterEmail', fv.reporterEmail);
      fd.append('reporterPhone', fv.reporterPhoneCode + fv.reporterPhone);
      fd.append('scammerName', fv.scammerName);
      if (fv.scammerPhone) fd.append('scammerPhone', fv.scammerPhone);
      if (fv.scammerRole) fd.append('scammerRole', fv.scammerRole);
      fd.append('platform', fv.platform);
      fd.append('incidentType', fv.incidentType);
      fd.append('incidentDate', new Date(fv.incidentDate).toISOString());
      fd.append('description', fv.description);
      fd.append('publicVisibility', fv.publicVisibility);

      const finalDynamicFields = {};
      if (activePlatformFields && activePlatformFields.length > 0) {
        activePlatformFields.forEach(f => {
          if (f.type === 'phone') {
            const code = fv.dynamicFields[f.fieldKey + '_code'] || '+92';
            const num = fv.dynamicFields[f.fieldKey] || '';
            finalDynamicFields[f.fieldKey] = num ? (code + num) : '';
          } else {
            finalDynamicFields[f.fieldKey] = fv.dynamicFields[f.fieldKey];
          }
        });
      }

      if (Object.keys(finalDynamicFields).length) fd.append('dynamicFields', JSON.stringify(finalDynamicFields));
      fv.evidenceImages.forEach(img => fd.append('evidenceImages', img));

      // Since scammerDp is currently a single mock field with no robust upload handling in the initial setup, we will just pass it if it exists.
      if (fv.scammerDp) fd.append('scammerDp', fv.scammerDp);

      if (editReport) {
        await reportsService.update(editReport.id, fd);
        showSuccess('Report updated successfully.');
      } else {
        // Dispatch through Redux (not a direct service call) so the new
        // report is immediately added to state.reports.list. Otherwise
        // /my-reports keeps showing the stale cached list until a full
        // page reload, since useSharedReports only fetches when idle.
        await addReport(fd).unwrap();
        showSuccess('Report submitted successfully.');
      }
      navigate('/my-reports');
    } catch (err) {
      showError(err?.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmit(false);
    }
  };

  return (
    <>
      {Toast && <div className="mb-3">{Toast}</div>}
      {platformError && (
        <div className="alert alert-warning d-flex align-items-center justify-content-between text-white rounded mb-4" style={{ backgroundColor: '#ffb822', border: 'none' }}>
          <div className="d-flex align-items-center">
            <i className="material-icons mr-2">warning</i>
            <span style={{ fontWeight: '500' }}>Couldn't load platforms from the server. Please check your connection and try again.</span>
          </div>
          <Button outline theme="light" size="sm" style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }} onClick={() => window.location.reload()}>
            <i className="material-icons mr-1" style={{ fontSize: '14px', verticalAlign: 'middle' }}>refresh</i> Retry
          </Button>
        </div>
      )}

      <Row noGutters className="page-header py-4">
        <PageTitle
          title="Report a Scam / Report User"
          subtitle="FILL OUT THE DETAILS BELOW TO REPORT A SUSPICIOUS USER, SCAM OR FRAUDULENT ACTIVITY."
          className="text-sm-left mb-3"
          sm="8"
        />
        <Col sm="4" className="d-flex align-items-center mb-3 mb-sm-0">
          <div className="alert m-0 d-flex align-items-start rounded w-100 shadow-none" style={{ backgroundColor: '#f5f8ff', border: '1px solid #dce5fa', padding: '15px' }}>
            <i className="material-icons text-primary mr-2" style={{ fontSize: '20px', marginTop: '2px' }}>info</i>
            <div style={{ fontSize: '0.85rem', color: '#5a6169', lineHeight: '1.4' }}>
              <strong style={{ color: '#3d5170' }}>Important:</strong> Please provide accurate information. All reports are reviewed by our team.
            </div>
          </div>
        </Col>
      </Row>

      <Card className="mb-4 shadow-sm">
        <CardBody className="p-4 p-md-5">
          <form onSubmit={handleSubmit}>
            <Row>
              {/* Left Column */}
              <Col lg="6" md="12">

                {/* Personal Information */}
                <h6 className="mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>person_outline</i> Personal Information
                </h6>
                <Row form>
                  <Col md="6" className="form-group mb-3">
                    <label style={LS}>Full Name <span className="text-danger">*</span></label>
                    <FormInput value={fv.reporterName} onChange={e => set('reporterName')(e.target.value)} invalid={!!errors.reporterName} placeholder="System Admin" />
                    {errors.reporterName && <FormFeedback>{errors.reporterName}</FormFeedback>}
                  </Col>
                  <Col md="6" className="form-group mb-3">
                    <label style={LS}>Your Email Address <span className="text-danger">*</span></label>
                    <FormInput type="email" value={fv.reporterEmail} onChange={e => set('reporterEmail')(e.target.value)} invalid={!!errors.reporterEmail} placeholder="nnabeelijaznabinoor@gmail.com" />
                    {errors.reporterEmail && <FormFeedback>{errors.reporterEmail}</FormFeedback>}
                  </Col>
                </Row>
                <div className="form-group mb-4">
                  <label style={LS}>Phone Number <span className="text-danger">*</span></label>
                  <InputGroup>
                    <InputGroupAddon type="prepend">
                      <FormSelect
                        value={fv.reporterPhoneCode}
                        onChange={e => set('reporterPhoneCode')(e.target.value)}
                        style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, minWidth: '80px' }}
                      >
                        {countryCodeOptions?.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.value}</option>
                        )) || <option value="+92">+92</option>}
                      </FormSelect>
                    </InputGroupAddon>
                    <FormInput value={fv.reporterPhone} onChange={e => set('reporterPhone')(e.target.value.replace(/\D/g, ''))} invalid={!!errors.reporterPhone} placeholder="3001234567" />
                  </InputGroup>
                  {errors.reporterPhone && <div className="text-danger mt-1" style={{ fontSize: '80%' }}>{errors.reporterPhone}</div>}
                </div>

                {/* Scammer Information */}
                <h6 className="mt-4 mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>account_circle</i> Scammer Information
                </h6>
                <Row form>
                  <Col md="8" className="pr-md-4">
                    <div className="form-group mb-3">
                      <label style={LS}>Scammer Name / Username <span className="text-danger">*</span></label>
                      <FormInput value={fv.scammerName} onChange={e => set('scammerName')(e.target.value)} invalid={!!errors.scammerName} placeholder="Enter scammer name or username" required />
                      {errors.scammerName && <FormFeedback>{errors.scammerName}</FormFeedback>}
                    </div>
                    <Row form>
                      <Col md="6" className="form-group mb-3 mb-md-0">
                        <label style={LS}>Platform <span className="text-danger">*</span></label>
                        <Select
                          options={platformOpts}
                          value={platformOpts.find(o => o.value === fv.platform) || null}
                          onChange={opt => set('platform')(opt ? opt.value : null)}
                          placeholder="Select platform"
                          isClearable
                          classNamePrefix="react-select"
                          styles={{ control: (base) => ({ ...base, borderColor: errors.platform ? '#c32227' : base.borderColor }) }}
                        />
                        {errors.platform && <div className="invalid-feedback d-block">{errors.platform}</div>}
                      </Col>
                      <Col md="6" className="form-group mb-3 mb-md-0">
                        <label style={LS}>Role <span className="text-danger">*</span></label>
                        <Select
                          options={roleOpts}
                          value={roleOpts.find(o => o.value === fv.scammerRole) || null}
                          onChange={opt => set('scammerRole')(opt ? opt.value : null)}
                          placeholder="Select role"
                          isClearable
                          classNamePrefix="react-select"
                          styles={{ control: (base) => ({ ...base, borderColor: errors.scammerRole ? '#c32227' : base.borderColor }) }}
                        />
                        {errors.scammerRole && <div className="invalid-feedback d-block">{errors.scammerRole}</div>}
                      </Col>
                    </Row>
                  </Col>
                  <Col md="4" className="d-flex flex-column align-items-center justify-content-center border-left pl-md-4" style={{ borderColor: '#e9ecef' }}>
                    <label style={{ color: '#868e96', fontWeight: 'bold', fontSize: '0.9rem', textAlign: 'center', width: '100%', marginBottom: '15px' }}>Scammer DP</label>
                    <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 overflow-hidden" style={{ width: '75px', height: '75px', backgroundColor: '#f4f6f9', border: '1px solid #dce5fa' }}>
                      {fv.scammerDp && !scammerDpFailed ? (
                        <img
                          src={URL.createObjectURL(fv.scammerDp)}
                          alt="Scammer DP preview"
                          className="w-100 h-100 object-fit-cover"
                          onError={() => setScammerDpFailed(true)}
                        />
                      ) : (
                        <i className="material-icons" style={{ fontSize: '40px', color: '#7f8c8d' }}>person</i>
                      )}
                    </div>
                    <input
                      id="scammer-dp-upload"
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setScammerDpFailed(false);
                        set('scammerDp')(file);
                      }}
                    />
                    <Button outline theme="primary" size="sm" className="px-3" style={{ borderRadius: '20px', fontSize: '0.75rem' }} onClick={() => document.getElementById('scammer-dp-upload').click()}>
                      <i className="material-icons mr-1" style={{ fontSize: '13px', verticalAlign: 'text-bottom' }}>camera_alt</i> {fv.scammerDp ? 'Change Image' : 'Upload Image'}
                    </Button>
                  </Col>
                </Row>

                {activePlatformFields.length > 0 && (
                  <Row form className="mt-3">
                    {activePlatformFields.map(field => {
                      const fieldErr = errors[`dynamic_${field.fieldKey}`];
                      return (
                        <Col md="12" className="form-group mb-3" key={field.id || field._id}>
                          <label style={LS}>{field.label} {field.required && <span className="text-danger">*</span>}</label>
                          {field.type === 'textarea' ? (
                            <FormTextarea
                              value={fv.dynamicFields[field.fieldKey] || ''}
                              onChange={e => setDynamic(field.fieldKey)(e.target.value)}
                              placeholder={field.placeholder || ''}
                              invalid={!!fieldErr}
                            />
                          ) : field.type === 'select' ? (
                            <FormSelect
                              value={fv.dynamicFields[field.fieldKey] || ''}
                              onChange={e => setDynamic(field.fieldKey)(e.target.value)}
                              invalid={!!fieldErr}
                            >
                              <option value="" disabled>Select {field.label}</option>
                              {field.options && field.options.map((opt, i) => (
                                <option key={i} value={opt}>{opt}</option>
                              ))}
                            </FormSelect>
                          ) : field.type === 'checkbox' ? (
                            <FormCheckbox
                              checked={!!fv.dynamicFields[field.fieldKey]}
                              onChange={e => setDynamic(field.fieldKey)(e.target.checked)}
                              invalid={!!fieldErr}
                            >
                              {field.placeholder || field.label}
                            </FormCheckbox>
                          ) : field.type === 'phone' ? (
                            <InputGroup>
                              <InputGroupAddon type="prepend">
                                <FormSelect
                                  value={fv.dynamicFields[field.fieldKey + '_code'] || '+92'}
                                  onChange={e => setDynamic(field.fieldKey + '_code')(e.target.value)}
                                  style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0, minWidth: '80px' }}
                                >
                                  {countryCodeOptions?.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.value}</option>
                                  )) || <option value="+92">+92</option>}
                                </FormSelect>
                              </InputGroupAddon>
                              <FormInput
                                value={fv.dynamicFields[field.fieldKey] || ''}
                                onChange={e => setDynamic(field.fieldKey)(e.target.value.replace(/\D/g, ''))}
                                placeholder={field.placeholder || "3001234567"}
                                invalid={!!fieldErr}
                              />
                            </InputGroup>
                          ) : (
                            <FormInput
                              type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : field.type === 'date' ? 'date' : 'text'}
                              value={fv.dynamicFields[field.fieldKey] || ''}
                              onChange={e => setDynamic(field.fieldKey)(e.target.value)}
                              placeholder={field.placeholder || ''}
                              invalid={!!fieldErr}
                            />
                          )}
                          {fieldErr && <FormFeedback className={field.type === 'checkbox' ? 'd-block' : ''}>{fieldErr}</FormFeedback>}
                        </Col>
                      );
                    })}
                  </Row>
                )}

                {/* Evidence */}
                <h6 className="mt-4 mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>photo_camera</i> Evidence
                </h6>
                <div className="form-group mb-4 mb-lg-0">
                  <div
                    className="rounded d-flex flex-column align-items-center justify-content-center py-4 mb-3"
                    style={{ border: '2px dashed #b3d4fc', backgroundColor: '#f9fcff', cursor: 'pointer' }}
                    onClick={() => document.getElementById('evidence-upload').click()}
                  >
                    <i className="material-icons text-primary mb-1" style={{ fontSize: '24px' }}>cloud_upload</i>
                    <span className="font-weight-bold mb-1" style={{ color: '#2c3e50', fontSize: '0.95rem' }}>
                      {fv.evidenceImages.length > 0 ? "Click to add more images" : "Click to upload images or drag and drop"}
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.8rem' }}>PNG, JPG, JPEG (Max 2-3 pictures allowed, Max. 5MB per file)</span>
                  </div>
                  <input id="evidence-upload" type="file" multiple accept="image/*" className="d-none" onChange={e => {
                    const files = Array.from(e.target.files);
                    const merged = [...fv.evidenceImages, ...files].slice(0, 3);
                    set('evidenceImages')(merged);
                  }} />

                  {fv.evidenceImages.length > 0 && (
                    <div className="d-flex flex-wrap mb-2 mt-3">
                      {fv.evidenceImages.map((file, idx) => (
                        <div key={idx} className="position-relative mr-3 mb-2" style={{ width: '70px', height: '70px' }}>
                          <img
                            src={URL.createObjectURL(file)}
                            alt="preview"
                            className="w-100 h-100 object-fit-cover rounded border"
                          />
                          <div
                            className="position-absolute bg-danger text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                            style={{ width: '18px', height: '18px', top: '-6px', right: '-6px', cursor: 'pointer' }}
                            onClick={() => {
                              const newImgs = fv.evidenceImages.filter((_, i) => i !== idx);
                              set('evidenceImages')(newImgs);
                            }}
                          >
                            <i className="material-icons" style={{ fontSize: '12px' }}>close</i>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {errors.evidenceImages && <div className="text-danger d-block mb-2" style={{ fontSize: '80%' }}>{errors.evidenceImages}</div>}
                  <small className="form-text text-muted mt-2">You can upload multiple screenshots as evidence (Max 2-3).</small>
                </div>
              </Col>

              {/* Right Column */}
              <Col lg="6" md="12" className="mt-4 mt-lg-0 pl-lg-4">

                {/* Incident Details */}
                <h6 className="mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>description</i> Incident Details
                </h6>
                <div className="form-group mb-3">
                  <label style={LS}>Scam Category <span className="text-danger">*</span></label>
                  <Select
                    options={catOpts}
                    value={catOpts.find(o => o.value === fv.incidentType) || null}
                    onChange={opt => set('incidentType')(opt ? opt.value : null)}
                    placeholder={
                      !fv.scammerRole
                        ? 'Please select a Role first to load the available categories.'
                        : catsLoading
                          ? 'Loading categories...'
                          : catOpts.length === 0
                            ? 'No categories available for this Role.'
                            : 'What happened? (e.g., Scam, Fraud)'
                    }
                    isDisabled={!fv.scammerRole || catsLoading}
                    isLoading={catsLoading}
                    isClearable
                    classNamePrefix="react-select"
                    styles={{ control: (base) => ({ ...base, borderColor: errors.incidentType ? '#c32227' : base.borderColor }) }}
                  />
                  {!fv.scammerRole && (
                    <small className="text-muted d-block mt-1">Please select a Role first to load the available categories.</small>
                  )}
                  {fv.scammerRole && !catsLoading && catOpts.length === 0 && (
                    <small className="text-muted d-block mt-1">No categories available for this Role yet.</small>
                  )}
                  {errors.incidentType && <div className="invalid-feedback d-block">{errors.incidentType}</div>}
                </div>
                <div className="form-group mb-4">
                  <label style={LS}>Date of incident <span className="text-danger">*</span></label>
                  <FormInput
                    type="date"
                    value={fv.incidentDate}
                    onChange={e => set('incidentDate')(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    invalid={!!errors.incidentDate}
                  />
                  {errors.incidentDate && <FormFeedback>{errors.incidentDate}</FormFeedback>}
                </div>

                {/* Report Description */}
                <h6 className="mt-4 mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>chat_bubble_outline</i> Report Description
                </h6>
                <div className="form-group mb-4">
                  <p className="text-muted mb-2" style={{ fontSize: '0.85rem' }}>Please provide detailed information about what happened.</p>
                  <FormTextarea
                    rows="6"
                    value={fv.description}
                    onChange={e => set('description')(e.target.value)}
                    invalid={!!errors.description}
                    placeholder="Describe the scam in detail..."
                  />
                  {errors.description && <FormFeedback>{errors.description}</FormFeedback>}
                  <div className="text-right mt-1" style={{ fontSize: '0.75rem', color: '#adb5bd' }}>{fv.description.length}/1000</div>
                </div>

                {/* Additional Information */}
                <h6 className="mt-4 mb-3 d-flex align-items-center" style={H_STYLE}>
                  <i className="material-icons mr-2" style={ICON_STYLE}>info_outline</i> Additional Information
                </h6>
                <div className="form-group mb-4">
                  <FormCheckbox checked={fv.agreed} onChange={e => set('agreed')(e.target.checked)}>
                    <span className="text-muted ml-1">I have read and agree to the reporting guidelines.</span>
                  </FormCheckbox>
                  {errors.agreed && <div className="text-danger mt-1" style={{ fontSize: '12px' }}>{errors.agreed}</div>}
                </div>

                <div className="mt-4 pt-3 border-top">
                  <Button outline theme="primary" type="submit" disabled={submitting} className="px-4 py-2 font-weight-bold">
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                        Submitting...
                      </>
                    ) : 'Submit Report'}
                  </Button>
                </div>
              </Col>
            </Row>
          </form>
        </CardBody>
      </Card>
    </>
  );
};

const AddReportPlaceholder = () => {
  const { id } = useParams();
  const [editReport, setEditReport] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const { types: roles, status: rolesStatus, refetch: refetchRoles } = useRoles();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    reportsService.getById(id)
      .then(res => {
        // Backend returns { report, activityHistory } inside data.data
        const payload = res?.data?.data ?? res?.data ?? null;
        const report = payload?.report ?? payload ?? null;
        setEditReport(report);
      })
      .catch(() => setEditReport(null))
      .finally(() => setLoading(false));
  }, [id]);

  const isRolesLoading = rolesStatus === 'idle' || rolesStatus === 'loading';
  const isRolesFailed = rolesStatus === 'failed';

  return (
    <div className="main-content-container container-fluid px-4 pb-5">
      {(loading || isRolesLoading) ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" />
          <p className="mt-3 text-muted">Loading...</p>
        </div>
      ) : isRolesFailed ? (
        <div className="text-center py-5">
          <p className="text-danger">Failed to load necessary data.</p>
          <Button onClick={refetchRoles}>Retry</Button>
        </div>
      ) : (
        <AddReportFormContent roles={roles} editReport={id ? editReport : null} />
      )}
    </div>
  );
};

export default AddReportPlaceholder;
