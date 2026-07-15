import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, CardBody, Badge, Button } from "shards-react";
import "./search.css";

import SearchHero from "@/views/users/search/components/SearchHero";
import { useSearch } from "@/store/hooks/useSearch";
import { usePlatforms } from "@/store/hooks/usePlatforms";
import Avatar from "@/components/common/Avatar";

// ─── Icon map for dynamic field types ───────────────────────────────────────
const FIELD_ICON = {
  phone:    "phone",
  email:    "email",
  url:      "link",
  text:     "notes",
  number:   "tag",
  date:     "event",
  select:   "check_circle_outline",
  radio:    "radio_button_checked",
  checkbox: "check_box_outline_blank",
};

// ─── Format a raw dynamic field value for display ───────────────────────────
function formatValue(value, type) {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) {
    const cleaned = value.filter(Boolean).map(String);
    return cleaned.length ? cleaned.join(", ") : null;
  }
  const str = String(value).trim();
  if (!str) return null;
  if (type === "date") {
    try { return new Date(str).toLocaleDateString("en-PK"); } catch { return str; }
  }
  return str;
}

// ─── Single info row inside a card ──────────────────────────────────────────
const InfoRow = ({ icon, label, value, isLink }) => {
  if (!value) return null;
  return (
    <div className="sr-field d-flex align-items-start mb-2">
      <i className="material-icons sr-field__icon mr-2 text-muted flex-shrink-0">{icon}</i>
      <div className="sr-field__body overflow-hidden">
        <span className="sr-field__label d-block text-muted">{label}</span>
        {isLink ? (
          <a
            href={/^https?:\/\//i.test(value) ? value : ("https://" + value)}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-field__value text-primary d-block text-truncate"
            title={value}
          >
            {value}
          </a>
        ) : (
          <span className="sr-field__value d-block text-truncate" title={value}>{value}</span>
        )}
      </div>
    </div>
  );
};

// ─── Result card ─────────────────────────────────────────────────────────────
const ResultCard = ({ result, platformFields, index, viewMode }) => {
  const [descExpanded, setDescExpanded] = useState(false);

  const roleName    = result.role || "";
  const displayName = result.scammerName || `Report ${result.id}`;
  const badgeTheme  = roleName === "PM" ? "primary" : "danger";
  const borderColor = roleName === "PMM" ? "#dc3545" : "#ff4a6b";

  // Build dynamic field display rows from platform field definitions
  const dynRows = platformFields
    .filter(f => {
      const s = String(f.status || "").toLowerCase();
      return s === "active" || s === "";
    })
    .map(f => {
      const raw   = result.dynamicFields[f.fieldKey];
      const value = formatValue(raw, f.type);
      if (!value) return null;
      return {
        key:    f.fieldKey,
        icon:   FIELD_ICON[f.type] || "info_outline",
        label:  f.label || f.fieldKey,
        value,
        isLink: f.type === "url",
      };
    })
    .filter(Boolean);

  // Fallback: show any dynamic field values that have no matching field definition
  // (e.g. platform fields deleted after report was submitted)
  const definedKeys = new Set(platformFields.map(f => f.fieldKey));
  const extraRows = Object.entries(result.dynamicFields)
    .filter(([k, v]) => !definedKeys.has(k) && v !== null && v !== undefined && String(v).trim())
    .map(([k, v]) => ({
      key:    k,
      icon:   "info_outline",
      label:  k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
      value:  String(v).trim(),
      isLink: /^https?:\/\//i.test(String(v)),
    }));

  const allDynRows = [...dynRows, ...extraRows];

  const desc = result.description;
  const descShort = desc && desc.length > 130 ? desc.slice(0, 130) + "…" : desc;

  return (
    <Col
      lg={viewMode === "grid" ? "6" : "12"}
      md="12" sm="12"
      className="mb-4"
    >
      <Card
        className="shadow-sm h-100 search-result-card border-0"
        style={{
          animation: `fadeInUp 0.4s ease-out ${Math.min(index, 8) * 0.07}s both`,
          borderLeft: `5px solid ${borderColor}`,
        }}
      >
        <CardBody className="p-3 p-md-4">

          {/* ── Header ── */}
          <div className="d-flex align-items-start justify-content-between mb-3">
            <div className="d-flex align-items-center flex-grow-1 overflow-hidden mr-2">
              <Avatar
                src={result.scammerProfilePic}
                name={displayName}
                size={46}
                className="mr-3 flex-shrink-0"
              />
              <div className="overflow-hidden">
                <h6 className="mb-0 font-weight-bold d-flex align-items-center">
                  <span className="text-truncate mr-1 d-block" style={{ maxWidth: 180 }}>
                    {displayName}
                  </span>
                  <i className="material-icons text-danger ml-1" style={{ fontSize: 15 }}>gavel</i>
                </h6>
                <span className="text-muted" style={{ fontSize: 12 }}>{result.id}</span>
              </div>
            </div>
            <div className="d-flex flex-column align-items-end flex-shrink-0 ml-1">
              {roleName && (
                <Badge theme={badgeTheme} className="mb-1 result-role-badge">{roleName}</Badge>
              )}
              <span className="text-danger font-weight-bold" style={{ fontSize: 11, letterSpacing: 0.4 }}>
                ⚠ Blacklisted
              </span>
            </div>
          </div>

          <hr className="mt-2 mb-3" />

          {/* ── Fields ── */}
          <div>
            {/* Fixed field: scammer phone (always shown if present) */}
            {result.scammerPhone && (
              <InfoRow icon="phone" label="Phone" value={result.scammerPhone} />
            )}

            {/* All platform-specific dynamic fields */}
            {allDynRows.map(row => (
              <InfoRow
                key={row.key}
                icon={row.icon}
                label={row.label}
                value={row.value}
                isLink={row.isLink}
              />
            ))}

            {/* Platform & scam type */}
            {result.platform && (
              <InfoRow icon="business_center" label="Platform" value={result.platform} />
            )}
            {result.incidentType && (
              <InfoRow icon="warning_amber" label="Scam Type" value={result.incidentType} />
            )}
          </div>

          {/* No fields at all? */}
          {!result.scammerPhone && allDynRows.length === 0 && (
            <p className="text-muted small mb-2 fst-italic">
              <i className="material-icons mr-1 align-middle" style={{ fontSize: 14 }}>info</i>
              No contact details on record for this report.
            </p>
          )}

          {/* ── Description ── */}
          {desc && (
            <div className="mt-2 pt-2 border-top">
              <p className="text-muted mb-0" style={{ fontSize: 13, lineHeight: 1.6 }}>
                <i className="material-icons mr-1 align-middle text-muted" style={{ fontSize: 13 }}>description</i>
                {descExpanded ? desc : descShort}
                {desc.length > 130 && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 ml-1 text-primary"
                    style={{ fontSize: 12, verticalAlign: "baseline" }}
                    onClick={() => setDescExpanded(e => !e)}
                  >
                    {descExpanded ? "less" : "more"}
                  </button>
                )}
              </p>
            </div>
          )}
        </CardBody>
      </Card>
    </Col>
  );
};

