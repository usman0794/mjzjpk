// -----------------------------------------------------------------------
// Centralized API client.
//
// All Redux thunks call the service functions (authService, reportsService,
// etc.) which internally use this client. The interceptors:
//   - attach credentials (httpOnly cookie based auth) via withCredentials
//   - normalize responses so the frontend contract stays stable:
//       * every document gets an `id` alias for its Mongo `_id`
//       * backend status enums are mapped to the Title-Case labels the UI
//         renders (e.g. "in_progress" -> "In Progress")
//   - denormalize outgoing `status` values back to backend enums
//   - handle 401 (expired/revoked session) by logging out
// -----------------------------------------------------------------------
import axios from 'axios';
import { config } from '@/config/env';

// backend enum -> UI display label (applied to any `status` field in responses)
const STATUS_TO_DISPLAY = {
  active: 'Active',
  inactive: 'Inactive',
  blocked: 'Blocked',
  reported: 'Reported',
  on_hold: 'On Hold',
  in_progress: 'Under Review',
  approved: 'Approved',
  rejected: 'Rejected',
  read: 'Read',
  unread: 'Unread',
};

// UI label (or already-lowercase value) -> backend enum (applied to outgoing `status`)
const STATUS_TO_BACKEND = {
  active: 'active',
  inactive: 'inactive',
  blocked: 'blocked',
  reported: 'reported',
  'on hold': 'on_hold',
  on_hold: 'on_hold',
  'in progress': 'in_progress',
  'under review': 'in_progress',
  in_progress: 'in_progress',
  approved: 'approved',
  rejected: 'rejected',
  read: 'read',
  unread: 'unread',
  all: 'all',
  'all status': 'all',
  'all users': 'all',
};

const isPlainObject = (v) =>
  v !== null && typeof v === 'object' && !Array.isArray(v) &&
  !(typeof File !== 'undefined' && v instanceof File) &&
  !(typeof Blob !== 'undefined' && v instanceof Blob);

// Recursively: add `id` alias for `_id`, and map `status` enums -> display labels.
const normalizeResponse = (node, seen = new Set()) => {
  if (Array.isArray(node)) {
    node.forEach((item) => normalizeResponse(item, seen));
    return node;
  }
  if (!isPlainObject(node) || seen.has(node)) return node;
  seen.add(node);

  if (node._id !== undefined && node.id === undefined) {
    node.id = typeof node._id === 'object' ? String(node._id) : node._id;
  }
  if (typeof node.status === 'string' && STATUS_TO_DISPLAY[node.status]) {
    node.status = STATUS_TO_DISPLAY[node.status];
  }

  Object.keys(node).forEach((key) => {
    const value = node[key];
    if (value && typeof value === 'object') normalizeResponse(value, seen);
  });
  return node;
};

// Convert any `status`/`newStatus` value on an outgoing payload to the backend enum.
// A value that maps to "all" (e.g. "All Status") is removed so no filter is applied.
const denormalizeStatus = (node, seen = new Set()) => {
  if (!node || typeof node !== 'object' || seen.has(node)) return node;
  if (typeof FormData !== 'undefined' && node instanceof FormData) return node;
  seen.add(node);

  if (Array.isArray(node)) {
    node.forEach((item) => denormalizeStatus(item, seen));
    return node;
  }

  ['status', 'newStatus'].forEach((key) => {
    if (typeof node[key] === 'string') {
      const mapped = STATUS_TO_BACKEND[node[key].toLowerCase()];
      if (mapped === 'all') {
        delete node[key];
      } else if (mapped) {
        node[key] = mapped;
      }
    }
  });

  Object.keys(node).forEach((key) => {
    const value = node[key];
    if (value && typeof value === 'object') denormalizeStatus(value, seen);
  });
  return node;
};

const apiClient = axios.create({
  baseURL: config.API_URL,
  headers: {
    Accept: 'application/json',
  },
  timeout: 30000,
  withCredentials: true,
});

// --- Request interceptor: normalize outgoing status filters/values ---
apiClient.interceptors.request.use((request) => {
  try {
    const hasFormData = typeof FormData !== 'undefined' && request.data instanceof FormData;
    if (hasFormData) {
      delete request.headers?.['Content-Type'];
      delete request.headers?.['content-type'];
    } else {
      request.headers = { ...(request.headers || {}), 'Content-Type': 'application/json' };
    }
    if (request.params) denormalizeStatus(request.params);
    if (request.data && !hasFormData) {
      denormalizeStatus(request.data);
    }
  } catch {
    // never block a request on normalization
  }
  return request;
});

// --- Response interceptor: normalize shape + handle 401 ---
apiClient.interceptors.response.use(
  (response) => {
    try {
      if (response.data) normalizeResponse(response.data);
    } catch {
      // never block a response on normalization
    }
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';
    const isBlocked = status === 403 && /blocked/i.test(message);

    if (status === 401 || isBlocked) {
      try {
        const { store } = await import('@/store');
        const { logout } = await import('@/store/slices/authSlice');
        store.dispatch(logout());
      } catch {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
