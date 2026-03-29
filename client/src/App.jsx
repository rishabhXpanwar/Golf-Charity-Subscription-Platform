import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import AdminRoute from './components/AdminRoute'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Scores from './pages/Scores'
import Charities from './pages/Charities'
import CharityDetail from './pages/CharityDetail'
import Draws from './pages/Draws'
import Subscription from './pages/Subscription'
import Winners from './pages/Winners'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminDraws from './pages/admin/AdminDraws'
import AdminCharities from './pages/admin/AdminCharities'
import AdminWinners from './pages/admin/AdminWinners'
import AdminReports from './pages/admin/AdminReports'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="charities" element={<Charities />} />
            <Route path="charities/:id" element={<CharityDetail />} />
            <Route path="draws" element={<Draws />} />
            
            <Route path="dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="scores" element={
              <PrivateRoute>
                <Scores />
              </PrivateRoute>
            } />
            <Route path="subscription" element={
              <PrivateRoute>
                <Subscription />
              </PrivateRoute>
            } />
            <Route path="winners" element={
              <PrivateRoute>
                <Winners />
              </PrivateRoute>
            } />
            
            <Route path="admin" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            <Route path="admin/users" element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            } />
            <Route path="admin/draws" element={
              <AdminRoute>
                <AdminDraws />
              </AdminRoute>
            } />
            <Route path="admin/charities" element={
              <AdminRoute>
                <AdminCharities />
              </AdminRoute>
            } />
            <Route path="admin/winners" element={
              <AdminRoute>
                <AdminWinners />
              </AdminRoute>
            } />
            <Route path="admin/reports" element={
              <AdminRoute>
                <AdminReports />
              </AdminRoute>
            } />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
