import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notificationsService from '../../services/notificationsService';

// Backend notification documents are { _id, title, message, isRead, createdAt }.
// The notifications table renders { id, description, date, time }, so normalize
// each doc into that display shape (while keeping _id/isRead for reducers).
const toDisplayNotification = (n) => {
  const created = n.createdAt ? new Date(n.createdAt) : null;
  return {
    ...n,
    id: n.id || n._id,
    description: n.description || n.message || n.title || '',
    date: n.date || (created ? created.toISOString().slice(0, 10) : ''),
    time: n.time || (created ? created.toTimeString().slice(0, 8) : ''),
  };
};

export const fetchNotifications = createAsyncThunk('notifications/fetchNotifications', async (params, { rejectWithValue }) => {
  try {
    const res = await notificationsService.getAll(params);
    return res.data.data; // { notifications, total, page, totalPages }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const markNotificationAsRead = createAsyncThunk('notifications/markNotificationAsRead', async (id, { rejectWithValue }) => {
  try {
    const res = await notificationsService.markAsRead(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteNotification = createAsyncThunk('notifications/deleteNotification', async (id, { rejectWithValue }) => {
  try {
    await notificationsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  list: [],
  total: 0,
  unreadCount: 0,
  page: 1,
  totalPages: 1,
  status: 'idle',
  error: null
};

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = (action.payload.notifications || []).map(toDisplayNotification);
        state.total = action.payload.total || 0;
        state.unreadCount = action.payload.unreadCount || 0;
        state.page = action.payload.page || 1;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const item = state.list.find(n => n._id === action.payload._id || n.id === action.payload.id);
        if (item && !item.isRead) {
          item.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.list = state.list.filter(n => n._id !== action.payload && n.id !== action.payload);
      });
  }
});

export default notificationsSlice.reducer;
