import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { I18nProvider } from './context/I18nContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import DeviceForm from './pages/DeviceForm';
import Rentals from './pages/Rentals';
import RentalForm from './pages/RentalForm';
import Clients from './pages/Clients';
import Lessors from './pages/Lessors';
import Revenue from './pages/Revenue';
import Profile from './pages/Profile';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, allowedRoles }: { children?: React.ReactNode, allowedRoles?: string[] }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their appropriate dashboard if they access a wrong route
    const basePath = user.role === 'ADMIN' ? '/admin' : '/lessor';
    return <Navigate to={`${basePath}/dashboard`} replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <I18nProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* ADMIN ROUTES */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><Layout /></ProtectedRoute>}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="devices" element={<Devices />} />
                <Route path="devices/new" element={<DeviceForm />} />
                <Route path="devices/:id" element={<DeviceForm />} />
                <Route path="rentals" element={<Rentals />} />
                <Route path="rentals/new" element={<RentalForm />} />
                <Route path="clients" element={<Clients />} />
                <Route path="lessors" element={<Lessors />} />
                <Route path="revenue" element={<Revenue />} />
                <Route path="profile" element={<Profile />} />
                <Route path="notifications" element={<div className="p-6">Notifications (Coming Soon)</div>} />
                <Route path="settings" element={<div className="p-6">Settings (Coming Soon)</div>} />
              </Route>

              {/* LESSOR ROUTES */}
              <Route path="/lessor" element={<ProtectedRoute allowedRoles={['LESSOR']}><Layout /></ProtectedRoute>}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="devices" element={<Devices />} />
                <Route path="devices/new" element={<DeviceForm />} />
                <Route path="devices/:id" element={<DeviceForm />} />
                <Route path="rentals" element={<Rentals />} />
                <Route path="rentals/new" element={<RentalForm />} />
                <Route path="clients" element={<Clients />} />
                <Route path="revenue" element={<Revenue />} />
                <Route path="profile" element={<Profile />} />
                <Route path="notifications" element={<div className="p-6">Notifications (Coming Soon)</div>} />
              </Route>

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </HashRouter>
        </I18nProvider>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;