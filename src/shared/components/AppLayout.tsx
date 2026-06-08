import { useState, useRef, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { MaterialIcon } from './MaterialIcon'
import { useWeatherCurrent } from '../../features/weather/api/useWeather'

// ── Nav item types ─────────────────────────────────────────────────────────────

interface NavItem {
  path: string
  label: string
  icon: string
  permission?: string
}

// ── Nav sections ───────────────────────────────────────────────────────────────

const NAV_ITEMS: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/map', label: 'Bản đồ', icon: 'map' },
  { path: '/plots', label: 'Lô chè', icon: 'layers' },
  { path: '/diary', label: 'Nhật ký canh tác', icon: 'menu_book' },
  { path: '/weather', label: 'Thời tiết', icon: 'partly_cloudy_day' },
  { path: '/alerts', label: 'Cảnh báo', icon: 'warning', permission: 'ALERT_READ' },
  { path: '/reports', label: 'Báo cáo', icon: 'bar_chart' },
  { path: '/admin', label: 'Cấu hình CMS', icon: 'settings', permission: 'ADMIN_ACCESS' },
]

const OPERATION_NAV: NavItem[] = [
  { path: '/planning', label: 'Kế hoạch', icon: 'calendar_today' },
  { path: '/tasks/assign', label: 'Công việc', icon: 'task_alt' },
  { path: '/progress', label: 'Tiến độ', icon: 'trending_up' },
  { path: '/notifications', label: 'Thông báo', icon: 'inbox' },
]

const BOTTOM_NAV: NavItem[] = [
  { path: '/admin/users', label: 'Cài đặt', icon: 'manage_accounts', permission: 'ADMIN_ACCESS' },
]

// ── Helper ─────────────────────────────────────────────────────────────────────

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(-1)[0]?.[0]?.toUpperCase() ?? 'U'
}

// ── NavSection ─────────────────────────────────────────────────────────────────

