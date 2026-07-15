import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import platformsService from '../../services/platformsService';

export const fetchPlatforms = createAsyncThunk('platforms/fetchPlatforms', async (_, { rejectWithValue }) => {
  try {
    const res = await platformsService.getAll();
    return res.data.data; // { platforms, fields } or just platforms. Backend sends { platforms, fields: [] } ?? 
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addPlatform = createAsyncThunk('platforms/addPlatform', async (platformData, { rejectWithValue }) => {
  try {
    const res = await platformsService.create(platformData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updatePlatformStatus = createAsyncThunk('platforms/updatePlatformStatus', async (id, { rejectWithValue }) => {
  try {
    const res = await platformsService.toggleStatus(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updatePlatform = createAsyncThunk('platforms/updatePlatform', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await platformsService.update(id, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deletePlatform = createAsyncThunk('platforms/deletePlatform', async (id, { rejectWithValue }) => {
  try {
    await platformsService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const fetchPlatformFields = createAsyncThunk('platforms/fetchPlatformFields', async (platformId, { rejectWithValue }) => {
  try {
    const res = await platformsService.getFields(platformId);
    return { platformId, fields: res.data.data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addField = createAsyncThunk('platforms/addField', async ({ platformId, fieldData }, { rejectWithValue }) => {
  try {
    const res = await platformsService.createField(platformId, fieldData);
    return res.data.data; // backend returns the created field
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateField = createAsyncThunk('platforms/updateField', async ({ fieldId, data }, { rejectWithValue }) => {
  try {
    const res = await platformsService.updateField(fieldId, data);
    return res.data.data; 
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateFieldStatus = createAsyncThunk('platforms/updateFieldStatus', async (fieldId, { rejectWithValue }) => {
  try {
    const res = await platformsService.toggleFieldStatus(fieldId);
    return res.data.data; 
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteField = createAsyncThunk('platforms/deleteField', async (fieldId, { rejectWithValue }) => {
  try {
    await platformsService.deleteField(fieldId);
    return fieldId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  list: [],
  fields: [],
  status: 'idle',
  error: null,
  modalMode: null,
  fieldModalMode: null,
  pendingDeleteId: null,
  pendingDeleteFieldId: null,
};

export const platformsSlice = createSlice({
  name: 'platforms',
  initialState,
  reducers: {
    openAddModal: (state) => { state.modalMode = 'add'; },
    openEditModal: (state, action) => { state.modalMode = action.payload; },
    closeModal: (state) => { state.modalMode = null; },
    openAddFieldModal: (state) => { state.fieldModalMode = 'add'; },
    openEditFieldModal: (state, action) => { state.fieldModalMode = action.payload; },
    closeFieldModal: (state) => { state.fieldModalMode = null; },
    requestDelete: (state, action) => { state.pendingDeleteId = action.payload; },
    cancelDelete: (state) => { state.pendingDeleteId = null; },
    requestDeleteField: (state, action) => { state.pendingDeleteFieldId = action.payload; },
    cancelDeleteField: (state) => { state.pendingDeleteFieldId = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlatforms.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchPlatforms.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const payload = action.payload;
        const list = Array.isArray(payload) ? payload : (payload.platforms || []);
        state.list = list;
        // The platforms endpoint embeds each platform's fields; derive the flat
        // fields collection from them (falling back to an explicit fields array).
        state.fields = Array.isArray(payload)
          ? list.flatMap((p) => p.fields || [])
          : (payload.fields || []);
      })
      .addCase(fetchPlatforms.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addPlatform.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.modalMode = null;
      })
      .addCase(updatePlatformStatus.fulfilled, (state, action) => {
        const platform = state.list.find(p => p._id === action.payload._id || p.id === action.payload.id);
        if (platform) platform.status = action.payload.status;
      })
      .addCase(updatePlatform.fulfilled, (state, action) => {
        const platform = state.list.find(p => p._id === action.payload._id || p.id === action.payload.id);
        if (platform) Object.assign(platform, action.payload);
        state.modalMode = null;
      })
      .addCase(deletePlatform.fulfilled, (state, action) => {
        state.list = state.list.filter(p => p._id !== action.payload && p.id !== action.payload);
        state.pendingDeleteId = null;
      })
      // Fields
      .addCase(fetchPlatformFields.fulfilled, (state, action) => {
        // We can just push all fields or replace them
        const newFields = action.payload.fields;
        const otherFields = state.fields.filter(f => f.platformId !== action.payload.platformId);
        state.fields = [...otherFields, ...newFields];
      })
      .addCase(addField.fulfilled, (state, action) => {
        state.fields.unshift(action.payload);
        state.fieldModalMode = null;
      })
      .addCase(updateField.fulfilled, (state, action) => {
        const field = state.fields.find(f => f._id === action.payload._id || f.id === action.payload.id);
        if (field) Object.assign(field, action.payload);
        state.fieldModalMode = null;
      })
      .addCase(updateFieldStatus.fulfilled, (state, action) => {
        const field = state.fields.find(f => f._id === action.payload._id || f.id === action.payload.id);
        if (field) field.status = action.payload.status;
      })
      .addCase(deleteField.fulfilled, (state, action) => {
        state.fields = state.fields.filter(f => f._id !== action.payload && f.id !== action.payload);
        state.pendingDeleteFieldId = null;
      });
  }
});

export const {
  openAddModal, openEditModal, closeModal,
  openAddFieldModal, openEditFieldModal, closeFieldModal,
  requestDelete, cancelDelete, requestDeleteField, cancelDeleteField
} = platformsSlice.actions;

export default platformsSlice.reducer;
