import { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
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

const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin/analytics" element={
            <PrivateRoute>
              <Layout>
                <AdminAnalytics />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/admin/learners/:id" element={
            <PrivateRoute>
              <Layout>
                <AdminLearnerDetail />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/admin/gamification" element={
            <PrivateRoute>
              <Layout>
                <GamificationConfig />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/" element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/bookmarks" element={
            <PrivateRoute>
              <Layout>
                <Bookmarks />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/challenges" element={
            <PrivateRoute>
              <Layout>
                <Challenges />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/leaderboard" element={
            <PrivateRoute>
              <Layout>
                <Leaderboard />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/profile" element={
            <PrivateRoute>
              <Layout>
                <Profile />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/courses/:id" element={
            <PrivateRoute>
              <Layout>
                <CoursePlayer />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/admin/analytics" element={
            <PrivateRoute>
              <Layout>
                <AdminAnalytics />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/analytics" element={
            <PrivateRoute>
              <Layout>
                <Analytics />
              </Layout>
            </PrivateRoute>
          } />
          <Route path="/courses" element={
            <PrivateRoute>
              <Layout>
                <Courses />
              </Layout>
            </PrivateRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
