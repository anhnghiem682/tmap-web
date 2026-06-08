/**
 * S30 Workflow Config
 * Library decision: using custom SVG-based state diagram (no reactflow for MVP).
 * BE endpoint: GET/PUT /api/v1/admin/workflows — wired via useWorkflows/useUpdateWorkflow hooks.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GitBranch, ChevronRight, X, Save } from 'lucide-react';
import { useAuthStore } from '../../../shared/stores/authStore';
import PageHeader from '../../../shared/components/PageHeader';
import StatusBadge from '../../../shared/components/StatusBadge';
import Button from '../../../shared/components/Button';
import { useWorkflows, useUpdateWorkflow } from '../../../features/admin/workflow/api/useWorkflows';
import type { WorkflowConfigResponse } from '../../../features/admin/workflow/types';
import tokens from '../../../design-system/tokens';

// ── Diagram ───────────────────────────────────────────────────────────────────

interface DiagramProps {
  states: string[];
  transitions: Array<{ from: string; to: string; roles?: string[] }>;
}

function WorkflowDiagram({ states, transitions }: DiagramProps) {
  const cols = Math.ceil(Math.sqrt(states.length));
  const pos: Record<string, { x: number; y: number }> = {};
  states.forEach((s, i) => {
    pos[s] = { x: (i % cols) * 160 + 80, y: Math.floor(i / cols) * 100 + 50 };
  });
  const svgWidth = cols * 160 + 40;
  const svgHeight = Math.ceil(states.length / cols) * 100 + 60;

  return (
    <svg
      width={svgWidth}
      height={svgHeight}
      style={{
        border: `1px solid ${tokens.color.border.default}`,
        borderRadius: tokens.borderRadius.md,
        backgroundColor: tokens.color.background.page,
      }}
      role="img"
      aria-label="Sơ đồ workflow"
    >
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill={tokens.color.text.tertiary} />
        </marker>
      </defs>
      {transitions.map((t, idx) => {
        const from = pos[t.from];
        const to = pos[t.to];
        if (!from || !to) return null;
        return (
          <g key={idx}>
            <line
              x1={from.x} y1={from.y}
              x2={to.x} y2={to.y}
              stroke={tokens.color.text.tertiary}
              strokeWidth={1.5}
              markerEnd="url(#arrow)"
            />
            <text
              x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 6}
              textAnchor="middle" fontSize={10} fill={tokens.color.text.tertiary}
            >
              {t.roles?.join(',') ?? ''}
            </text>
          </g>
        );
      })}
      {states.map((s, i) => {
        const p = pos[s];
        if (!p) return null;
        const isFirst = i === 0;
        const isLast = i === states.length - 1;
        const fill = isFirst
          ? tokens.color.primary[100]
          : isLast
          ? tokens.color.alertBg.normal
          : tokens.color.background.surface;
        return (
          <g key={s}>
            <rect
              x={p.x - 50} y={p.y - 18}
              width={100} height={36}
              rx={8} ry={8}
              fill={fill}
              stroke={tokens.color.border.default}
              strokeWidth={1.5}
            />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={12}
              fill={tokens.color.text.primary} fontWeight="500">
              {s}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Edit Modal ────────────────────────────────────────────────────────────────

interface EditModalProps {
  config: WorkflowConfigResponse;
  onClose: () => void;
}

function EditModal({ config, onClose }: EditModalProps) {
  const { t } = useTranslation();
  const updateMutation = useUpdateWorkflow();

  const [displayName, setDisplayName] = useState(config.displayName);
  const [description, setDescription] = useState(config.description ?? '');
  const [configJsonText, setConfigJsonText] = useState(
    JSON.stringify(config.configJson, null, 2),
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  function validateJson(text: string): boolean {
    try {
      JSON.parse(text);
      setJsonError(null);
      return true;
    } catch {
      setJsonError(t('admin.workflow.edit.invalidJson'));
      return false;
    }
  }

  function handleJsonChange(val: string) {
    setConfigJsonText(val);
    validateJson(val);
  }

  async function handleSave() {
    if (!validateJson(configJsonText)) return;
    await updateMutation.mutateAsync({
      id: config.id,
      payload: {
        displayName,
        description,
        configJson: configJsonText,
      },
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            {t('admin.workflow.edit.title')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.workflow.edit.displayName')}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tea-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.workflow.edit.description')}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tea-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.workflow.edit.configJson')}
            </label>
            <textarea
              value={configJsonText}
              onChange={(e) => handleJsonChange(e.target.value)}
              rows={12}
              spellCheck={false}
              className={`w-full border rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-tea-500 resize-y ${
                jsonError ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
            {jsonError && (
              <p className="text-xs text-red-500 mt-1">{jsonError}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {t('admin.workflow.edit.configHint')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <Button size="sm" variant="ghost" onClick={onClose} disabled={updateMutation.isPending}>
            {t('common.cancel')}
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={handleSave}
            disabled={!!jsonError || updateMutation.isPending}
          >
            <Save size={14} className="mr-1.5" />
            {updateMutation.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function WorkflowConfigPage() {
  const { t } = useTranslation();
  const { hasPermission } = useAuthStore();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editTarget, setEditTarget] = useState<WorkflowConfigResponse | null>(null);

  const { data: configs = [], isLoading } = useWorkflows();

  if (!hasPermission('ADMIN_WORKFLOW') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p style={{ color: tokens.color.alert.critical }}>{t('error.unauthorized')}</p>
      </div>
    );
  }

  const selected = configs.find((c) => c.id === selectedId) ?? configs[0] ?? null;
  const canEdit = hasPermission('ADMIN_WORKFLOW') || hasPermission('ADMIN_ACCESS');

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <PageHeader title={t('admin.workflow.title')} />

      {isLoading ? (
        <div className="flex gap-5">
          <div className="w-[280px] bg-white rounded-xl shadow-card border border-gray-200 animate-pulse h-64" />
          <div className="flex-1 bg-white rounded-xl shadow-card border border-gray-200 animate-pulse h-64" />
        </div>
      ) : (
        <div className="flex gap-5">
          {/* Left — workflow list */}
          <div className="bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden flex-shrink-0 w-[280px]">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-semibold text-gray-700">{t('admin.workflow.listTitle')}</h3>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 240px)' }}>
              {configs.map((cfg) => (
                <button
                  key={cfg.id}
                  onClick={() => setSelectedId(cfg.id)}
                  className={`w-full px-4 py-3 border-b border-gray-100 cursor-pointer text-left flex items-center justify-between gap-2 transition-colors group ${
                    selected?.id === cfg.id ? 'bg-tea-50' : 'bg-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium truncate ${selected?.id === cfg.id ? 'text-tea-700' : 'text-gray-900'}`}>
                      {cfg.displayName}
                    </div>
                    <div className="mt-1">
                      <StatusBadge label={cfg.workflowType} variant="info" />
                    </div>
                  </div>
                  <ChevronRight size={14} className={`flex-shrink-0 text-gray-300 group-hover:text-gray-500 transition-colors ${selected?.id === cfg.id ? 'text-tea-400' : ''}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Right — detail / diagram */}
          <div className="flex-1 bg-white rounded-xl shadow-card border border-gray-200 overflow-hidden">
            {selected ? (
              <div className="h-full flex flex-col">
                {/* Panel header */}
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GitBranch size={18} className="text-tea-600" />
                    <div>
                      <h3 className="text-base font-semibold text-gray-900">{selected.displayName}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {t('admin.workflow.stateCount', {
                          states: selected.configJson.states.length,
                          transitions: selected.configJson.transitions.length,
                        })}
                      </p>
                    </div>
                  </div>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditTarget(selected)}
                    >
                      {t('admin.workflow.actions.edit')}
                    </Button>
                  )}
                </div>

                {/* Diagram */}
                <div className="flex-1 p-6 overflow-auto">
                  <WorkflowDiagram
                    states={selected.configJson.states}
                    transitions={selected.configJson.transitions}
                  />
                </div>

                {/* States legend */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                    {t('admin.workflow.statesLegend')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selected.configJson.states.map((s, i) => (
                      <span
                        key={s}
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${
                          i === 0
                            ? 'bg-tea-100 text-tea-700'
                            : i === selected.configJson.states.length - 1
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-12 text-center">
                <GitBranch size={48} className="text-gray-200 mb-4" />
                <p className="text-base font-medium text-gray-400">{t('admin.workflow.selectHint')}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editTarget && (
        <EditModal
          config={editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}
