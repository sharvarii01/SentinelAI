import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { LiveMonitoringPage } from '../pages/LiveMonitoringPage';
import { CameraPage } from '../pages/CameraPage';

import { AlertsPage } from '../pages/AlertsPage';
import { CrowdAnalyticsPage } from '../pages/CrowdAnalyticsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { TimelinePage } from '../pages/TimelinePage';
import { ReportsPage } from '../pages/ReportsPage';
import { ArchitecturePage } from '../pages/ArchitecturePage';
import { dashboardService } from '../services/dashboard.service';
import type { RailwayStatus, RecentAlert } from '../types/dashboard.types';

export const AppRoutes: React.FC = () => {
  const [railwayStatus, setRailwayStatus] = useState<RailwayStatus | undefined>();
  const [alerts, setAlerts] = useState<RecentAlert[]>([]);
  useEffect(() => {
    Promise.all([
      dashboardService.getRailwayStatus().then(setRailwayStatus).catch(() => {}),
      dashboardService.getRecentAlerts().then(setAlerts).catch(() => {}),
    ]);
  }, []);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/how-it-works" element={<ArchitecturePage />} />

      {/* Protected Routes (No real auth yet) */}
      <Route
        element={
          <DashboardLayout
            railwayStatus={railwayStatus}
            alerts={alerts}
          />
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/live-monitoring"
          element={<LiveMonitoringPage />}
        />
        <Route path="/cameras" element={<CameraPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route
          path="/crowd-analytics"
          element={<CrowdAnalyticsPage />}
        />
        <Route
          path="/timeline"
          element={<TimelinePage />}
        />
        <Route
          path="/reports"
          element={<ReportsPage />}
        />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback to Login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};
