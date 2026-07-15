import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

export const initAuth = createAsyncThunk(
  'auth/initAuth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getSession();
      if (response.data.data.user) {
        return { user: response.data.data.user };
      } else {
        return rejectWithValue("No active session");
      }
    } catch (err) {
      return rejectWithValue("Session expired or unauthorized");
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authService.login({ email, password });
      return { user: response.data.data.user };
    } catch (err) {
      const message = err.response?.data?.message || "Login failed. Please try again.";
      return rejectWithValue(message);
    }
  }
);

export const signup = createAsyncThunk(
  'auth/signup',
  async ({ name, email, password, gender, phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await authService.signup({ fullName: name, email, password, gender, phoneNumber });
      return { user: response.data.data.user };
    } catch (err) {
      let message = err.response?.data?.message || "Signup failed. Please try again.";
      if (err.response?.data?.errors?.length > 0) {
        message = err.response.data.errors[0].msg || message;
      }
      return rejectWithValue(message);
    }
  }
);

export const logoutAction = createAsyncThunk(
  'auth/logoutAction',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      return null;
    } catch (err) {
      return rejectWithValue("Logout failed.");
    }
  }
);

export const loginWithGoogle = createAsyncThunk(
  'auth/loginWithGoogle',
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.loginWithGoogle();
      return { user: response.data.data.user };
    } catch (err) {
      const message = err.response?.data?.message || "Google sign-in failed. Please try again.";
      return rejectWithValue(message);
    }
  }
);

export const updateProfileAsync = createAsyncThunk(
  'auth/updateProfileAsync',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authService.updateProfile(profileData);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || "Profile update failed.";
      return rejectWithValue(message);
    }
  }
);

export const uploadAvatarAsync = createAsyncThunk(
  'auth/uploadAvatarAsync',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await authService.uploadAvatar(formData);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || "Avatar upload failed.";
      return rejectWithValue(message);
    }
  }
);

const initialState = {
  session: null,
  status: 'idle',
  error: null,
  isInitialized: false, // Tracks if initial auth check is done
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.session = null;
    },
    updateProfile: (state, action) => {
      if (state.session) {
        state.session.user = { ...state.session.user, ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => {
      state.status = 'pending';
      state.error = null;
    };
    const handleFulfilled = (state, action) => {
      state.status = 'idle';
      state.session = action.payload;
    };
    const handleRejected = (state, action) => {
      state.status = 'error';
      state.error = action.payload;
    };

    builder
      .addCase(initAuth.pending, handlePending)
      .addCase(initAuth.fulfilled, (state, action) => {
        state.status = 'idle';
        state.session = action.payload;
        state.isInitialized = true;
      })
      .addCase(initAuth.rejected, (state, action) => {
        state.status = 'idle';
        state.session = null;
        state.isInitialized = true;
      })
      .addCase(login.pending, handlePending)
      .addCase(login.fulfilled, handleFulfilled)
      .addCase(login.rejected, handleRejected)
      .addCase(signup.pending, handlePending)
      .addCase(signup.fulfilled, handleFulfilled)
      .addCase(signup.rejected, handleRejected)
      .addCase(logoutAction.fulfilled, (state) => {
        state.session = null;
      })
      .addCase(loginWithGoogle.pending, handlePending)
      .addCase(loginWithGoogle.fulfilled, handleFulfilled)
      .addCase(loginWithGoogle.rejected, handleRejected)
      .addCase(updateProfileAsync.fulfilled, (state, action) => {
        if (state.session) {
          state.session.user = { ...state.session.user, ...action.payload };
        }
      })
      .addCase(uploadAvatarAsync.fulfilled, (state, action) => {
        if (state.session) {
          state.session.user = action.payload;
        }
      });
  },
});

export const { logout, updateProfile, clearError } = authSlice.actions;

export default authSlice.reducer;
