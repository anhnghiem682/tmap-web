import { useParams } from 'react-router-dom'

export default function PlotDetailPage() {
  const { plotId } = useParams<{ plotId: string }>()
  return (
    <div style={{ padding: '24px' }}>
      <h2>Hồ sơ lô chè #{plotId}</h2>
      <p style={{ color: '#757575' }}>Route: /plots/:plotId — Sprint 1 implementation pending.</p>
    </div>
  )
}
