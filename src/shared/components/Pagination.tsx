import tokens from '../../design-system/tokens';

interface PaginationProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, size, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / size);
  if (totalPages <= 1) return null;

  const buttonStyle = (active: boolean, disabled: boolean) => ({
    padding: `${tokens.spacing[2]} ${tokens.spacing[3]}`,
    border: `1px solid ${active ? tokens.color.primary[600] : tokens.color.border.default}`,
    borderRadius: tokens.borderRadius.md,
    background: active ? tokens.color.primary[600] : tokens.color.background.surface,
    color: active ? tokens.color.text.inverse : disabled ? tokens.color.text.disabled : tokens.color.text.primary,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: tokens.typography.fontSize.sm,
    fontWeight: tokens.typography.fontWeight.medium,
    opacity: disabled ? 0.5 : 1,
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: tokens.spacing[4],
        padding: `${tokens.spacing[2]} 0`,
      }}
    >
      <span style={{ fontSize: tokens.typography.fontSize.sm, color: tokens.color.text.tertiary }}>
        Tổng {total} mục — Trang {page + 1}/{totalPages}
      </span>
      <div style={{ display: 'flex', gap: tokens.spacing[1] }}>
        <button
          style={buttonStyle(false, page === 0)}
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          aria-label="Trang trước"
        >
          &laquo;
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          const p = Math.max(0, Math.min(page - 2, totalPages - 5)) + i;
          return (
            <button
              key={p}
              style={buttonStyle(p === page, false)}
              onClick={() => onPageChange(p)}
              aria-label={`Trang ${p + 1}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p + 1}
            </button>
          );
        })}
        <button
          style={buttonStyle(false, page === totalPages - 1)}
          disabled={page === totalPages - 1}
          onClick={() => onPageChange(page + 1)}
          aria-label="Trang sau"
        >
          &raquo;
        </button>
      </div>
    </div>
  );
}
