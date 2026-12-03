import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import DebugPage from './pages/debug'
import LoginPage from './pages/login'
import NotFoundPage from './pages/not-found'
import RiwayatPage from './pages/riwayat'
import TimbangPage from './pages/timbang'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/timbang" replace />} />
          <Route path="/timbang" element={<TimbangPage />} />
          <Route path="/riwayat" element={<RiwayatPage />} />
          <Route path="/debug" element={<DebugPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}