// ─── Main Search Page ─────────────────────────────────────────────────────────
const Search = () => {
  const {
    query, roleFilter,
    handleRoleChange, handleQueryChange, handleSearchSubmit,
    searchResults, hasSearchActive, isLoaded, fetchError, totalPublicReports,
  } = useSearch();

  const { getPlatformFields, loadPlatformFields, allFields } = usePlatforms();
  const [viewMode, setViewMode] = useState("grid");

  // Load platform field definitions for every unique platform in the results
  // so dynamic field labels are available when rendering cards.
  useEffect(() => {
    if (!searchResults.length) return;
    const seenIds = new Set();
    searchResults.forEach(r => {
      if (r.platformId && !seenIds.has(r.platformId)) {
        seenIds.add(r.platformId);
        // Only fetch if we don't already have fields for this platform
        const already = allFields.some(f => f.platformId === r.platformId);
        if (!already) loadPlatformFields(r.platformId);
      }
    });
  }, [searchResults, allFields, loadPlatformFields]);

  return (
    <Container fluid className="px-0 search-page">

      {/* ── Hero / search bar ── */}
      <div className={`search-hero-container ${hasSearchActive ? "active" : ""}`}>
        <SearchHero
          value={query}
          roleFilter={roleFilter}
          onRoleChange={handleRoleChange}
          onChange={handleQueryChange}
          onSubmit={handleSearchSubmit}
          hasSearchActive={hasSearchActive}
          isLoading={!isLoaded}
          totalPublicReports={totalPublicReports}
        />
      </div>

      {/* ── Results ── */}
      <Container
        className={`search-results-container ${
          hasSearchActive ? "visible opacity-100" : "hidden opacity-0 invisible"
        }`}
      >
        {hasSearchActive && (
          <Row className="mt-2">
            <Col lg="12">

              {/* Error banner */}
              {fetchError && (
                <div className="alert alert-warning mb-3">{fetchError}</div>
              )}

              {/* Results header bar */}
              <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
                <div className="mb-2 mb-md-0">
                  <h4 className="mb-1 font-weight-bold d-flex align-items-center results-count-title">
                    <span className="text-primary mr-2 d-flex align-items-center justify-content-center results-count-badge">
                      {searchResults.length}
                    </span>
                    {searchResults.length === 1 ? "Result found" : "Results found"}
                  </h4>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    {query && (
                      <>
                        Showing results for <strong>"{query}"</strong>
                        {roleFilter && (
                          <span className="ml-2">
                            · Role: <strong>{roleFilter}</strong>
                          </span>
                        )}
                      </>
                    )}
                    {!query && roleFilter && (
                      <>Filtering by Role: <strong>{roleFilter}</strong></>
                    )}
                  </div>
                </div>

                {/* View mode toggle */}
                <div className="d-flex align-items-center">
                  <Button
                    theme="white"
                    onClick={() => setViewMode("grid")}
                    className={`border shadow-sm p-1 mr-2 bg-white d-flex align-items-center justify-content-center view-mode-btn ${
                      viewMode === "grid" ? "text-primary border-primary" : "text-muted"
                    }`}
                  >
                    <i className="material-icons view-mode-icon">grid_view</i>
                  </Button>
                  <Button
                    theme="white"
                    onClick={() => setViewMode("list")}
                    className={`border shadow-sm p-1 bg-white d-flex align-items-center justify-content-center view-mode-btn ${
                      viewMode === "list" ? "text-primary border-primary" : "text-muted"
                    }`}
                  >
                    <i className="material-icons view-mode-icon">view_list</i>
                  </Button>
                </div>
              </div>

              {/* Cards */}
              <Row>
                {searchResults.length > 0 ? (
                  searchResults.map((result, index) => (
                    <ResultCard
                      key={result.id}
                      result={result}
                      platformFields={getPlatformFields(result.platformId)}
                      index={index}
                      viewMode={viewMode}
                    />
                  ))
                ) : (
                  <Col xs="12">
                    <div className="text-center py-5">
                      <i
                        className="material-icons text-muted mb-3 d-block"
                        style={{ fontSize: 64 }}
                      >
                        search_off
                      </i>
                      <h5 className="text-muted mb-2">No results found</h5>
                      <p className="text-muted" style={{ fontSize: 14 }}>
                        Try a different name, phone number, email, username, or link.
                      </p>
                    </div>
                  </Col>
                )}
              </Row>
            </Col>
          </Row>
        )}
      </Container>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        .sr-field__icon { font-size: 15px; margin-top: 3px; }
        .sr-field__label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.6px; line-height: 1.2; }
        .sr-field__value { font-size: 13px; font-weight: 500; }
        .sr-field__value a { font-size: 13px; }
      ` }} />
    </Container>
  );
};

export default Search;
