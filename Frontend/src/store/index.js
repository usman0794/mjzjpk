import { configureStore } from '@reduxjs/toolkit';
import layoutReducer from './slices/layoutSlice';
import authReducer from './slices/authSlice';
import supportReducer from './slices/supportSlice';
import usersReducer from './slices/usersSlice';
import reportsReducer from './slices/reportsSlice';
import dashboardReducer from './slices/dashboardSlice';
import platformsReducer from './slices/platformsSlice';
import incidentTypesReducer from "./slices/incidentTypesSlice";
import rolesReducer from "./slices/rolesSlice";
import notificationsReducer from './slices/notificationsSlice';
import settingsReducer from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    layout: layoutReducer,
    auth: authReducer,
    support: supportReducer,
    users: usersReducer,
    reports: reportsReducer,
    dashboard: dashboardReducer,
    platforms: platformsReducer,
    incidentTypes: incidentTypesReducer,
    roles: rolesReducer,
    notifications: notificationsReducer,
    settings: settingsReducer,
  },
});
