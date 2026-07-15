import { useState, useEffect, useMemo } from "react";
import searchService from "@/services/searchService";

// Compares two digit-only phone strings, tolerant of country-code (e.g. 92)
// vs local (leading 0) prefixes. Returns true if one is a tail/substring of
// the other after stripping leading zeros — so "923001234567" matches
// "03001234567" (both share the significant tail "3001234567").
function phoneDigitsMatch(stored, query) {
  if (!stored || !query) return false;
  const a = stored.replace(/^0+/, "");
  const b = query.replace(/^0+/, "");
  if (!a || !b) return false;
  return a.endsWith(b) || b.endsWith(a) || a.includes(b) || b.includes(a);
}

export function useSearch() {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState(null);
  const [reports, setReports] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const handleQueryChange = (event) => { setQuery(event.target.value); };

  const handleRoleChange = (role) => {
    setRoleFilter(role);
    // If there's already an active search, re-run it with the new role
    if (submittedQuery !== null) {
      setSubmittedQuery(prev => ({ ...prev, roleFilter: role }));
    }
  };

  const handleSearchSubmit = () => {
    setSubmittedQuery({ query: query.trim(), roleFilter });
  };

  // Fetch ALL approved public reports once on mount — client-side filtering
  // is fast enough for typical dataset sizes and avoids round-trips per keystroke.
  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const response = await searchService.searchPublic({ limit: 10000 });
        const payload = response.data?.data;
        const docs = Array.isArray(payload)
          ? payload
          : (payload?.reports || payload?.docs) || [];
        setReports(docs);
      } catch (err) {
        setFetchError("Failed to load search data. Please refresh.");
      } finally {
        setIsLoaded(true);
      }
    };
    fetchPublicData();
  }, []);

  // Pre-build normalised, searchable records so filtering is O(n) per keystroke.
  const normalizedReports = useMemo(() => {
    return reports.map(r => {
      const dynFields = r.dynamicFields || {};

      // Collect every dynamic field value as a flat string for full-text search.
      // Also keep a phone-normalised version so "+92 300 1234567" matches "03001234567".
      const dynParts = [];
      const dynPhoneCleans = [];

      Object.values(dynFields).forEach(v => {
        if (v === null || v === undefined) return;
        const str = String(v).trim();
        if (!str) return;
        dynParts.push(str.toLowerCase());
        // Strip all non-digit chars for phone-style matching
        const digits = str.replace(/\D/g, "");
        if (digits.length >= 7) dynPhoneCleans.push(digits);
      });

      const platformId =
        r.platform?.id ||
        r.platform?._id ||
        (typeof r.platform === "string" ? r.platform : null);

      const scammerPhone = r.scammerPhone || "";

      return {
        // ── Display fields ─────────────────────────────────────────────────
        id: r.reportId || r._id || r.id,
        scammerName:     r.scammerName     || "",
        scammerPhone,
        scammerProfilePic: r.scammerProfilePic || null,
        role:          r.scammerRole?.name || "",
        platform:      r.platform?.name   || "",
        platformId,
        incidentType:  r.incidentType?.name || "",
        description:   r.description      || "",
        dynamicFields: dynFields,
        evidenceImages: r.evidenceImages  || [],
        status:        "Blacklisted",
        createdAt:     r.createdAt,

        // ── Internal search helpers ────────────────────────────────────────
        _searchText: [
          r.scammerName      || "",
          scammerPhone,
          r.reportId         || "",
          r.description      || "",
          r.incidentType?.name || "",
          r.platform?.name   || "",
          ...dynParts,
        ].join(" ").toLowerCase(),

        // Phone digits only (for number-only queries like "03001234567")
        _phoneDigits: scammerPhone.replace(/\D/g, ""),
        _dynPhoneDigits: dynPhoneCleans,
      };
    });
  }, [reports]);

  const searchResults = useMemo(() => {
    if (!submittedQuery) return [];

    const rawQ = submittedQuery.query.toLowerCase();
    const qDigits = rawQ.replace(/\D/g, "");

    return normalizedReports.filter(r => {
      // Role filter (empty = show all)
      const matchesRole =
        !submittedQuery.roleFilter || r.role === submittedQuery.roleFilter;

      // If no text query, only role filter applies
      if (!rawQ) return matchesRole;

      // Full-text match on the pre-built search string
      const textMatch = r._searchText.includes(rawQ);

      // Phone number match (min 7 digits to avoid false positives).
      // phoneDigitsMatch handles country-code vs local-prefix differences,
      // e.g. "+92 300 1234567" should match a query of "03001234567".
      const phoneMatch =
        qDigits.length >= 7 &&
        (phoneDigitsMatch(r._phoneDigits, qDigits) ||
          r._dynPhoneDigits.some(d => phoneDigitsMatch(d, qDigits)));

      return (textMatch || phoneMatch) && matchesRole;
    });
  }, [submittedQuery, normalizedReports]);

  return {
    query,
    setQuery,
    roleFilter,
    handleRoleChange,
    handleQueryChange,
    handleSearchSubmit,
    searchResults,
    hasSearchActive: submittedQuery !== null,
    isLoaded,
    fetchError,
    totalPublicReports: reports.length,
  };
}
