import { Routes, Route, Navigate } from 'react-router-dom'

function AdminPlaceholder({ name }: { name: string }) {
  return <div style={{ padding: '24px' }}><h2>{name}</h2><p style={{ color: '#757575' }}>Sprint 1 implementation pending.</p></div>
}

export default function AdminRoutes() {
  return (
    <Routes>
      <Route index element={<Navigate to="users" replace />} />
      <Route path="users" element={<AdminPlaceholder name="Quản lý người dùng" />} />
      <Route path="orgs" element={<AdminPlaceholder name="Cơ cấu tổ chức" />} />
      <Route path="devices" element={<AdminPlaceholder name="Thiết bị & Trạm đo" />} />
      <Route path="audit" element={<AdminPlaceholder name="Nhật ký hệ thống" />} />
      <Route path="settings" element={<AdminPlaceholder name="Cấu hình hệ thống" />} />
    </Routes>
  )
}
