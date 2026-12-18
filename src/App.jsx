import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext.jsx'

// Admin Layout & Pages
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Members from './pages/Members.jsx'
import PrayersEvents from './pages/PrayersEvents.jsx'
import Announcements from './pages/Announcements.jsx'
import Donations from './pages/Donations.jsx'
import Expenses from './pages/Expenses.jsx'
import Classes from './pages/Classes.jsx'
import FinancialReports from './pages/FinancialReports.jsx'
import Notifications from './pages/Notifications.jsx'

// User Portal Layout & Pages
import UserLayout from './components/layout/UserLayout.jsx'
import UserHome from './pages/portal/UserHome.jsx'
import UserPrayers from './pages/portal/UserPrayers.jsx'
import UserEvents from './pages/portal/UserEvents.jsx'
import UserAnnouncements from './pages/portal/UserAnnouncements.jsx'
import UserDonations from './pages/portal/UserDonations.jsx'
import UserClasses from './pages/portal/UserClasses.jsx'
import UserNotifications from './pages/portal/UserNotifications.jsx'

// Smart root redirect — defaults to admin panel
function RootRedirect() {
  const { role, loading, session } = useAuth()
  if (loading || (session && role === null)) {
    return (
      <div className="flex h-screen items-center justify-center bg-limestone">
        <div className="flex items-center gap-3 text-teal-deep">
          <span className="star-mark animate-pulse" />
          <span className="text-sm tracking-wide">Loading</span>
        </div>
      </div>
    )
  }
  return <Navigate to="/dashboard" replace />
}

// Wrapper for user portal pages
function PortalRoute({ title, children }) {
  return (
    <ProtectedRoute>
      <UserLayout title={title}>
        {children}
      </UserLayout>
    </ProtectedRoute>
  )
}

// Wrapper for admin pages
function AdminRoute({ title, children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout title={title}>
        {children}
      </DashboardLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#0B2027',
          color: '#FAF9F6',
          border: '1px solid #40798C'
        }
      }} />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Root: Redirect based on role */}
        <Route path="/" element={<RootRedirect />} />

        {/* ============ ADMIN PANEL ============ */}
        <Route path="/dashboard" element={<AdminRoute title="Dashboard"><Dashboard /></AdminRoute>} />
        <Route path="/members" element={<AdminRoute title="Members"><Members /></AdminRoute>} />
        <Route path="/prayers-events" element={<AdminRoute title="Prayers & Events"><PrayersEvents /></AdminRoute>} />
        <Route path="/announcements" element={<AdminRoute title="Announcements"><Announcements /></AdminRoute>} />
        <Route path="/donations" element={<AdminRoute title="Donations"><Donations /></AdminRoute>} />
        <Route path="/expenses" element={<AdminRoute title="Expenses"><Expenses /></AdminRoute>} />
        <Route path="/classes" element={<AdminRoute title="Islamic Classes"><Classes /></AdminRoute>} />
        <Route path="/reports" element={<AdminRoute title="Financial Reports"><FinancialReports /></AdminRoute>} />
        <Route path="/notifications" element={<AdminRoute title="Notifications"><Notifications /></AdminRoute>} />

        {/* ============ USER PORTAL ============ */}
        <Route path="/portal" element={<PortalRoute title="Home"><UserHome /></PortalRoute>} />
        <Route path="/portal/prayers" element={<PortalRoute title="Prayer Times"><UserPrayers /></PortalRoute>} />
        <Route path="/portal/events" element={<PortalRoute title="Events"><UserEvents /></PortalRoute>} />
        <Route path="/portal/announcements" element={<PortalRoute title="Announcements"><UserAnnouncements /></PortalRoute>} />
        <Route path="/portal/my-donations" element={<PortalRoute title="My Donations"><UserDonations /></PortalRoute>} />
        <Route path="/portal/classes" element={<PortalRoute title="Islamic Classes"><UserClasses /></PortalRoute>} />
        <Route path="/portal/notifications" element={<PortalRoute title="Notifications"><UserNotifications /></PortalRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