function NavSection({
  items,
  collapsed,
  hasPermission,
}: {
  items: typeof NAV_ITEMS
  collapsed: boolean
  hasPermission: (p?: string) => boolean
}) {
  const visible = items.filter((i) => hasPermission(i.permission))
  if (!visible.length) return null
  return (
    <div>
      {visible.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-all text-sm cursor-pointer ${
              isActive
                ? 'bg-white/15 text-white border-l-2 border-[#a8e7c5] font-medium'
                : 'text-white/70 hover:text-white hover:bg-white/10 border-l-2 border-transparent'
            }`
          }
        >
          <MaterialIcon name={item.icon} size={20} className="flex-shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </div>
  )
}

// ── Main AppLayout ──────────────────────────────────────────────────────────────

export default function AppLayout() {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const weatherOrgId = user?.orgId ?? 0
  const { data: liveWeather } = useWeatherCurrent(weatherOrgId)
  const [collapsed, setCollapsed] = useState(false)
  const [operationExpanded, setOperationExpanded] = useState(false)
  const [showOnlineToast, setShowOnlineToast] = useState(false)
  const isOnline = useOnlineStatus()
  const prevOnline = useRef(isOnline)

  // Show "reconnected" toast when coming back online
  useEffect(() => {
    if (!prevOnline.current && isOnline) {
      setShowOnlineToast(true)
      const t = setTimeout(() => setShowOnlineToast(false), 3000)
      return () => clearTimeout(t)
    }
    prevOnline.current = isOnline
  }, [isOnline])

  const sidebarWidth = collapsed ? 56 : 220

  const handleLogout = () => {
    clearAuth()
    navigate('/login', { replace: true })
  }

  const hasPermission = (perm?: string): boolean =>
    !perm || !!(user?.permissions?.includes(perm) || user?.roles?.includes('SUPER_ADMIN'))

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* ── Offline / Online Banner ── */}
      {!isOnline && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 z-50 w-full bg-orange-500 text-white text-xs text-center py-1.5 font-medium flex items-center justify-center gap-1.5"
        >
          <MaterialIcon name="wifi_off" size={13} />
          Mất kết nối mạng — Đang thử kết nối lại...
        </div>
      )}
      {showOnlineToast && isOnline && (
        <div
          role="alert"
          className="fixed top-0 left-0 right-0 z-50 w-full bg-green-500 text-white text-xs text-center py-1.5 font-medium flex items-center justify-center gap-1.5"
        >
          <MaterialIcon name="wifi" size={13} />
          Đã kết nối lại
        </div>
      )}

      <div className="flex flex-1">
        {/* ── Sidebar ── */}
        <aside
          className="fixed left-0 top-0 bottom-0 z-30 flex flex-col h-screen bg-[#0f5238] sidebar-transition overflow-hidden"
          style={{ width: sidebarWidth }}
        >
          {/* Logo area */}
          <div
            className={`flex items-center gap-2.5 shrink-0 border-b border-white/10 ${collapsed ? 'justify-center px-3' : 'px-4'}`}
            style={{ height: 56 }}
          >
            <div className="w-8 h-8 min-w-[32px] rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <MaterialIcon name="eco" size={20} className="text-[#a8e7c5]" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold text-white tracking-wide leading-none">Hệ thống IOC</p>
                <p className="text-[11px] text-white/60 leading-none mt-0.5">Trang quản trị</p>
              </div>
            )}
          </div>

          {/* Nav chính */}
          <nav className="flex-1 min-h-0 py-3 overflow-y-auto">
            <NavSection items={NAV_ITEMS} collapsed={collapsed} hasPermission={hasPermission} />

            {/* Vận hành section — collapsible */}
            <div className="mt-1">
              <button
                type="button"
                onClick={() => setOperationExpanded(e => !e)}
                className={`w-full flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-all text-sm text-white/50 hover:text-white/80 hover:bg-white/5 cursor-pointer ${collapsed ? 'justify-center' : ''}`}
                style={{ width: 'calc(100% - 16px)' }}
                title={collapsed ? 'Vận hành' : undefined}
              >
                <span className="flex-shrink-0" style={{ transform: operationExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s', display: 'inline-flex' }}>
                  <MaterialIcon name="expand_circle_right" size={20} />
                </span>
                {!collapsed && (
                  <span className="flex-1 text-left text-xs font-semibold uppercase tracking-widest">
                    Vận hành
                  </span>
                )}
              </button>
              {operationExpanded && (
                <NavSection items={OPERATION_NAV} collapsed={collapsed} hasPermission={hasPermission} />
              )}
            </div>
          </nav>

          {/* Bottom: Cài đặt + Đăng xuất + User */}
          <div className="shrink-0 border-t border-white/10 pt-2 pb-3">
            <NavSection items={BOTTOM_NAV} collapsed={collapsed} hasPermission={hasPermission} />

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className={`flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-all text-sm text-white/70 hover:text-white hover:bg-white/10 cursor-pointer ${collapsed ? 'justify-center' : ''}`}
              style={{ width: 'calc(100% - 16px)' }}
            >
              <MaterialIcon name="logout" size={20} className="flex-shrink-0" />
              {!collapsed && <span>Đăng xuất</span>}
            </button>

            {/* User info */}
            <div className={`flex items-center gap-2 px-3 py-2 mt-1 ${collapsed ? 'justify-center' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-white/20 text-white font-semibold text-sm flex items-center justify-center flex-shrink-0">
                {initials(user?.fullName ?? user?.username ?? 'U')}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate leading-none">
                    {user?.fullName ?? user?.username}
                  </p>
                  <p className="text-[10px] text-white/60 leading-none mt-0.5">Quản trị viên</p>
                </div>
              )}
            </div>

            {/* Collapse toggle */}
            <div className="px-2 pt-1">
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                title={collapsed ? 'Mở rộng' : 'Thu gọn'}
                className="w-full flex items-center justify-center h-8 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <MaterialIcon name={collapsed ? 'chevron_right' : 'chevron_left'} size={18} />
              </button>
            </div>
          </div>
        </aside>

        {/* ── Main area ── */}
        <div
          className="flex flex-col flex-1 min-h-screen sidebar-transition"
          style={{ marginLeft: sidebarWidth }}
        >
          {/* Topbar */}
          <header className="sticky top-0 z-40 h-14 bg-white border-b border-[#bfc9c1] shadow-sm flex items-center justify-between px-6 gap-4">
            {/* Left: TMAP brand + season context */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-base font-black tracking-tight text-[#0f5238]">TMAP</span>
              <div className="h-5 w-px bg-[#bfc9c1]" />
              <span className="text-sm text-[#141d23] truncate hidden md:block">
                Vùng nguyên liệu Vinatea – Vụ Xuân Hè 2026
              </span>
            </div>

            {/* Right: weather chip + notification + user */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Weather chip */}
              <div className="hidden lg:flex items-center gap-2 bg-[#ecf5fe] px-3 py-1.5 rounded-full border border-[#bfc9c1] text-xs font-medium text-[#141d23]">
                <MaterialIcon name="partly_cloudy_day" size={14} className="text-[#00677d]" />
                <span>🌡️ {liveWeather ? `${liveWeather.temperature.toFixed(0)}°C` : '--'}</span>
                <span>💧 {liveWeather ? `${liveWeather.humidity.toFixed(0)}%` : '--'}</span>
              </div>

              {/* Notification bell */}
              <button
                type="button"
                aria-label="Thông báo"
                className="w-9 h-9 flex items-center justify-center rounded-full text-[#404943] hover:bg-[#ecf5fe] transition-colors relative"
              >
                <MaterialIcon name="notifications" size={18} className="text-[#404943]" />
              </button>

              {/* User section */}
              <div className="flex items-center gap-2 pl-3 border-l border-[#bfc9c1]">
                <div className="text-right hidden xl:block">
                  <p className="text-xs font-semibold text-[#141d23] leading-none">
                    {user?.fullName ?? user?.username}
                  </p>
                  <p className="text-[10px] text-[#404943] uppercase tracking-wider leading-none mt-0.5">
                    Quản trị viên
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Đăng xuất"
                  className="w-9 h-9 rounded-full bg-[#2d6a4f] text-[#a8e7c5] font-semibold text-sm flex items-center justify-center hover:opacity-90 transition-opacity border-2 border-[#2d6a4f]/30"
                >
                  {initials(user?.fullName ?? user?.username ?? 'U')}
                </button>
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
