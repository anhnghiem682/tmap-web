import tokens from '../../design-system/tokens';

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: `${tokens.spacing[2]} ${tokens.spacing[3]}`,
  border: `1px solid ${tokens.color.border.default}`,
  borderRadius: tokens.borderRadius.md,
  fontSize: tokens.typography.fontSize.base,
  color: tokens.color.text.primary,
  backgroundColor: tokens.color.background.surface,
  fontFamily: tokens.typography.fontFamily.sans,
  boxSizing: 'border-box',
  outline: 'none',
};
