import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import UsersList from './pages/users/UsersList';
import AddUser from './pages/users/AddUser';
import UserDetails from './pages/users/UserDetails';
import GuestsList from './pages/guests/GuestsList';
import InvitationGuests from './pages/guests/InvitationGuests';
import GuestDetails from './pages/guests/GuestDetails';
import InvitationsList from './pages/invitations/InvitationsList';
import InvitationForm from './pages/invitations/InvitationForm';
import InvitationDetails from './pages/invitations/InvitationDetails';
import EditInvitation from './pages/invitations/EditInvitation';
import DateChangeRequests from './pages/invitations/DateChangeRequests';
import TemplatesList from './pages/templates/TemplatesList';
import TemplateForm from './pages/templates/TemplateForm';
import TemplateDetails from './pages/templates/TemplateDetails';
import PackagesList from './pages/packages/PackagesList';
import PackageForm from './pages/packages/PackageForm';
import PackageDetails from './pages/packages/PackageDetails';
import SubscriptionsList from './pages/packages/SubscriptionsList';
import OrdersList from './pages/orders/OrdersList';
import OrderDetails from './pages/orders/OrderDetails';
import PaymentsList from './pages/payments/PaymentsList';
import PaymentDetails from './pages/payments/PaymentDetails';
import RefundsList from './pages/refunds/RefundsList';
import SupportTicketsList from './pages/support/SupportTicketsList';
import SupportTicketDetails from './pages/support/SupportTicketDetails';
import AuditLogs from './pages/audit/AuditLogs';
import MusicList from './pages/music/MusicList';
import MusicForm from './pages/music/MusicForm';
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/users" element={
        <ProtectedRoute>
          <UsersList />
        </ProtectedRoute>
      } />
      
      <Route path="/users/add" element={
        <ProtectedRoute>
          <AddUser />
        </ProtectedRoute>
      } />
      
      <Route path="/users/:id" element={
        <ProtectedRoute>
          <UserDetails />
        </ProtectedRoute>
      } />
      <Route path="/invitations" element={<ProtectedRoute><InvitationsList /></ProtectedRoute>} />
      <Route path="/invitations/add" element={<ProtectedRoute><InvitationForm /></ProtectedRoute>} />

<Route path="/invitations/:id" element={<ProtectedRoute><InvitationDetails /></ProtectedRoute>} />
<Route path="/invitations/:id/edit" element={<ProtectedRoute><EditInvitation /></ProtectedRoute>} />
<Route path="/date-change-requests" element={<ProtectedRoute><DateChangeRequests /></ProtectedRoute>} />
      <Route path="/guests" element={<ProtectedRoute><GuestsList /></ProtectedRoute>} />
<Route path="/invitations/:invitationId/guests" element={<ProtectedRoute><InvitationGuests /></ProtectedRoute>} />
<Route path="/guests/:id" element={<ProtectedRoute><GuestDetails /></ProtectedRoute>} />
<Route path="/templates" element={<ProtectedRoute><TemplatesList /></ProtectedRoute>} />
<Route path="/templates/add" element={<ProtectedRoute><TemplateForm /></ProtectedRoute>} />
<Route path="/templates/:id" element={<ProtectedRoute><TemplateDetails /></ProtectedRoute>} />
<Route path="/templates/:id/edit" element={<ProtectedRoute><TemplateForm /></ProtectedRoute>} />
<Route path="/packages" element={<ProtectedRoute><PackagesList /></ProtectedRoute>} />
<Route path="/packages/add" element={<ProtectedRoute><PackageForm /></ProtectedRoute>} />
<Route path="/packages/:id" element={<ProtectedRoute><PackageDetails /></ProtectedRoute>} />
<Route path="/packages/:id/edit" element={<ProtectedRoute><PackageForm /></ProtectedRoute>} />
<Route path="/subscriptions" element={<ProtectedRoute><SubscriptionsList /></ProtectedRoute>} />
<Route path="/orders" element={<ProtectedRoute><OrdersList /></ProtectedRoute>} />
<Route path="/orders/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
      {/* 💳 Payments & Refunds (الجديد) */}
      <Route path="/payments" element={<ProtectedRoute><PaymentsList /></ProtectedRoute>} />
      <Route path="/payments/:id" element={<ProtectedRoute><PaymentDetails /></ProtectedRoute>} />
      <Route path="/refunds" element={<ProtectedRoute><RefundsList /></ProtectedRoute>} />
      <Route path="/support-tickets" element={<ProtectedRoute><SupportTicketsList /></ProtectedRoute>} />
<Route path="/support-tickets/:id" element={<ProtectedRoute><SupportTicketDetails /></ProtectedRoute>} />
<Route path="/audit-logs" element={<ProtectedRoute><AuditLogs /></ProtectedRoute>} />
<Route path="/music" element={<ProtectedRoute><MusicList /></ProtectedRoute>} />
<Route path="/music/add" element={<ProtectedRoute><MusicForm /></ProtectedRoute>} />
<Route path="/music/:id/edit" element={<ProtectedRoute><MusicForm /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
