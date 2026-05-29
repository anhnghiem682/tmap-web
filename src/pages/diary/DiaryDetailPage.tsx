import { useParams } from 'react-router-dom'

export default function DiaryDetailPage() {
  const { activityId } = useParams<{ activityId: string }>()
  return (
    <div style={{ padding: '24px' }}>
      <h2>Chi tiết hoạt động #{activityId}</h2>
      <p style={{ color: '#757575' }}>Route: /diary/:activityId — Sprint 1 implementation pending.</p>
    </div>
  )
}
