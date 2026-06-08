import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save, ArrowLeft } from 'lucide-react'
import { toast } from '../../shared/lib/toast'
import { usePlot } from '../../features/plot/api/usePlot'
import { useCreatePlot } from '../../features/plot/api/useCreatePlot'
import { useUpdatePlot } from '../../features/plot/api/useUpdatePlot'
import { useOrgSelectTree } from '../../features/plot/api/useOrgSelectTree'
import { useTeaVarieties } from '../../features/plot/api/useTeaVarieties'
import {
  createPlotSchema,
  type CreatePlotFormValues,
} from '../../features/plot/schemas/createPlot.schema'
import PageHeader from '../../shared/components/PageHeader'
import Card from '../../shared/components/Card'
import Button from '../../shared/components/Button'
import FormField from '../../shared/components/FormField'
import Input from '../../shared/components/Input'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import type { CreatePlotRequest, UpdatePlotRequest, OrgSelectNode } from '../../features/plot/types'

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Parse optional number field — empty string / undefined → undefined */
function parseOptionalNumber(val: number | null | undefined): number | undefined {
  if (val == null) return undefined
  return val
}

// Input class reused across raw inputs (textarea)
const INPUT_CLASS =
  'w-full px-3 py-2 text-sm rounded-md border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 placeholder:text-gray-400 disabled:bg-gray-50 disabled:cursor-not-allowed'

const SELECT_CLASS =
  'w-full px-3 py-2 text-sm rounded-md border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-tea-600/20 focus:border-tea-600 disabled:bg-gray-50 disabled:cursor-not-allowed'

// ── Section heading ───────────────────────────────────────────────────────────

function SectionHeading({ title }: { title: string }) {
  return (
    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 pb-2 border-b border-gray-100">
      {title}
    </h3>
  )
}

// ── NumberInput helper (RHF controlled number) ─────────────────────────────────

interface NumberInputProps {
  id: string
  placeholder?: string
  value: number | null | undefined
  onChange: (val: number | undefined) => void
  onBlur: () => void
  error?: string
  disabled?: boolean
  step?: string
}

