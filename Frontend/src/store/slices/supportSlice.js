import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import supportService from '../../services/supportService';

export const fetchSettings = createAsyncThunk('support/fetchSettings', async (_, { rejectWithValue }) => {
  try {
    const res = await supportService.getSettings();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateSettings = createAsyncThunk('support/updateSettings', async (settingsData, { rejectWithValue }) => {
  try {
    const res = await supportService.updateSettings(settingsData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const fetchMessages = createAsyncThunk('support/fetchMessages', async (params, { rejectWithValue }) => {
  try {
    const res = await supportService.getMessages(params);
    return res.data.data; // { messages, total, page, totalPages }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const submitMessage = createAsyncThunk('support/submitMessage', async (messageData, { rejectWithValue }) => {
  try {
    const res = await supportService.sendMessage(messageData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const markMessageAsRead = createAsyncThunk('support/markMessageAsRead', async (id, { rejectWithValue }) => {
  try {
    const res = await supportService.markMessageAsRead(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteMessage = createAsyncThunk('support/deleteMessage', async (id, { rejectWithValue }) => {
  try {
    await supportService.deleteMessage(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  settings: null,
  messages: [],
  totalMessages: 0,
  page: 1,
  totalPages: 1,
  settingsStatus: 'idle',
  messagesStatus: 'idle',
  error: null
};

export const supportSlice = createSlice({
  name: 'support',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => { state.settingsStatus = 'loading'; })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.settingsStatus = 'succeeded';
        state.settings = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.settingsStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      })
      .addCase(fetchMessages.pending, (state) => { state.messagesStatus = 'loading'; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messagesStatus = 'succeeded';
        state.messages = action.payload.messages || [];
        state.totalMessages = action.payload.total || 0;
        state.page = action.payload.page || 1;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.messagesStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(submitMessage.fulfilled, (state, action) => {
        state.messages.unshift(action.payload);
      })
      .addCase(markMessageAsRead.fulfilled, (state, action) => {
        const msg = state.messages.find(m => m._id === action.payload._id || m.id === action.payload.id);
        if (msg) msg.status = 'read';
      })
      .addCase(deleteMessage.fulfilled, (state, action) => {
        state.messages = state.messages.filter(m => m._id !== action.payload && m.id !== action.payload);
      });
  }
});

export default supportSlice.reducer;
