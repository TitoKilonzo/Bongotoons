import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Landing from './pages/Landing'
import { Login, Signup } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Watch from './pages/Watch'
import Upload from './pages/Upload'
import { Subscription, Guide, Profile } from './pages/Pages'

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/"          element={<Landing />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/signup"    element={<Signup />} />
          <Route path="/guide"     element={<Guide />} />

          {/* Protected */}
          <Route path="/dashboard"    element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/watch/:id"    element={<ProtectedRoute><Watch /></ProtectedRoute>} />
          <Route path="/upload"       element={<ProtectedRoute><Upload /></ProtectedRoute>} />
          <Route path="/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
          <Route path="/profile"      element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#231B33',
            color: '#F5F0FF',
            border: '1px solid #2E2240',
            borderRadius: '12px',
            fontFamily: "'Nunito', sans-serif",
            fontWeight: 700,
            fontSize: '0.88rem'
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: '#231B33' }
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#231B33' }
          }
        }}
      />
    </AuthProvider>
  )
}
