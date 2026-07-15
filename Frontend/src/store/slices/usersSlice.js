import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import usersService from '../../services/usersService';

export const fetchUsers = createAsyncThunk('users/fetchUsers', async (params, { rejectWithValue }) => {
  try {
    const res = await usersService.getAll(params);
    return res.data.data.users || res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const addUser = createAsyncThunk('users/addUser', async (userData, { rejectWithValue }) => {
  try {
    const res = await usersService.create(userData);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateUserStatus = createAsyncThunk('users/updateUserStatus', async (id, { rejectWithValue }) => {
  try {
    const res = await usersService.toggleBlock(id);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateUserRole = createAsyncThunk('users/updateUserRole', async ({ id, newRole }, { rejectWithValue }) => {
  try {
    // In our backend, updating role is part of general update
    const res = await usersService.update(id, { role: newRole });
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const deleteUser = createAsyncThunk('users/deleteUser', async (id, { rejectWithValue }) => {
  try {
    await usersService.delete(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

export const updateUser = createAsyncThunk('users/updateUser', async ({ id, updates }, { rejectWithValue }) => {
  try {
    const res = await usersService.update(id, updates);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || err.message);
  }
});

const initialState = {
  list: [],
  status: 'idle',
  error: null
};

export const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const user = state.list.find(u => (u._id && u._id === action.payload._id) || (u.id && u.id === action.payload.id));
        if (user) {
          user.status = action.payload.status;
        }
      })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const user = state.list.find(u => (u._id && u._id === action.payload._id) || (u.id && u.id === action.payload.id));
        if (user) {
          user.role = action.payload.role;
        }
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        const idx = state.list.findIndex(u => u._id === action.payload._id || u.id === action.payload.id);
        if (idx !== -1) state.list[idx] = { ...state.list[idx], ...action.payload };
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.list = state.list.filter(u => u._id !== action.payload && u.id !== action.payload);
      });
  }
});

export default usersSlice.reducer;