function NumberInput({ id, placeholder, value, onChange, onBlur, error, disabled, step = '1' }: NumberInputProps) {
  return (
    <input
      id={id}
      type="number"
      step={step}
      placeholder={placeholder}
      disabled={disabled}
      value={value ?? ''}
      onChange={(e) => {
        const raw = e.target.value
        if (raw === '') {
          onChange(undefined)
        } else {
          const n = parseFloat(raw)
          onChange(isNaN(n) ? undefined : n)
        }
      }}
      onBlur={onBlur}
      className={`${INPUT_CLASS} ${error ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
    />
  )
}

// ── OrgCascadeSelect — Đơn vị → Nông trường → Khu vực ────────────────────────

interface OrgCascadeSelectProps {
  tree: OrgSelectNode[]
  value: number | undefined
  onChange: (id: number | undefined) => void
  error?: string
  disabled?: boolean
  /** Nếu edit mode thì hiện tên org hiện tại nhưng không cho sửa */
  readonlyLabel?: string
}

function OrgCascadeSelect({ tree, value, onChange, error, disabled, readonlyLabel }: OrgCascadeSelectProps) {
  // Resolve initial selections from value
  const findParentChain = (nodes: OrgSelectNode[], targetId: number): OrgSelectNode[] => {
    for (const n of nodes) {
      if (n.id === targetId) return [n]
      const chain = findParentChain(n.children, targetId)
      if (chain.length > 0) return [n, ...chain]
    }
    return []
  }

  const initChain = value ? findParentChain(tree, value) : []
  const initDonViId = initChain[0]?.id ?? null
  const initNongTruongId = initChain[1]?.id ?? null
  const initKhuVucId = initChain[2]?.id ?? null

  const [donViId, setDonViId] = useState<number | null>(initDonViId)
  const [nongTruongId, setNongTruongId] = useState<number | null>(initNongTruongId)
  const [khuVucId, setKhuVucId] = useState<number | null>(initKhuVucId)

  // Re-sync when external value changes (e.g. form reset in edit mode)
  useEffect(() => {
    if (value) {
      const chain = findParentChain(tree, value)
      setDonViId(chain[0]?.id ?? null)
      setNongTruongId(chain[1]?.id ?? null)
      setKhuVucId(chain[2]?.id ?? null)
    } else {
      setDonViId(null)
      setNongTruongId(null)
      setKhuVucId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const nongTruongs = donViId ? (tree.find((n) => n.id === donViId)?.children ?? []) : []
  const khuVucs = nongTruongId ? (nongTruongs.find((n) => n.id === nongTruongId)?.children ?? []) : []

  const handleDonViChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value ? Number(e.target.value) : null
    setDonViId(id)
    setNongTruongId(null)
    setKhuVucId(null)
    // Nếu đơn vị có level 2 nhưng không có cấp con → set orgId = donViId
    onChange(id ?? undefined)
  }

  const handleNongTruongChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value ? Number(e.target.value) : null
    setNongTruongId(id)
    setKhuVucId(null)
    // Nếu nông trường không có khu vực → set orgId = nongTruongId
    onChange(id ?? donViId ?? undefined)
  }

  const handleKhuVucChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value ? Number(e.target.value) : null
    setKhuVucId(id)
    onChange(id ?? undefined)
  }

  if (disabled && readonlyLabel) {
    return (
      <input
        type="text"
        value={readonlyLabel}
        disabled
        className={INPUT_CLASS}
      />
    )
  }

  const hasError = !!error

  return (
    <div className="space-y-2">
      {/* Đơn vị */}
      <select
        value={donViId ?? ''}
        onChange={handleDonViChange}
        className={`${SELECT_CLASS} ${hasError && !donViId ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
        aria-label="Chọn đơn vị"
      >
        <option value="">-- Chọn Đơn vị --</option>
        {tree.map((n) => (
          <option key={n.id} value={n.id}>{n.name}</option>
        ))}
      </select>

      {/* Nông trường */}
      {donViId != null && nongTruongs.length > 0 && (
        <select
          value={nongTruongId ?? ''}
          onChange={handleNongTruongChange}
          className={SELECT_CLASS}
          aria-label="Chọn nông trường"
        >
          <option value="">-- Chọn Nông trường --</option>
          {nongTruongs.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
      )}

      {/* Khu vực */}
      {nongTruongId != null && khuVucs.length > 0 && (
        <select
          value={khuVucId ?? ''}
          onChange={handleKhuVucChange}
          className={SELECT_CLASS}
          aria-label="Chọn khu vực"
        >
          <option value="">-- Chọn Khu vực --</option>
          {khuVucs.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
      )}

      {hasError && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}

// ── Page component ────────────────────────────────────────────────────────────

export default function PlotCreateEditPage() {
  const { plotId } = useParams<{ plotId: string }>()
  const navigate = useNavigate()
  const isEditMode = plotId != null

  const { data: existingPlot, isLoading: isLoadingPlot } = usePlot(
    isEditMode ? plotId : undefined,
  )

  const { data: orgTree = [], isLoading: isLoadingOrg, isError: isErrorOrg } = useOrgSelectTree()
  const { data: teaVarieties = [], isLoading: isLoadingVarieties } = useTeaVarieties()

  const createMutation = useCreatePlot()
  const updateMutation = useUpdatePlot(isEditMode ? Number(plotId) : 0)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreatePlotFormValues>({
    resolver: zodResolver(createPlotSchema),
    defaultValues: {
      code: '',
      name: '',
      organizationId: undefined,
      teaVarietyId: undefined,
      areaHa: undefined,
      yearPlanted: undefined,
      densityPerHa: undefined,
      centroidLat: undefined,
      centroidLng: undefined,
      boundary: '',
      notes: '',
    },
  })

  // Fill form when editing
  useEffect(() => {
    if (isEditMode && existingPlot) {
      reset({
        code: existingPlot.code,
        name: existingPlot.name,
        organizationId: existingPlot.organizationId,
        teaVarietyId: existingPlot.teaVarietyId ?? undefined,
        areaHa: existingPlot.areaHa ?? undefined,
        yearPlanted: existingPlot.yearPlanted ?? undefined,
        densityPerHa: existingPlot.densityPerHa ?? undefined,
        centroidLat: existingPlot.centroidLat ?? undefined,
        centroidLng: existingPlot.centroidLng ?? undefined,
        boundary: existingPlot.boundary ?? '',
        notes: existingPlot.notes ?? '',
      })
    }
  }, [isEditMode, existingPlot, reset])

  const watchedValues = watch()

  const onSubmit = handleSubmit((data) => {
    const payload: CreatePlotRequest = {
      code: data.code,
      name: data.name,
      organizationId: data.organizationId,
      teaVarietyId: parseOptionalNumber(data.teaVarietyId),
      areaHa: parseOptionalNumber(data.areaHa),
      yearPlanted: parseOptionalNumber(data.yearPlanted),
      densityPerHa: parseOptionalNumber(data.densityPerHa),
      centroidLat: parseOptionalNumber(data.centroidLat),
      centroidLng: parseOptionalNumber(data.centroidLng),
      boundary: data.boundary?.trim() || undefined,
      notes: data.notes?.trim() || undefined,
    }

    if (isEditMode) {
      const updatePayload: UpdatePlotRequest = { ...payload }
      updateMutation.mutate(updatePayload, {
        onSuccess: (plot) => {
          toast.success('Đã cập nhật lô chè thành công')
          void navigate(`/plots/${plot.id}`)
        },
      })
    } else {
      createMutation.mutate(payload, {
        onSuccess: (plot) => {
          toast.success('Đã tạo lô chè thành công')
          void navigate(`/plots/${plot.id}`)
        },
      })
    }
  })

  const isMutating = isSubmitting || createMutation.isPending || updateMutation.isPending
  const mutationError = createMutation.error ?? updateMutation.error

  // Loading skeleton while fetching plot data in edit mode
  if (isEditMode && isLoadingPlot) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size={40} />
      </div>
    )
  }

  // Tên org hiện tại để hiển thị khi edit mode (disabled)
  const editOrgLabel = existingPlot?.orgBreadcrumb
    ? existingPlot.orgBreadcrumb.map((b) => b.name).join(' / ')
    : existingPlot?.organizationName ?? ''

  const pageTitle = isEditMode ? 'Sửa thông tin lô chè' : 'Tạo lô chè mới'

  return (
    <div className="p-6 max-w-[800px] mx-auto">
      <PageHeader
        title={pageTitle}
        breadcrumb={[
          { label: 'Lô chè', href: '/plots' },
          ...(isEditMode && existingPlot
            ? [{ label: existingPlot.name, href: `/plots/${plotId}` }]
            : []),
          { label: isEditMode ? 'Sửa' : 'Tạo mới' },
        ]}
      />

      {/* Mutation error banner */}
      {mutationError && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {mutationError instanceof Error
            ? mutationError.message
            : isEditMode
            ? 'Không thể cập nhật lô chè'
            : 'Không thể tạo lô chè'}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate>
        {/* ── Section 1: Thông tin cơ bản ─────────────────────────── */}
        <Card className="mb-4">
          <SectionHeading title="Thông tin cơ bản" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            {/* Mã lô */}
            <FormField
              label="Mã lô"
              required
              error={errors.code?.message}
            >
              <Input
                id="code"
                placeholder="VD: LC-001"
                disabled={isEditMode}
                error={errors.code?.message}
                {...register('code')}
              />
            </FormField>

            {/* Tên lô */}
            <FormField
              label="Tên lô"
              required
              error={errors.name?.message}
            >
              <Input
                id="name"
                placeholder="VD: Lô chè số 1"
                error={errors.name?.message}
                {...register('name')}
              />
            </FormField>

            {/* Đơn vị quản lý — Cascading select hoặc readonly nếu edit */}
            <div className="sm:col-span-2">
              <FormField
                label="Đơn vị quản lý"
                required
                error={errors.organizationId?.message}
                hint={isEditMode ? 'Không thể thay đổi đơn vị sau khi tạo lô' : 'Chọn Đơn vị → Nông trường → Khu vực'}
              >
                {isErrorOrg ? (
                  <p className="text-sm text-red-600">Không thể tải danh sách tổ chức. Vui lòng tải lại trang.</p>
                ) : isLoadingOrg ? (
                  <p className="text-sm text-gray-500">Đang tải cấu trúc tổ chức...</p>
                ) : (
                  <OrgCascadeSelect
                    tree={orgTree}
                    value={watchedValues.organizationId}
                    onChange={(id) => setValue('organizationId', id as number, { shouldValidate: true })}
                    error={errors.organizationId?.message}
                    disabled={isEditMode}
                    readonlyLabel={editOrgLabel}
                  />
                )}
              </FormField>
            </div>

            {/* Giống chè — Select dropdown */}
            <div className="sm:col-span-2">
              <FormField
                label="Giống chè"
                error={errors.teaVarietyId?.message}
                hint="Tùy chọn — chọn giống chè từ danh mục"
              >
                {isLoadingVarieties ? (
                  <div className="text-sm text-gray-500 py-2">Đang tải...</div>
                ) : (
                  <select
                    value={watchedValues.teaVarietyId ?? ''}
                    onChange={(e) => {
                      const val = e.target.value
                      setValue('teaVarietyId', val === '' ? undefined : Number(val), { shouldValidate: true })
                    }}
                    className={`${SELECT_CLASS} ${errors.teaVarietyId ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
                    aria-label="Chọn giống chè"
                  >
                    <option value="">-- Chọn giống chè --</option>
                    {teaVarieties.map((v) => (
                      <option key={v.id} value={v.id}>
                        [{v.code}] {v.name}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>
            </div>
          </div>
        </Card>

        {/* ── Section 2: Thông tin canh tác ───────────────────────── */}
        <Card className="mb-4">
          <SectionHeading title="Thông tin canh tác" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6">
            {/* Diện tích */}
            <FormField
              label="Diện tích (ha)"
              error={errors.areaHa?.message}
            >
              <NumberInput
                id="areaHa"
                placeholder="VD: 2.5"
                step="0.01"
                value={watchedValues.areaHa}
                onChange={(val) => setValue('areaHa', val, { shouldValidate: true })}
                onBlur={() => {}}
                error={errors.areaHa?.message}
              />
            </FormField>

            {/* Năm trồng */}
            <FormField
              label="Năm trồng"
              error={errors.yearPlanted?.message}
            >
              <NumberInput
                id="yearPlanted"
                placeholder="VD: 2010"
                value={watchedValues.yearPlanted}
                onChange={(val) => setValue('yearPlanted', val, { shouldValidate: true })}
                onBlur={() => {}}
                error={errors.yearPlanted?.message}
              />
            </FormField>

            {/* Mật độ */}
            <FormField
              label="Mật độ (cây/ha)"
              error={errors.densityPerHa?.message}
            >
              <NumberInput
                id="densityPerHa"
                placeholder="VD: 10000"
                value={watchedValues.densityPerHa}
                onChange={(val) => setValue('densityPerHa', val, { shouldValidate: true })}
                onBlur={() => {}}
                error={errors.densityPerHa?.message}
              />
            </FormField>
          </div>
        </Card>

        {/* ── Section 3: Vị trí ────────────────────────────────────── */}
        <Card className="mb-4">
          <SectionHeading title="Vị trí" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            {/* Vĩ độ */}
            <FormField
              label="Vĩ độ trung tâm"
              error={errors.centroidLat?.message}
              hint="Tùy chọn — nhập tọa độ tâm lô thủ công"
            >
              <NumberInput
                id="centroidLat"
                placeholder="VD: 21.0285"
                step="0.0000001"
                value={watchedValues.centroidLat}
                onChange={(val) => setValue('centroidLat', val, { shouldValidate: true })}
                onBlur={() => {}}
                error={errors.centroidLat?.message}
              />
            </FormField>

            {/* Kinh độ */}
            <FormField
              label="Kinh độ trung tâm"
              error={errors.centroidLng?.message}
              hint="Tùy chọn — nhập tọa độ tâm lô thủ công"
            >
              <NumberInput
                id="centroidLng"
                placeholder="VD: 105.8542"
                step="0.0000001"
                value={watchedValues.centroidLng}
                onChange={(val) => setValue('centroidLng', val, { shouldValidate: true })}
                onBlur={() => {}}
                error={errors.centroidLng?.message}
              />
            </FormField>
          </div>

          {/* Boundary GeoJSON */}
          <FormField
            label="Ranh giới lô (GeoJSON Polygon)"
            error={errors.boundary?.message}
            hint='Tùy chọn — dán chuỗi GeoJSON Polygon. VD: {"type":"Polygon","coordinates":[[[105.85,21.02],[105.86,21.02],[105.86,21.03],[105.85,21.03],[105.85,21.02]]]}'
          >
            {/* NOTE: MVP — không vẽ polygon trên map, nhập thủ công GeoJSON.
                TODO S07b: Tích hợp map draw khi có yêu cầu GIS. */}
            <textarea
              id="boundary"
              rows={4}
              placeholder='{"type":"Polygon","coordinates":[[[...]]]}'
              className={`${INPUT_CLASS} resize-vertical font-mono text-xs ${errors.boundary ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
              {...register('boundary')}
            />
          </FormField>
        </Card>

        {/* ── Section 4: Ghi chú ───────────────────────────────────── */}
        <Card className="mb-6">
          <SectionHeading title="Ghi chú" />

          <FormField label="Ghi chú" error={errors.notes?.message}>
            <textarea
              id="notes"
              rows={3}
              placeholder="Nhập ghi chú (tùy chọn)"
              className={`${INPUT_CLASS} resize-vertical font-sans ${errors.notes ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : ''}`}
              {...register('notes')}
            />
          </FormField>
        </Card>

        {/* ── Action buttons ────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="secondary"
            size="md"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => {
              if (isEditMode && plotId) {
                void navigate(`/plots/${plotId}`)
              } else {
                void navigate('/plots')
              }
            }}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isMutating}
            leftIcon={!isMutating ? <Save size={14} /> : undefined}
          >
            {isEditMode ? 'Lưu thay đổi' : 'Tạo lô chè'}
          </Button>
        </div>
      </form>
    </div>
  )
}
