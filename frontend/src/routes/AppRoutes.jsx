import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import SeekerLayout from '../layouts/SeekerLayout'
import RecruiterLayout from '../layouts/RecruiterLayout'
import SeekerDashboard from '../pages/seeker/SeekerDashboard'
import JobListings from '../pages/seeker/JobListings'
import JobDetails from '../pages/seeker/JobDetails'
import MyApplications from '../pages/seeker/MyApplications'
import SavedJobs from '../pages/seeker/SavedJobs'
import SeekerProfile from '../pages/seeker/SeekerProfile'
import RecruiterDashboard from '../pages/recruiter/RecruiterDashboard'
import MyJobs from '../pages/recruiter/MyJobs'
import AddJob from '../pages/recruiter/AddJob'
import ViewApplicants from '../pages/recruiter/ViewApplicants'
import RecruiterProfile from '../pages/recruiter/RecruiterProfile'
import AllApplicants from '../pages/recruiter/AllApplicants'

// Guard that renders <Outlet /> so nested routes work correctly
function RequireAuth({ role }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'Recruiter' ? '/recruiter/dashboard' : '/seeker/dashboard'} replace />
  }
  return <Outlet />
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Job Seeker — auth guard first, then layout */}
      <Route element={<RequireAuth role="Job Seeker" />}>
        <Route path="/seeker" element={<SeekerLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<SeekerDashboard />} />
          <Route path="jobs" element={<JobListings />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="saved-jobs" element={<SavedJobs />} />
          <Route path="profile" element={<SeekerProfile />} />
        </Route>
      </Route>

      {/* Recruiter — auth guard first, then layout */}
      <Route element={<RequireAuth role="Recruiter" />}>
        <Route path="/recruiter" element={<RecruiterLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RecruiterDashboard />} />
          <Route path="jobs" element={<MyJobs />} />
          <Route path="jobs/add" element={<AddJob />} />
          <Route path="applicants/:jobId" element={<ViewApplicants />} />
          <Route path="all-applicants" element={<AllApplicants />} />
          <Route path="profile" element={<RecruiterProfile />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
