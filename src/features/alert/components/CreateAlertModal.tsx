/**
 * CreateAlertModal — modal form tạo cảnh báo thủ công.
 * Gate bằng canWrite (ALERT_RESOLVE permission, người có quyền xử lý cũng có quyền tạo).
 * POST /alerts qua useCreateAlert hook.
 */

import { useState } from 'react'
import { Plus } from 'lucide-react'
import Modal from '../../../shared/components/Modal'
import FormField from '../../../shared/components/FormField'
import Button from '../../../shared/components/Button'
import { inputStyle } from '../../../shared/components/inputStyle'
import { useCreateAlert } from '../api/useCreateAlert'
import { ALERT_TYPE_LABELS, ALERT_SEVERITY_LABELS } from '../constants/alertConfig'
import type { AlertType, AlertSeverity, CreateAlertRequest } from '../types'

const ALERT_TYPES: AlertType[] = [
  'WEATHER_RAIN',
  'WEATHER_HEAT',
  'WEATHER_HUMIDITY',
  'PEST',
  'FIELD_ANOMALY',
  'DEVICE_OFFLINE',
]

const ALERT_SEVERITIES: AlertSeverity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

interface FormState {
  alertType: AlertType | ''
  severity: AlertSeverity | ''
  title: string
  description: string
  plotId: string
  organizationId: string
}

const EMPTY_FORM: FormState = {
  alertType: '',
  severity: '',
  title: '',
  description: '',
  plotId: '',
  organizationId: '',
}

interface CreateAlertModalProps {
  canWrite: boolean
}

function isFormValid(form: FormState): boolean {
  return (
    form.alertType !== '' &&
    form.severity !== '' &&
    form.title.trim().length > 0 &&
    form.organizationId.trim().length > 0 &&
    !isNaN(parseInt(form.organizationId, 10)) &&
    parseInt(form.organizationId, 10) > 0
  )
}

export default function CreateAlertModal({ canWrite }: CreateAlertModalProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const createMutation = useCreateAlert()

  if (!canWrite) return null

  const handleOpen = () => {
    setForm(EMPTY_FORM)
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setForm(EMPTY_FORM)
  }

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = () => {
    if (!isFormValid(form)) return

    const request: CreateAlertRequest = {
      alertType: form.alertType as AlertType,
      severity: form.severity as AlertSeverity,
      title: form.title.trim(),
      organizationId: parseInt(form.organizationId, 10),
      ...(form.description.trim() ? { description: form.description.trim() } : {}),
      ...(form.plotId.trim() && !isNaN(parseInt(form.plotId, 10))
        ? { plotId: parseInt(form.plotId, 10) }
        : {}),
    }

    createMutation.mutate(request, {
      onSuccess: () => {
        handleClose()
      },
    })
  }

  return (
    <>
      <Button
        size="sm"
        leftIcon={<Plus size={15} />}
        onClick={handleOpen}
      >
        Tạo cảnh báo
      </Button>

      <Modal
        open={open}
        title="Tạo cảnh báo thủ công"
        onClose={handleClose}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={handleClose}>
              Hủy
            </Button>
            <Button
              loading={createMutation.isPending}
              disabled={!isFormValid(form)}
              onClick={handleSubmit}
            >
              Tạo cảnh báo
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Loại cảnh báo" required>
            <select
              style={inputStyle}
              value={form.alertType}
              onChange={(e) => handleChange('alertType', e.target.value)}
            >
              <option value="">-- Chọn loại --</option>
              {ALERT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {ALERT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Mức độ" required>
            <select
              style={inputStyle}
              value={form.severity}
              onChange={(e) => handleChange('severity', e.target.value)}
            >
              <option value="">-- Chọn mức độ --</option>
              {ALERT_SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {ALERT_SEVERITY_LABELS[s]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Tiêu đề" required>
            <input
              type="text"
              style={inputStyle}
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Nhập tiêu đề cảnh báo..."
              maxLength={200}
            />
          </FormField>

          <FormField label="ID đơn vị tổ chức" required>
            <input
              type="number"
              style={inputStyle}
              value={form.organizationId}
              onChange={(e) => handleChange('organizationId', e.target.value)}
              placeholder="Nhập organization ID"
              min={1}
            />
          </FormField>

          <FormField label="Mã lô chè (tùy chọn)">
            <input
              type="number"
              style={inputStyle}
              value={form.plotId}
              onChange={(e) => handleChange('plotId', e.target.value)}
              placeholder="Nhập plot ID (nếu có)"
              min={1}
            />
          </FormField>

          <FormField label="Mô tả (tùy chọn)">
            <textarea
              style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Mô tả thêm về cảnh báo..."
              rows={3}
              maxLength={500}
            />
          </FormField>

          {createMutation.isError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              Có lỗi xảy ra khi tạo cảnh báo. Vui lòng thử lại.
            </p>
          )}
        </div>
      </Modal>
    </>
  )
}
