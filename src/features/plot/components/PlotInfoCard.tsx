import { Link } from 'react-router-dom'
import { MaterialIcon } from '../../../shared/components/MaterialIcon'
import PlotStatusBadge from './PlotStatusBadge'
import type { Plot } from '../types'

interface InfoRowProps {
  label: string
  value: React.ReactNode
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex justify-between items-start py-3 border-b border-gray-100 gap-4 last:border-b-0">
      <span className="text-sm text-gray-500 flex-shrink-0 min-w-[140px]">{label}</span>
      <span className="text-sm text-gray-900 font-medium text-right flex-1">{value ?? '—'}</span>
    </div>
  )
}

interface PlotInfoCardProps {
  plot: Plot
}

export default function PlotInfoCard({ plot }: PlotInfoCardProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Thông tin lô chè
        </h2>
        <Link
          to={`/map?plotId=${plot.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-weather-700 hover:text-weather-800 transition-colors"
        >
          <MaterialIcon name="map" size={13} />
          Xem trên bản đồ
        </Link>
      </div>

      <div>
        <InfoRow label="Mã lô" value={
          <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-600">
            {plot.code}
          </span>
        } />
        <InfoRow label="Tên lô" value={plot.name} />
        <InfoRow label="Đơn vị quản lý" value={plot.organizationName} />
        <InfoRow label="Trạng thái" value={<PlotStatusBadge status={plot.status} />} />
        {plot.areaHa != null && (
          <InfoRow label="Diện tích" value={`${plot.areaHa.toFixed(2)} ha`} />
        )}
        {plot.teaVarietyName && (
          <InfoRow label="Giống chè" value={plot.teaVarietyName} />
        )}
        {plot.yearPlanted != null && (
          <InfoRow label="Năm trồng" value={`${plot.yearPlanted}`} />
        )}
        {plot.ageYears != null && (
          <InfoRow label="Tuổi cây" value={`${plot.ageYears} năm`} />
        )}
        {plot.densityPerHa != null && (
          <InfoRow
            label="Mật độ (cây/ha)"
            value={`${plot.densityPerHa.toLocaleString('vi-VN')} cây/ha`}
          />
        )}
        {plot.notes && (
          <InfoRow label="Ghi chú" value={plot.notes} />
        )}
        <InfoRow
          label="Ngày tạo"
          value={new Date(plot.createdAt).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        />
        <InfoRow
          label="Cập nhật lúc"
          value={new Date(plot.updatedAt).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        />
      </div>
    </div>
  )
}
