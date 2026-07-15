import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import rolesService from '../../services/rolesService';

export const fetchRoles = createAsyncThunk('roles/fetchRoles', async (_, { rejectWithValue }) => {
  try {
    const res = await rolesService.getAll();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addRole = createAsyncThunk('roles/addRole', async (typeData, { rejectWithValue }) => {
  try {
    const res = await rolesService.create(typeData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateRole = createAsyncThunk('roles/updateRole', async ({ id, values }, { rejectWithValue }) => {
  try {
    const res = await rolesService.update(id, values);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateRoleStatus = createAsyncThunk('roles/updateRoleStatus', async (id, { rejectWithValue }) => {
  try {
    const res = await rolesService.toggleStatus(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteRole = createAsyncThunk('roles/deleteRole', async (id, { rejectWithValue }) => {
  try {
    await rolesService.delete(id);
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

export const rolesSlice = createSlice({
  name: 'roles',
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
      .addCase(fetchRoles.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addRole.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.modalMode = null;
      })
      .addCase(updateRole.fulfilled, (state, action) => {
        const type = state.list.find(i => i._id === action.payload._id || i.id === action.payload.id);
        if (type) Object.assign(type, action.payload);
        state.modalMode = null;
      })
      .addCase(updateRoleStatus.fulfilled, (state, action) => {
        const type = state.list.find(i => i._id === action.payload._id || i.id === action.payload.id);
        if (type) type.status = action.payload.status;
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i._id !== action.payload && i.id !== action.payload);
        state.pendingDeleteId = null;
      });
  }
});

export const { openAddModal, openEditModal, closeModal, requestDelete, cancelDelete } = rolesSlice.actions;

export default rolesSlice.reducer;
