import { useState } from 'react'
import {
  color,
  spacing,
  typography,
  borderRadius,
  shadow,
  zIndex,
  transition,
} from '../../../design-system/tokens'
import { toast } from '../../../shared/lib/toast'
import { usePermission } from '../../../shared/hooks/usePermission'
import { useAlert } from '../api/useAlert'
import { useAssignAlert } from '../api/useAssignAlert'
import { useResolveAlert } from '../api/useResolveAlert'
import { useCloseAlert } from '../api/useCloseAlert'
import AlertSeverityBadge from './AlertSeverityBadge'
import AlertStatusBadge from './AlertStatusBadge'
import AlertTypeBadge from './AlertTypeBadge'
import type { AlertSummary } from '../types'
import { ALERT_STATUS_LABELS } from '../constants/alertConfig'

interface AlertDetailDrawerProps {
  alertId: number | null
  onClose: () => void
}

function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

interface AssignModalProps {
  onConfirm: (assignedTo: number) => void
  onCancel: () => void
  isPending: boolean
}

function AssignModal({ onConfirm, onCancel, isPending }: AssignModalProps) {
  const [value, setValue] = useState('')

  const handleSubmit = () => {
    const parsed = parseInt(value, 10)
    if (!isNaN(parsed) && parsed > 0) {
      onConfirm(parsed)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: zIndex.modal,
      }}
    >
      <div
        style={{
          backgroundColor: color.background.surface,
          borderRadius: borderRadius.xl,
          padding: spacing[6],
          width: '360px',
          boxShadow: shadow['2xl'],
        }}
      >
        <h3 style={{ margin: `0 0 ${spacing[4]}`, fontSize: typography.fontSize.md, fontWeight: typography.fontWeight.semibold }}>
          Giao kiểm tra
        </h3>
        <label style={{ display: 'block', marginBottom: spacing[1], fontSize: typography.fontSize.sm, color: color.text.secondary }}>
          ID người xử lý
        </label>
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Nhập user ID"
          style={{
            width: '100%',
            padding: `${spacing[2]} ${spacing[3]}`,
            border: `1px solid ${color.border.default}`,
            borderRadius: borderRadius.md,
            fontSize: typography.fontSize.base,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: spacing[3], justifyContent: 'flex-end', marginTop: spacing[5] }}>
          <button
            onClick={onCancel}
            style={{
              padding: `${spacing[2]} ${spacing[4]}`,
              borderRadius: borderRadius.md,
              border: `1px solid ${color.border.default}`,
              background: color.background.surface,
              color: color.text.secondary,
              cursor: 'pointer',
              fontSize: typography.fontSize.base,
            }}
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending || !value}
            style={{
              padding: `${spacing[2]} ${spacing[4]}`,
              borderRadius: borderRadius.md,
              border: 'none',
              background: color.primary[700],
              color: color.text.inverse,
              cursor: isPending || !value ? 'not-allowed' : 'pointer',
              fontSize: typography.fontSize.base,
              opacity: isPending || !value ? 0.6 : 1,
            }}
          >
            {isPending ? 'Đang xử lý...' : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface ResolveModalProps {
  onConfirm: (rootCause: string) => void
  onCancel: () => void
  isPending: boolean
}

function ResolveModal({ onConfirm, onCancel, isPending }: ResolveModalProps) {
  const [value, setValue] = useState('')

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: zIndex.modal,
      }}
    >
      <div
        style={{
          backgroundColor: color.background.surface,
          borderRadius: borderRadius.xl,
          padding: spacing[6],
          width: '400px',
          boxShadow: shadow['2xl'],
        }}
      >
        <h3 style={{ margin: `0 0 ${spacing[4]}`, fontSize: typography.fontSize.md, fontWeight: typography.fontWeight.semibold }}>
          Đánh dấu đã xử lý
        </h3>
        <label style={{ display: 'block', marginBottom: spacing[1], fontSize: typography.fontSize.sm, color: color.text.secondary }}>
          Nguyên nhân / Kết quả xử lý
        </label>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Mô tả nguyên nhân và cách xử lý..."
          rows={4}
          style={{
            width: '100%',
            padding: `${spacing[2]} ${spacing[3]}`,
            border: `1px solid ${color.border.default}`,
            borderRadius: borderRadius.md,
            fontSize: typography.fontSize.base,
            outline: 'none',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
        <div style={{ display: 'flex', gap: spacing[3], justifyContent: 'flex-end', marginTop: spacing[5] }}>
          <button
            onClick={onCancel}
            style={{
              padding: `${spacing[2]} ${spacing[4]}`,
              borderRadius: borderRadius.md,
              border: `1px solid ${color.border.default}`,
              background: color.background.surface,
              color: color.text.secondary,
              cursor: 'pointer',
              fontSize: typography.fontSize.base,
            }}
          >
            Hủy
          </button>
          <button
            onClick={() => onConfirm(value)}
            disabled={isPending || !value.trim()}
            style={{
              padding: `${spacing[2]} ${spacing[4]}`,
              borderRadius: borderRadius.md,
              border: 'none',
              background: color.primary[700],
              color: color.text.inverse,
              cursor: isPending || !value.trim() ? 'not-allowed' : 'pointer',
              fontSize: typography.fontSize.base,
              opacity: isPending || !value.trim() ? 0.6 : 1,
            }}
          >
            {isPending ? 'Đang xử lý...' : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface TimelineItem {
  status: string
  time?: string
}

function buildTimeline(alert: AlertSummary & { createdAt?: string; updatedAt?: string }): TimelineItem[] {
  const items: TimelineItem[] = []
  items.push({ status: ALERT_STATUS_LABELS['DETECTED'], time: alert.detectedAt })
  if (alert.triggeredAt) items.push({ status: ALERT_STATUS_LABELS['TRIGGERED'], time: alert.triggeredAt })
  if (alert.assignedTo) items.push({ status: ALERT_STATUS_LABELS['ASSIGNED'], time: undefined })
  if (alert.resolvedAt) items.push({ status: ALERT_STATUS_LABELS['RESOLVED'], time: alert.resolvedAt })
  return items
}

export default function AlertDetailDrawer({ alertId, onClose }: AlertDetailDrawerProps) {
  const { data: alert, isLoading } = useAlert(alertId)

  const canWrite = usePermission('ALERT_RESOLVE')

  const assignMutation = useAssignAlert()
  const resolveMutation = useResolveAlert()
  const closeMutation = useCloseAlert()

  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showResolveModal, setShowResolveModal] = useState(false)

  const isOpen = alertId !== null

  const handleAssign = (assignedTo: number) => {
    if (!alert) return
    assignMutation.mutate(
      { alertId: alert.id, request: { assignedTo } },
      {
        onSuccess: () => setShowAssignModal(false),
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : 'Không thể giao kiểm tra. Vui lòng thử lại.')
        },
      },
    )
  }

  const handleResolve = (rootCause: string) => {
    if (!alert) return
    resolveMutation.mutate(
      { alertId: alert.id, request: { rootCause } },
      {
        onSuccess: () => setShowResolveModal(false),
        onError: (err) => {
          toast.error(err instanceof Error ? err.message : 'Không thể đánh dấu xử lý. Vui lòng thử lại.')
        },
      },
    )
  }

  const handleClose = () => {
    if (!alert) return
    closeMutation.mutate(alert.id, {
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : 'Không thể đóng cảnh báo. Vui lòng thử lại.')
      },
    })
  }

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.2)',
            zIndex: zIndex.modal - 1,
          }}
        />
      )}

      {/* Drawer */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '480px',
          backgroundColor: color.background.surface,
          boxShadow: shadow['2xl'],
          zIndex: zIndex.modal,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: `transform ${transition.slow}`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: `${spacing[4]} ${spacing[6]}`,
            borderBottom: `1px solid ${color.border.default}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: spacing[3],
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2
              style={{
                margin: `0 0 ${spacing[2]}`,
                fontSize: typography.fontSize.md,
                fontWeight: typography.fontWeight.semibold,
                color: color.text.primary,
                wordBreak: 'break-word',
              }}
            >
              {isLoading ? 'Đang tải...' : (alert?.title ?? '—')}
            </h2>
            {alert && (
              <div style={{ display: 'flex', gap: spacing[2], flexWrap: 'wrap' }}>
                <AlertSeverityBadge severity={alert.severity} />
                <AlertStatusBadge status={alert.status} />
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Đóng"
            style={{
              flexShrink: 0,
              width: '32px',
              height: '32px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: borderRadius.md,
              fontSize: '18px',
              color: color.text.tertiary,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: spacing[6] }}>
          {isLoading && (
            <div style={{ color: color.text.tertiary, textAlign: 'center', padding: spacing[8] }}>
              Đang tải chi tiết cảnh báo...
            </div>
          )}

          {alert && (
            <>
              {/* Info grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: spacing[4],
                  marginBottom: spacing[6],
                }}
              >
                <InfoField label="Loại cảnh báo">
                  <AlertTypeBadge alertType={alert.alertType} />
                </InfoField>
                <InfoField label="Đơn vị">{alert.organizationName ?? '—'}</InfoField>
                {alert.plotCode && (
                  <InfoField label="Lô chè">{alert.plotCode}</InfoField>
                )}
                <InfoField label="Phát hiện lúc">{formatDateTime(alert.detectedAt)}</InfoField>
                {alert.assigneeName && (
                  <InfoField label="Người xử lý">{alert.assigneeName}</InfoField>
                )}
                {alert.resolvedAt && (
                  <InfoField label="Đã xử lý lúc">{formatDateTime(alert.resolvedAt)}</InfoField>
                )}
              </div>

              {/* Description */}
              {alert.description && (
                <Section title="Mô tả">
                  <p style={{ margin: 0, fontSize: typography.fontSize.base, color: color.text.secondary, lineHeight: typography.lineHeight.relaxed }}>
                    {alert.description}
                  </p>
                </Section>
              )}

              {/* Timeline */}
              <Section title="Lịch sử trạng thái">
                <div style={{ position: 'relative', paddingLeft: spacing[4] }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: '6px',
                      top: '8px',
                      bottom: '8px',
                      width: '2px',
                      backgroundColor: color.border.default,
                    }}
                  />
                  {buildTimeline(alert).map((item, idx) => (
                    <div key={idx} style={{ position: 'relative', paddingBottom: spacing[4], display: 'flex', gap: spacing[3] }}>
                      <div
                        style={{
                          position: 'absolute',
                          left: '-10px',
                          top: '4px',
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: color.primary[500],
                          border: `2px solid ${color.background.surface}`,
                          zIndex: 1,
                        }}
                      />
                      <div>
                        <div style={{ fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: color.text.primary }}>
                          {item.status}
                        </div>
                        {item.time && (
                          <div style={{ fontSize: typography.fontSize.sm, color: color.text.tertiary, marginTop: '2px' }}>
                            {formatDateTime(item.time)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>

              {/* Root cause */}
              {alert.rootCause && (
                <Section title="Nguyên nhân / Kết quả xử lý">
                  <p style={{ margin: 0, fontSize: typography.fontSize.base, color: color.text.secondary, lineHeight: typography.lineHeight.relaxed }}>
                    {alert.rootCause}
                  </p>
                </Section>
              )}
            </>
          )}
        </div>

        {/* Action footer */}
        {alert && canWrite && (
          <div
            style={{
              padding: `${spacing[4]} ${spacing[6]}`,
              borderTop: `1px solid ${color.border.default}`,
              display: 'flex',
              gap: spacing[3],
              flexWrap: 'wrap',
            }}
          >
            {alert.status === 'TRIGGERED' && (
              <ActionButton onClick={() => setShowAssignModal(true)} variant="primary">
                Giao kiểm tra
              </ActionButton>
            )}
            {alert.status === 'PROCESSING' && (
              <ActionButton onClick={() => setShowResolveModal(true)} variant="primary">
                Đánh dấu xử lý xong
              </ActionButton>
            )}
            {alert.status === 'RESOLVED' && (
              <ActionButton onClick={handleClose} variant="secondary" disabled={closeMutation.isPending}>
                {closeMutation.isPending ? 'Đang xử lý...' : 'Đóng cảnh báo'}
              </ActionButton>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAssignModal && (
        <AssignModal
          onConfirm={handleAssign}
          onCancel={() => setShowAssignModal(false)}
          isPending={assignMutation.isPending}
        />
      )}
      {showResolveModal && (
        <ResolveModal
          onConfirm={handleResolve}
          onCancel={() => setShowResolveModal(false)}
          isPending={resolveMutation.isPending}
        />
      )}
    </>
  )
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function InfoField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div
        style={{
          fontSize: typography.fontSize.xs,
          fontWeight: typography.fontWeight.medium,
          color: color.text.tertiary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginBottom: spacing[1],
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: typography.fontSize.base, color: color.text.primary }}>
        {children}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: spacing[6] }}>
      <h4
        style={{
          margin: `0 0 ${spacing[3]}`,
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.semibold,
          color: color.text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {title}
      </h4>
      {children}
    </div>
  )
}

interface ActionButtonProps {
  onClick: () => void
  children: React.ReactNode
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}

function ActionButton({ onClick, children, variant = 'primary', disabled = false }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: `${spacing[2]} ${spacing[4]}`,
        borderRadius: borderRadius.md,
        border: variant === 'secondary' ? `1px solid ${color.border.default}` : 'none',
        background: variant === 'primary' ? color.primary[700] : color.background.surface,
        color: variant === 'primary' ? color.text.inverse : color.text.secondary,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        opacity: disabled ? 0.6 : 1,
        transition: `opacity ${transition.fast}`,
      }}
    >
      {children}
    </button>
  )
}
