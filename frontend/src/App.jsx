import { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Layout from './components/Layout';
import LearnerLogin from './pages/LearnerLogin';
import ManagerLogin from './pages/ManagerLogin';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import CoursePlayer from './pages/CoursePlayer';
import Profile from './pages/Profile';
import Bookmarks from './pages/Bookmarks';
import Challenges from './pages/Challenges';
import Leaderboard from './pages/Leaderboard';
import Courses from './pages/Courses';
import Analytics from './pages/Analytics';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminLearnerDetail from './pages/AdminLearnerDetail';
import GamificationConfig from './pages/GamificationConfig';
import AdminDashboard from './pages/AdminDashboard';

/* ─── Route Guards ─── */

/** Requires authentication. Redirects to /login if not logged in. */
const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

/** Allows only LEARNER role. */
const LearnerRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'LEARNER') return <AccessDenied />;
  return children;
};

/** Allows only MANAGER role. */
const ManagerRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/manager/login" />;
  if (user.role !== 'MANAGER') return <AccessDenied />;
  return children;
};

/** Allows only ADMIN role. */
const AdminRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'ADMIN') return <AccessDenied />;
  return children;
};

/** Allows MANAGER or ADMIN. */
const ManagerOrAdminRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'MANAGER' && user.role !== 'ADMIN') return <AccessDenied />;
  return children;
};

/** Shared access denied page. */
const AccessDenied = () => {
  const { logout } = useContext(AuthContext);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md">
        <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
        <p className="text-gray-500 mb-6">You do not have permission to access this page.</p>
        <div className="flex gap-4 justify-center">
          <a href="/" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">Dashboard</a>
          <button onClick={logout} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── App ─── */

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LearnerLogin />} />
          <Route path="/manager/login" element={<ManagerLogin />} />
          <Route path="/signup" element={<Signup />} />

          {/* Learner-only routes */}
          <Route path="/" element={
            <LearnerRoute>
              <Layout><Dashboard /></Layout>
            </LearnerRoute>
          } />
          <Route path="/bookmarks" element={
            <LearnerRoute>
              <Layout><Bookmarks /></Layout>
            </LearnerRoute>
          } />
          <Route path="/challenges" element={
            <LearnerRoute>
              <Layout><Challenges /></Layout>
            </LearnerRoute>
          } />
          <Route path="/leaderboard" element={
            <LearnerRoute>
              <Layout><Leaderboard /></Layout>
            </LearnerRoute>
          } />
          <Route path="/courses" element={
            <LearnerRoute>
              <Layout><Courses /></Layout>
            </LearnerRoute>
          } />
          <Route path="/courses/:id" element={
            <LearnerRoute>
              <Layout><CoursePlayer /></Layout>
            </LearnerRoute>
          } />

          <Route path="/analytics" element={
            <LearnerRoute>
              <Layout><Analytics /></Layout>
            </LearnerRoute>
          } />

          {/* Shared: any authenticated user */}
          <Route path="/profile" element={
            <PrivateRoute>
              <Layout><Profile /></Layout>
            </PrivateRoute>
          } />

          {/* Manager-only routes */}
          <Route path="/manager/dashboard" element={
            <ManagerRoute>
              <Layout><ManagerDashboard /></Layout>
            </ManagerRoute>
          } />

          {/* Admin-only routes */}
          <Route path="/admin/analytics" element={
            <AdminRoute>
              <Layout><AdminAnalytics /></Layout>
            </AdminRoute>
          } />
          <Route path="/admin/learners/:id" element={
            <AdminRoute>
              <Layout><AdminLearnerDetail /></Layout>
            </AdminRoute>
          } />
          <Route path="/admin/gamification" element={
            <AdminRoute>
              <Layout><GamificationConfig /></Layout>
            </AdminRoute>
          } />
          <Route path="/admin/dashboard" element={
            <AdminRoute>
              <Layout><AdminDashboard /></Layout>
            </AdminRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
