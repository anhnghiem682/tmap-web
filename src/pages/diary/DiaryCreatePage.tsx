import { useState, useRef, useCallback } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import {
  useCreateActivity,
  useUploadActivityPhotos,
  ACTIVITY_TYPE_OPTIONS,
} from '../../features/diary'
import type { ActivityType } from '../../features/diary'
import {
  createActivitySchema,
  type CreateActivityFormValues,
} from '../../features/diary/schemas/createActivity.schema'
import { usePlots } from '../../features/plot/api/usePlots'
import Button from '../../shared/components/Button'

// Wizard steps
const WIZARD_STEPS = [
  { id: 1, label: 'Chọn lô', description: 'Xác định lô chè và đơn vị' },
  { id: 2, label: 'Nhập dữ liệu', description: 'Loại hoạt động và kế hoạch' },
  { id: 3, label: 'Xác nhận', description: 'Kiểm tra và tạo nhật ký' },
]

interface MaterialItem {
  name: string
  unit: string
  quantity: number
}

const UNIT_OPTIONS = ['kg', 'lít', 'gói', 'bình', 'ha']

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {WIZARD_STEPS.map((step, idx) => {
        const isDone = step.id < currentStep
        const isCurrent = step.id === currentStep
        return (
          <div key={step.id} className="flex items-center">
            {/* Step node */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${
                  isDone
                    ? 'bg-[#0f5238] border-[#0f5238] text-white'
                    : isCurrent
                    ? 'bg-white border-[#0f5238] text-[#0f5238]'
                    : 'bg-white border-[#bfc9c1] text-[#707973]'
                }`}
              >
                {isDone ? <MaterialIcon name="check" size={14} /> : step.id}
              </div>
              <span
                className={`text-[11px] font-medium whitespace-nowrap ${
                  isCurrent
                    ? 'text-[#0f5238]'
                    : isDone
                    ? 'text-[#2d6a4f]'
                    : 'text-[#707973]'
                }`}
              >
                {step.label}
              </span>
            </div>
            {/* Connector line */}
            {idx < WIZARD_STEPS.length - 1 && (
              <div
                className={`w-16 sm:w-24 h-0.5 mx-2 mb-5 transition-colors ${
                  isDone ? 'bg-[#0f5238]/40' : 'bg-[#e0e9f2]'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function DiaryCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const prefillPlotId = searchParams.get('plotId')
  const prefillPlotIdNum = prefillPlotId != null && !isNaN(Number(prefillPlotId))
    ? Number(prefillPlotId)
    : undefined

  const createMutation = useCreateActivity()
  const uploadPhotosMutation = useUploadActivityPhotos()
  const [wizardStep, setWizardStep] = useState(1)

  // Multi-material list state
  const [materials, setMaterials] = useState<MaterialItem[]>([])

  // Photo upload state
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([])
  const [uploadWarning, setUploadWarning] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data: plotsData } = usePlots({ page: 0, size: 100 })
  const plots = plotsData?.content ?? []

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<CreateActivityFormValues>({
    resolver: zodResolver(createActivitySchema),
    defaultValues: {
      activityType: 'OTHER',
      ...(prefillPlotIdNum != null ? { plotId: prefillPlotIdNum } : {}),
    },
  })

  const watchedValues = watch()

  // ── Material list handlers ──────────────────────────────────

  const addMaterial = () => {
    setMaterials((prev) => [...prev, { name: '', unit: 'kg', quantity: 0 }])
  }

  const removeMaterial = (index: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== index))
  }

  const updateMaterial = (index: number, field: keyof MaterialItem, value: string | number) => {
    setMaterials((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  // ── Photo handlers ──────────────────────────────────────────

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    const newUrls = files.map((f) => URL.createObjectURL(f))
    setPhotos((prev) => [...prev, ...files])
    setPhotoPreviewUrls((prev) => [...prev, ...newUrls])
    // Reset input so user can re-select same file
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [])

  const removePhoto = (index: number) => {
    setPhotoPreviewUrls((prev) => {
      URL.revokeObjectURL(prev[index]!)
      return prev.filter((_, i) => i !== index)
    })
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  // ── Submit ──────────────────────────────────────────────────

  const onSubmit = handleSubmit(async (data) => {
    setUploadWarning(null)
    createMutation.mutate(
      {
        plotId: data.plotId,
        organizationId: data.organizationId,
        activityType: data.activityType as ActivityType,
        plannedAt: data.plannedAt ?? undefined,
        notes: data.notes ?? undefined,
        assignedTo: data.assignedTo ?? undefined,
      },
      {
        onSuccess: async (activity) => {
          if (photos.length > 0) {
            try {
              await uploadPhotosMutation.mutateAsync({
                activityId: activity.id,
                files: photos,
              })
            } catch {
              setUploadWarning(
                'Hoạt động đã tạo nhưng upload ảnh thất bại. Vui lòng thử lại sau.'
              )
              return
            }
          }
          void navigate('/diary')
        },
      }
    )
  })

  const handleNextStep = async () => {
    let fieldsToValidate: (keyof CreateActivityFormValues)[] = []
    if (wizardStep === 1) {
      fieldsToValidate = ['plotId', 'organizationId']
    } else if (wizardStep === 2) {
      fieldsToValidate = ['activityType']
    }
    const isValid = await trigger(fieldsToValidate)
    if (isValid) {
      setWizardStep((s) => Math.min(3, s + 1))
    }
  }

  const handlePrevStep = () => {
    setWizardStep((s) => Math.max(1, s - 1))
  }

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-md border border-[#bfc9c1] bg-white text-[#141d23] focus:outline-none focus:ring-2 focus:ring-[#0f5238]/20 focus:border-[#0f5238] placeholder:text-[#707973] disabled:bg-gray-50 disabled:cursor-not-allowed'

  const ACTIVITY_LABELS: Record<string, string> = {}
  ACTIVITY_TYPE_OPTIONS.filter((o) => o.value !== '').forEach((o) => {
    ACTIVITY_LABELS[o.value] = o.label
  })

  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* Header */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4 mb-6">
        <nav className="flex items-center gap-1 text-xs text-[#707973] mb-3">
          <Link to="/diary" className="hover:text-[#0f5238]">Nhật ký</Link>
          <MaterialIcon name="chevron_right" size={14} className="text-[#bfc9c1]" />
          <span className="text-[#0f5238] font-medium">Thêm mới nhật ký canh tác</span>
        </nav>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-[#141d23]">Thêm mới nhật ký canh tác</h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void navigate('/diary')}
              className="px-4 py-2 text-sm font-medium border border-[#bfc9c1] text-[#707973] rounded-lg hover:bg-[#f6faff] transition-colors"
            >
              Huỷ bỏ
            </button>
            <button
              type="submit"
              form="diary-create-form"
              className="px-4 py-2 text-sm font-semibold bg-[#0f5238] text-white rounded-lg hover:bg-[#2d6a4f] transition-colors flex items-center gap-1.5"
            >
              <MaterialIcon name="save" size={16} />
              Lưu nhật ký
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6">
        {/* Step indicator */}
        <StepIndicator currentStep={wizardStep} />

        <div className="grid grid-cols-12 gap-6">
          {/* Form column */}
          <div className="col-span-12 lg:col-span-8">
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm">
              {/* Step heading */}
              <div className="mb-5 pb-4 border-b border-[#e0e9f2]">
                <h2 className="text-base font-semibold text-[#141d23]">
                  Bước {wizardStep}: {WIZARD_STEPS[wizardStep - 1]!.description}
                </h2>
              </div>

              {/* Mutation error */}
              {createMutation.isError && (
                <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {createMutation.error instanceof Error
                    ? createMutation.error.message
                    : 'Không thể tạo nhật ký'}
                </div>
              )}

              {/* Upload warning (non-blocking) */}
              {uploadWarning && (
                <div className="mb-4 px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  {uploadWarning}
                </div>
              )}

              <form id="diary-create-form" onSubmit={onSubmit} noValidate>
                {/* Step 1: Chọn lô */}
                {wizardStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="plotId" className="block text-sm font-medium text-[#404943] mb-1">
                        Lô chè <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="plotId"
                        {...register('plotId', { required: true, valueAsNumber: true })}
                        className={`${inputClass} cursor-pointer`}
                      >
                        <option value="">-- Chọn lô chè --</option>
                        {plots.map(plot => (
                          <option key={plot.id} value={plot.id}>
                            {plot.code} - {plot.name}
                          </option>
                        ))}
                      </select>
                      {errors.plotId && (
                        <p className="mt-1 text-xs text-red-600">{errors.plotId.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="organizationId" className="block text-sm font-medium text-[#404943] mb-1">
                        ID đơn vị <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="organizationId"
                        type="number"
                        {...register('organizationId', { valueAsNumber: true })}
                        className={inputClass}
                        placeholder="Nhập ID đơn vị"
                      />
                      {errors.organizationId && (
                        <p className="mt-1 text-xs text-red-600">{errors.organizationId.message}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Nhập dữ liệu */}
                {wizardStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="activityType" className="block text-sm font-medium text-[#404943] mb-1">
                        Loại hoạt động <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="activityType"
                        {...register('activityType')}
                        className={`${inputClass} cursor-pointer`}
                      >
                        {ACTIVITY_TYPE_OPTIONS.filter((opt) => opt.value !== '').map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {errors.activityType && (
                        <p className="mt-1 text-xs text-red-600">{errors.activityType.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="plannedAt" className="block text-sm font-medium text-[#404943] mb-1">
                        Ngày kế hoạch
                      </label>
                      <input
                        id="plannedAt"
                        type="datetime-local"
                        {...register('plannedAt')}
                        className={inputClass}
                      />
                      {errors.plannedAt && (
                        <p className="mt-1 text-xs text-red-600">{errors.plannedAt.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-[#404943] mb-1">
                        Ghi chú
                      </label>
                      <textarea
                        id="notes"
                        {...register('notes')}
                        rows={4}
                        className={`${inputClass} resize-vertical font-sans`}
                        placeholder="Nhập ghi chú (không bắt buộc)"
                      />
                      {errors.notes && (
                        <p className="mt-1 text-xs text-red-600">{errors.notes.message}</p>
                      )}
                    </div>

                    {/* ── Vật tư sử dụng (dynamic list) ── */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-[#404943]">
                          Vật tư sử dụng
                        </label>
                        <button
                          type="button"
                          onClick={addMaterial}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0f5238] border border-[#0f5238]/50 rounded-md hover:bg-[#0f5238]/5 transition-colors"
                        >
                          <MaterialIcon name="add" size={13} />
                          Thêm vật tư
                        </button>
                      </div>

                      {materials.length === 0 ? (
                        <p className="text-xs text-[#707973] italic">
                          Chưa có vật tư nào. Nhấn "Thêm vật tư" để thêm.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {materials.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 p-2.5 bg-[#f6faff] border border-[#e0e9f2] rounded-lg"
                            >
                              {/* Tên vật tư */}
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => updateMaterial(index, 'name', e.target.value)}
                                placeholder="Tên vật tư (Phân NPK, Thuốc BVTV...)"
                                className="flex-1 min-w-0 px-2.5 py-1.5 text-sm border border-[#bfc9c1] rounded-md bg-white text-[#141d23] focus:outline-none focus:ring-2 focus:ring-[#0f5238]/20 focus:border-[#0f5238] placeholder:text-[#707973]"
                              />
                              {/* Số lượng */}
                              <input
                                type="number"
                                value={item.quantity === 0 ? '' : item.quantity}
                                onChange={(e) =>
                                  updateMaterial(index, 'quantity', Number(e.target.value))
                                }
                                placeholder="0"
                                min={0}
                                step={0.1}
                                className="w-20 px-2.5 py-1.5 text-sm border border-[#bfc9c1] rounded-md bg-white text-[#141d23] focus:outline-none focus:ring-2 focus:ring-[#0f5238]/20 focus:border-[#0f5238]"
                              />
                              {/* Đơn vị */}
                              <select
                                value={item.unit}
                                onChange={(e) => updateMaterial(index, 'unit', e.target.value)}
                                className="w-18 px-2 py-1.5 text-sm border border-[#bfc9c1] rounded-md bg-white text-[#141d23] focus:outline-none focus:ring-2 focus:ring-[#0f5238]/20 focus:border-[#0f5238] cursor-pointer"
                              >
                                {UNIT_OPTIONS.map((u) => (
                                  <option key={u} value={u}>{u}</option>
                                ))}
                              </select>
                              {/* Nút xóa */}
                              <button
                                type="button"
                                onClick={() => removeMaterial(index)}
                                className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-[#707973] hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                aria-label="Xóa vật tư"
                              >
                                <MaterialIcon name="close" size={16} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Xác nhận */}
                {wizardStep === 3 && (
                  <div className="space-y-4">
                    <div className="bg-[#f6faff] rounded-lg p-4 space-y-3">
                      <h3 className="text-xs font-semibold text-[#707973] uppercase tracking-wide mb-3">
                        Xác nhận thông tin
                      </h3>
                      {[
                        {
                          label: 'Lô chè',
                          value: (() => {
                            const match = plots.find(p => p.id === Number(watchedValues.plotId))
                            return match ? `${match.code} - ${match.name}` : (watchedValues.plotId ?? '—')
                          })(),
                        },
                        { label: 'ID đơn vị', value: watchedValues.organizationId ?? '—' },
                        {
                          label: 'Loại hoạt động',
                          value: ACTIVITY_LABELS[watchedValues.activityType ?? ''] ?? watchedValues.activityType ?? '—',
                        },
                        {
                          label: 'Ngày kế hoạch',
                          value: watchedValues.plannedAt
                            ? new Date(watchedValues.plannedAt).toLocaleString('vi-VN', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—',
                        },
                        { label: 'Ghi chú', value: watchedValues.notes || '—' },
                        {
                          label: 'Vật tư',
                          value:
                            materials.length > 0
                              ? materials
                                  .map((m) => `${m.name || '(chưa đặt tên)'} — ${m.quantity} ${m.unit}`)
                                  .join(', ')
                              : '—',
                        },
                        {
                          label: 'Hình ảnh',
                          value: photos.length > 0 ? `${photos.length} ảnh đã chọn` : '—',
                        },
                      ].map(({ label, value }) => (
                        <div
                          key={label}
                          className="flex justify-between items-start py-2 border-b border-[#e0e9f2] last:border-b-0 gap-4"
                        >
                          <span className="text-sm text-[#707973] flex-shrink-0 w-36">{label}</span>
                          <span className="text-sm text-[#141d23] font-medium text-right flex-1">
                            {String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-[#707973]">
                      Kiểm tra kỹ thông tin trước khi tạo nhật ký. Sau khi tạo, một số thông tin không thể thay đổi.
                    </p>
                  </div>
                )}

                {/* Navigation buttons */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#e0e9f2]">
                  <div>
                    {wizardStep > 1 && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="md"
                        leftIcon={<MaterialIcon name="chevron_left" size={14} />}
                        onClick={handlePrevStep}
                      >
                        Quay lại
                      </Button>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={() => void navigate('/diary')}
                    >
                      Hủy
                    </Button>
                    {wizardStep < 3 ? (
                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        rightIcon={<MaterialIcon name="chevron_right" size={14} />}
                        onClick={() => void handleNextStep()}
                      >
                        Tiếp theo
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        loading={isSubmitting || createMutation.isPending || uploadPhotosMutation.isPending}
                      >
                        Tạo nhật ký
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right panel */}
          <div className="col-span-12 lg:col-span-4 space-y-4">
            {/* Hình ảnh & Minh chứng */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm">
              <h3 className="text-sm font-bold text-[#141d23] mb-4 flex items-center gap-2">
                <MaterialIcon name="photo_library" size={18} className="text-[#0f5238]" />
                Hình ảnh & Minh chứng
              </h3>

              {/* Functional file input zone */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click() }}
                className="border-2 border-dashed border-[#bfc9c1] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#f6faff] hover:border-[#0f5238]/40 transition-colors"
              >
                <MaterialIcon name="cloud_upload" size={36} className="text-[#bfc9c1] mb-2" />
                <p className="text-sm font-medium text-[#404943]">Kéo hoặc Click để tải lên</p>
                <p className="text-xs text-[#707973] mt-1">PNG, JPG, JPEG tối đa 10MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
                aria-label="Chọn ảnh minh chứng"
              />

              {/* Photo previews */}
              {photoPreviewUrls.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {photoPreviewUrls.map((url, idx) => (
                    <div key={idx} className="relative group rounded-md overflow-hidden aspect-square bg-gray-100">
                      <img
                        src={url}
                        alt={`Ảnh ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={`Xóa ảnh ${idx + 1}`}
                      >
                        <MaterialIcon name="close" size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {photos.length > 0 && (
                <p className="mt-2 text-xs text-[#707973]">
                  {photos.length} ảnh đã chọn
                </p>
              )}
            </div>

            {/* GPS */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm">
              <h3 className="text-sm font-bold text-[#141d23] mb-3 flex items-center gap-2">
                <MaterialIcon name="location_on" size={18} className="text-[#0f5238]" />
                Minh chứng GPS
              </h3>
              <p className="text-xs text-[#707973]">Vị trí tự động được ghi nhận khi chụp ảnh từ thiết bị di động.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
