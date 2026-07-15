import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import incidentTypesService from '../../services/incidentTypesService';

export const fetchIncidentTypes = createAsyncThunk('incidentTypes/fetchIncidentTypes', async (_, { rejectWithValue }) => {
  try {
    const res = await incidentTypesService.getAll();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addIncidentType = createAsyncThunk('incidentTypes/addIncidentType', async (typeData, { rejectWithValue }) => {
  try {
    const res = await incidentTypesService.create(typeData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateIncidentType = createAsyncThunk('incidentTypes/updateIncidentType', async ({ id, values }, { rejectWithValue }) => {
  try {
    const res = await incidentTypesService.update(id, values);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateIncidentTypeStatus = createAsyncThunk('incidentTypes/updateIncidentTypeStatus', async (id, { rejectWithValue }) => {
  try {
    const res = await incidentTypesService.toggleStatus(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteIncidentType = createAsyncThunk('incidentTypes/deleteIncidentType', async (id, { rejectWithValue }) => {
  try {
    await incidentTypesService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  list: [],
  status: 'idle',
  error: null,
  modalMode: null,
  pendingDeleteId: null,
};

export const incidentTypesSlice = createSlice({
  name: 'incidentTypes',
  initialState,
  reducers: {
    openAddModal: (state) => { state.modalMode = 'add'; },
    openEditModal: (state, action) => { state.modalMode = action.payload; },
    closeModal: (state) => { state.modalMode = null; },
    requestDelete: (state, action) => { state.pendingDeleteId = action.payload; },
    cancelDelete: (state) => { state.pendingDeleteId = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIncidentTypes.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchIncidentTypes.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchIncidentTypes.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addIncidentType.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.modalMode = null;
      })
      .addCase(updateIncidentType.fulfilled, (state, action) => {
        const type = state.list.find(i => i._id === action.payload._id || i.id === action.payload.id);
        if (type) Object.assign(type, action.payload);
        state.modalMode = null;
      })
      .addCase(updateIncidentTypeStatus.fulfilled, (state, action) => {
        const type = state.list.find(i => i._id === action.payload._id || i.id === action.payload.id);
        if (type) type.status = action.payload.status;
      })
      .addCase(deleteIncidentType.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i._id !== action.payload && i.id !== action.payload);
        state.pendingDeleteId = null;
      });
  }
});

export const { openAddModal, openEditModal, closeModal, requestDelete, cancelDelete } = incidentTypesSlice.actions;

export default incidentTypesSlice.reducer;
