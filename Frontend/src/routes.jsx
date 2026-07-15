
import React from 'react';
import { DefaultLayout, BlankLayout, AdminLayout } from '@/layouts';
import RequireAuth from '@/components/common/RequireAuth';
import RequireAdmin from '@/components/common/RequireAdmin';
import PublicGuard from '@/components/common/PublicGuard';

import Dashboard from '@/views/users/dashboard';
import Search from '@/views/users/search';
import UserProfileLite from '@/views/users/profile';
import ComponentsOverview from '@/views/users/components/ComponentsOverview';
import { MyReports, ReportDetailsPage, AddReportPlaceholder } from '@/views/users/report';
import ChangePassword from '@/views/users/password';
import NotificationsPage from '@/views/users/notifications';
import { Login, Signup } from '@/views/users/auth';
import AdminDashboard from '@/views/admin/dashboard';
import IncidentTypes from '@/views/admin/incident-types';
import RolesAdmin from '@/views/admin/roles';
import { AllReportsPage } from '@/views/admin/reports';
import { AllUsersPage, UserDetailsPage } from '@/views/admin/users';
import PlatformsAdmin from '@/views/admin/platforms';
import SupportPage from '@/views/users/support';
import AdminSupportSettings from '@/views/admin/support';
import AdminSupportMessages from '@/views/admin/support/messages';
import AdminNotificationsPage from '@/views/admin/notifications';
import AdminImageProviderSettings from '@/views/admin/settings';

import GuestGuard from '@/components/common/GuestGuard';

export default [
  { path: '/', exact: true, layout: DefaultLayout, guard: PublicGuard, component: Search },
  { path: '/login', layout: BlankLayout, guard: GuestGuard, component: Login },
  { path: '/signup', layout: BlankLayout, guard: GuestGuard, component: Signup },
  { path: '/search', layout: DefaultLayout, guard: PublicGuard, component: Search },
  { path: '/components-overview', layout: DefaultLayout, guard: PublicGuard, component: ComponentsOverview },
  { path: '/dashboard', layout: DefaultLayout, guard: RequireAuth, component: Dashboard },
  { path: '/profile', layout: DefaultLayout, guard: RequireAuth, component: UserProfileLite },
  { path: '/my-reports', layout: DefaultLayout, guard: RequireAuth, component: MyReports },
  { path: '/report-details/:id', layout: DefaultLayout, guard: RequireAuth, component: ReportDetailsPage },
  { path: '/add-report', layout: DefaultLayout, guard: RequireAuth, component: AddReportPlaceholder },
  { path: '/edit-report/:id', layout: DefaultLayout, guard: RequireAuth, component: AddReportPlaceholder },
  { path: '/profile/edit-profile', layout: DefaultLayout, guard: RequireAuth, component: UserProfileLite },
  { path: '/change-password', layout: DefaultLayout, guard: RequireAuth, component: ChangePassword },
  { path: '/notifications', layout: DefaultLayout, guard: RequireAuth, component: NotificationsPage },
  { path: '/support', layout: DefaultLayout, guard: PublicGuard, component: SupportPage },
  // Admin
  { path: '/admin/dashboard', layout: AdminLayout, guard: RequireAdmin, component: AdminDashboard },
  { path: '/admin/report/:id', layout: AdminLayout, guard: RequireAdmin, component: ReportDetailsPage },
  { path: '/admin/profile', layout: AdminLayout, guard: RequireAdmin, component: UserProfileLite },
  { path: '/admin/users', layout: AdminLayout, guard: RequireAdmin, component: AllUsersPage },
  { path: '/admin/users/:status', layout: AdminLayout, guard: RequireAdmin, component: AllUsersPage },
  { path: '/admin/user/:id', layout: AdminLayout, guard: RequireAdmin, component: UserDetailsPage },
  { path: '/admin/reports', layout: AdminLayout, guard: RequireAdmin, component: AllReportsPage },
  { path: '/admin/reports/:status', layout: AdminLayout, guard: RequireAdmin, component: AllReportsPage },
  { path: '/admin/roles', layout: AdminLayout, guard: RequireAdmin, component: RolesAdmin },
  { path: '/admin/incident-types', layout: AdminLayout, guard: RequireAdmin, component: IncidentTypes },
  { path: '/admin/platforms', layout: AdminLayout, guard: RequireAdmin, component: PlatformsAdmin },
  { path: '/admin/support-settings', layout: AdminLayout, guard: RequireAdmin, component: AdminSupportSettings },
  { path: '/admin/support-messages', layout: AdminLayout, guard: RequireAdmin, component: AdminSupportMessages },
  { path: '/admin/settings/image-provider', layout: AdminLayout, guard: RequireAdmin, component: AdminImageProviderSettings },
  { path: '/admin/notifications', layout: AdminLayout, guard: RequireAdmin, component: AdminNotificationsPage },
];
