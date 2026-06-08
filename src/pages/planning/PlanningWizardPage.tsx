import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Check, Search } from 'lucide-react'
import { useAuthStore } from '../../shared/stores/authStore'
import PageHeader from '../../shared/components/PageHeader'
import Button from '../../shared/components/Button'
import FormField from '../../shared/components/FormField'
import { inputStyle } from '../../shared/components/inputStyle'
import {
  createPlanSchema,
  type CreatePlanFormValues,
  PLAN_TYPE_VALUES,
  PLAN_TYPE_LABELS,
} from '../../features/planning/schemas/createPlan.schema'
import { useCreatePlan } from '../../features/planning/api/usePlanning'
import { PLAN_STEPS } from '../../features/planning/types'
import { usePlots } from '../../features/plot/api/usePlots'

// ─────────────────────────────────────────────
// StepIndicator
// ─────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center mb-8">
      {PLAN_STEPS.map((step, idx) => (
        <div
          key={step.step}
          className="flex items-center"
          style={{ flex: idx < PLAN_STEPS.length - 1 ? 1 : 0 }}
        >
          <div className="flex flex-col items-center gap-1">
            {/* Circle */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium z-10 relative border-2 transition-colors duration-200 ${
                currentStep > step.step
                  ? 'bg-tea-600 border-tea-600 text-white'
                  : currentStep === step.step
                    ? 'bg-white border-tea-600 text-tea-700'
                    : 'bg-white border-gray-300 text-gray-400'
              }`}
            >
              {currentStep > step.step ? (
                <Check size={14} />
              ) : (
                step.step
              )}
            </div>
            {/* Label */}
            <span
              className={`text-xs whitespace-nowrap transition-colors duration-200 ${
                currentStep >= step.step
                  ? 'text-tea-700 font-medium'
                  : 'text-gray-400'
              }`}
            >
              {step.label}
            </span>
          </div>

          {/* Connector line */}
          {idx < PLAN_STEPS.length - 1 && (
            <div
              className={`flex-1 h-0.5 mx-2 mb-5 transition-colors duration-200 ${
                currentStep > step.step ? 'bg-tea-600' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────
// Main wizard page
// ─────────────────────────────────────────────

export default function PlanningWizardPage() {
  const { t } = useTranslation()
  const { hasPermission } = useAuthStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [plotSearch, setPlotSearch] = useState('')
  const createPlan = useCreatePlan()

  // Load danh sách lô chè cho step 2
  const { data: plotsData } = usePlots({ page: 0, size: 100 })
  const allPlots = useMemo(() => plotsData?.content ?? [], [plotsData])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<CreatePlanFormValues>({
    resolver: zodResolver(createPlanSchema),
    defaultValues: {
      planType: '',
      plotIds: [],
      assigneeIds: [],
      orgId: 0,
      notes: '',
    },
  })

  const formValues = watch()
  const selectedPlotIds: number[] = formValues.plotIds ?? []

  // Fields to validate for each step (step numbers are 1-based)
  // planType is validated at submit time (Zod schema), not enforced as step blocker
  const STEP_FIELDS: Record<number, (keyof CreatePlanFormValues)[]> = {
    1: ['name', 'orgId', 'startDate', 'endDate'],
    2: ['plotIds'],
    3: ['assigneeIds'],
  }

  const handleNext = async () => {
    const fieldsToValidate = STEP_FIELDS[currentStep]
    if (fieldsToValidate) {
      const valid = await trigger(fieldsToValidate)
      if (!valid) return
    }
    setCurrentStep((s) => s + 1)
  }

  // Filtered plots by search — must be before early return (Rules of Hooks)
  const filteredPlots = useMemo(() => {
    if (!plotSearch.trim()) return allPlots
    const q = plotSearch.toLowerCase()
    return allPlots.filter(
      (p) => p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
    )
  }, [allPlots, plotSearch])

  const planTypeLabel = PLAN_TYPE_LABELS[formValues.planType as keyof typeof PLAN_TYPE_LABELS] ?? formValues.planType

  if (!hasPermission('PLAN_WRITE') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-status-critical text-sm">{t('error.unauthorized')}</p>
      </div>
    )
  }

  const onFinalSubmit = handleSubmit(async (data) => {
    await createPlan.mutateAsync({
      planType: data.planType,
      name: data.name,
      description: data.description,
      orgId: data.orgId,
      plotIds: data.plotIds,
      assigneeIds: data.assigneeIds,
      startDate: data.startDate,
      endDate: data.endDate,
      plannedDate: data.plannedDate,
      notes: data.notes,
    })
    // navigate is called in onSuccess of mutation
  })

  // Toggle lô chè selection
  const togglePlot = (plotId: number) => {
    const current = selectedPlotIds
    if (current.includes(plotId)) {
      setValue('plotIds', current.filter((id) => id !== plotId), { shouldValidate: true })
    } else {
      setValue('plotIds', [...current, plotId], { shouldValidate: true })
    }
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <PageHeader title={t('planning.wizard.title', { defaultValue: 'Tạo kế hoạch canh tác' })} />
        <StepIndicator currentStep={currentStep} />

        {/* Step content card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-card p-6">

          {/* ── Step 1: Loại kế hoạch & Thông tin chung ── */}
          {currentStep === 1 && (
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4">
                {t('planning.wizard.step1Title', { defaultValue: 'Thông tin chung' })}
              </h3>

              {/* Loại kế hoạch */}
              <FormField
                label={t('planning.fields.planType', { defaultValue: 'Loại kế hoạch' })}
                error={errors.planType?.message}
                required
              >
                <select
                  style={inputStyle}
                  {...register('planType')}
                >
                  <option value="">-- Chọn loại kế hoạch --</option>
                  {PLAN_TYPE_VALUES.map((type) => (
                    <option key={type} value={type}>
                      {PLAN_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Tên kế hoạch */}
              <FormField
                label={t('planning.fields.name', { defaultValue: 'Tên kế hoạch' })}
                error={errors.name?.message}
                required
              >
                <input style={inputStyle} {...register('name')} />
              </FormField>

              {/* Mô tả */}
              <FormField
                label={t('planning.fields.description', { defaultValue: 'Mô tả' })}
                error={errors.description?.message}
              >
                <textarea
                  style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                  {...register('description')}
                />
              </FormField>

              {/* Ngày bắt đầu / kết thúc */}
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  label={t('planning.fields.startDate', { defaultValue: 'Ngày bắt đầu' })}
                  error={errors.startDate?.message}
                  required
                >
                  <input style={inputStyle} type="date" {...register('startDate')} />
                </FormField>
                <FormField
                  label={t('planning.fields.endDate', { defaultValue: 'Ngày kết thúc' })}
                  error={errors.endDate?.message}
                  required
                >
                  <input style={inputStyle} type="date" {...register('endDate')} />
                </FormField>
              </div>

              {/* Đơn vị */}
              <FormField
                label={t('planning.fields.org', { defaultValue: 'Đơn vị' })}
                error={errors.orgId?.message}
                required
              >
                <input
                  style={inputStyle}
                  type="number"
                  {...register('orgId', { valueAsNumber: true })}
                  placeholder="ID đơn vị"
                />
              </FormField>
            </div>
          )}

          {/* ── Step 2: Chọn lô chè ── */}
          {currentStep === 2 && (
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                {t('planning.wizard.step2Title', { defaultValue: 'Chọn lô chè' })}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {t('planning.wizard.step2Hint', { defaultValue: 'Chọn một hoặc nhiều lô chè cho kế hoạch này.' })}
              </p>

              {/* Selected count */}
              {selectedPlotIds.length > 0 && (
                <div className="mb-3 px-3 py-2 bg-tea-50 border border-tea-200 rounded-lg">
                  <span className="text-sm text-tea-700 font-medium">
                    Đã chọn {selectedPlotIds.length} lô chè
                  </span>
                </div>
              )}
              {errors.plotIds?.message && (
                <p className="text-xs text-red-500 mb-3">{errors.plotIds.message}</p>
              )}

              {/* Search input */}
              <div className="relative mb-3">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  style={{ ...inputStyle, paddingLeft: 36 }}
                  placeholder="Tìm theo mã hoặc tên lô..."
                  value={plotSearch}
                  onChange={(e) => setPlotSearch(e.target.value)}
                />
              </div>

              {/* Checkbox list khi có data */}
              {allPlots.length > 0 && (
                <div className="border border-gray-200 rounded-lg overflow-hidden max-h-64 overflow-y-auto mb-4">
                  {filteredPlots.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-500">
                      Không tìm thấy lô chè phù hợp
                    </div>
                  ) : (
                    filteredPlots.map((plot) => {
                      const isChecked = selectedPlotIds.includes(plot.id)
                      return (
                        <label
                          key={plot.id}
                          className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors ${isChecked ? 'bg-tea-50' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePlot(plot.id)}
                            className="w-4 h-4 accent-tea-600 flex-shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-sm font-mono text-gray-500 mr-2">{plot.code}</span>
                            <span className="text-sm text-gray-900">{plot.name}</span>
                            {plot.organizationName && (
                              <p className="text-xs text-gray-400 mt-0.5 truncate">{plot.organizationName}</p>
                            )}
                          </div>
                          {plot.areaHa && (
                            <span className="text-xs text-gray-400 flex-shrink-0">{plot.areaHa} ha</span>
                          )}
                        </label>
                      )
                    })
                  )}
                </div>
              )}

              {/* Input thêm ID thủ công */}
              <FormField
                label={allPlots.length > 0
                  ? t('planning.fields.plotIdsManual', { defaultValue: 'Hoặc nhập ID lô chè' })
                  : t('planning.fields.plotIds', { defaultValue: 'ID lô chè' })
                }
                error={errors.plotIds?.message}
                required={allPlots.length === 0}
              >
                <input
                  style={inputStyle}
                  placeholder="VD: 1,2,3 (nhập ID lô chè cách nhau bởi dấu phẩy)"
                  onChange={(e) => {
                    const ids = e.target.value
                      .split(',')
                      .map((s) => parseInt(s.trim(), 10))
                      .filter(Boolean)
                    if (ids.length > 0 || e.target.value.trim() === '') {
                      // Merge manual IDs with checkbox-selected IDs
                      const checkboxIds = selectedPlotIds.filter(
                        (id) => allPlots.some((p) => p.id === id)
                      )
                      const merged = Array.from(new Set([...checkboxIds, ...ids]))
                      setValue('plotIds', ids.length > 0 ? merged : checkboxIds, { shouldValidate: true })
                    }
                  }}
                />
              </FormField>

              {/* Map select note */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-500">
                {t('planning.wizard.mapSelectNote', { defaultValue: 'Bạn cũng có thể chọn lô trực tiếp từ bản đồ trong phiên bản tiếp theo.' })}
              </div>
            </div>
          )}

          {/* ── Step 3: Thời gian & Người thực hiện ── */}
          {currentStep === 3 && (
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4">
                {t('planning.wizard.step3Title', { defaultValue: 'Phân công & Thời gian' })}
              </h3>

              {/* Ngày thực hiện */}
              <FormField
                label={t('planning.fields.plannedDate', { defaultValue: 'Ngày thực hiện' })}
                error={errors.plannedDate?.message}
              >
                <input style={inputStyle} type="date" {...register('plannedDate')} />
              </FormField>

              {/* Người thực hiện */}
              <FormField
                label={t('planning.fields.assigneeIds', { defaultValue: 'Người thực hiện' })}
                error={errors.assigneeIds?.message}
                required
              >
                <input
                  style={inputStyle}
                  placeholder="VD: 1,2 (nhập ID người thực hiện)"
                  onChange={(e) => {
                    const ids = e.target.value
                      .split(',')
                      .map((s) => parseInt(s.trim(), 10))
                      .filter(Boolean)
                    setValue('assigneeIds', ids, { shouldValidate: true })
                  }}
                />
              </FormField>

              {/* Ghi chú */}
              <FormField
                label={t('planning.fields.notes', { defaultValue: 'Ghi chú' })}
                error={errors.notes?.message}
              >
                <textarea
                  style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                  placeholder="Ghi chú thêm về kế hoạch (tùy chọn)"
                  {...register('notes')}
                />
              </FormField>
            </div>
          )}

          {/* ── Step 4: Xem lại & Xác nhận ── */}
          {currentStep === 4 && (
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-4">
                {t('planning.wizard.step4Title', { defaultValue: 'Xem lại kế hoạch' })}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Kiểm tra lại thông tin trước khi tạo kế hoạch.
              </p>
              <dl className="divide-y divide-gray-100 rounded-lg border border-gray-200 overflow-hidden">
                {[
                  {
                    label: t('planning.fields.planType', { defaultValue: 'Loại kế hoạch' }),
                    value: planTypeLabel || '—',
                  },
                  {
                    label: t('planning.fields.name', { defaultValue: 'Tên kế hoạch' }),
                    value: formValues.name || '—',
                  },
                  {
                    label: t('planning.fields.description', { defaultValue: 'Mô tả' }),
                    value: formValues.description || '—',
                  },
                  {
                    label: t('planning.fields.startDate', { defaultValue: 'Ngày bắt đầu' }),
                    value: formValues.startDate || '—',
                  },
                  {
                    label: t('planning.fields.endDate', { defaultValue: 'Ngày kết thúc' }),
                    value: formValues.endDate || '—',
                  },
                  {
                    label: t('planning.fields.org', { defaultValue: 'Đơn vị' }),
                    value: String(formValues.orgId),
                  },
                  {
                    label: t('planning.fields.plotIds', { defaultValue: 'Lô chè đã chọn' }),
                    value: selectedPlotIds.length > 0
                      ? `${selectedPlotIds.length} lô (${selectedPlotIds.join(', ')})`
                      : '—',
                  },
                  {
                    label: t('planning.fields.assigneeIds', { defaultValue: 'Người thực hiện' }),
                    value: formValues.assigneeIds?.join(', ') || '—',
                  },
                  ...(formValues.plannedDate
                    ? [{
                        label: t('planning.fields.plannedDate', { defaultValue: 'Ngày thực hiện' }),
                        value: formValues.plannedDate,
                      }]
                    : []),
                  ...(formValues.notes
                    ? [{
                        label: t('planning.fields.notes', { defaultValue: 'Ghi chú' }),
                        value: formValues.notes,
                      }]
                    : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex px-4 py-3 bg-white even:bg-gray-50">
                    <dt className="w-44 text-sm font-medium text-gray-600 flex-shrink-0">{label}</dt>
                    <dd className="flex-1 text-sm text-gray-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="secondary"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep((s) => s - 1)}
          >
            {t('common.back', { defaultValue: 'Quay lại' })}
          </Button>
          {currentStep < 4 ? (
            <Button onClick={() => void handleNext()}>
              {t('common.next', { defaultValue: 'Tiếp theo' })}
            </Button>
          ) : (
            <Button loading={createPlan.isPending} onClick={() => void onFinalSubmit()}>
              {t('planning.wizard.submit', { defaultValue: 'Xác nhận tạo kế hoạch' })}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
