import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import LandingPage from './pages/landing/LandingPage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import AddProperty from './pages/owner/AddProperty';
import ScheduleInspection from './pages/owner/ScheduleInspection';
import ViewProperties from './pages/owner/ViewProperties';
import InspectorDashboard from './pages/inspector/InspectorDashboard';
import JobDetails from './pages/inspector/JobDetails';
import AdminDashboard from './pages/admin/AdminDashboard';
import ReportView from './pages/admin/ReportView';
import UserManagement from './pages/admin/UserManagement';
import AdminViewBookings from './pages/admin/ViewBookings';
import OwnerViewBookings from './pages/owner/ViewBookings';
import ProfilePage from './pages/common/ProfilePage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="profile" element={<ProfilePage />} />

          <Route path="owner" element={<OwnerDashboard />} />
          <Route path="owner/add-property" element={<AddProperty />} />
          <Route path="owner/schedule" element={<ScheduleInspection />} />
          <Route path="owner/properties" element={<ViewProperties />} />
          <Route path="owner/bookings" element={<OwnerViewBookings />} />
          <Route path="inspector" element={<InspectorDashboard />} />
          <Route path="inspector/job/:id" element={<JobDetails />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/bookings" element={<AdminViewBookings />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/report/:id" element={<ReportView />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
