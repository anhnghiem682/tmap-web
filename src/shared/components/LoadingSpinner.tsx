import tokens from '../../design-system/tokens'

interface LoadingSpinnerProps {
  fullScreen?: boolean
  size?: number
}

export default function LoadingSpinner({ fullScreen, size = 40 }: LoadingSpinnerProps) {
  const spinner = (
    <div
      role="status"
      aria-label="Đang tải..."
      style={{
        width: size,
        height: size,
        border: `4px solid ${tokens.color.primary[100]}`,
        borderTop: `4px solid ${tokens.color.primary[600]}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }}
    />
  )

  if (fullScreen) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: tokens.color.background.page,
        }}
      >
        {spinner}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <>
      {spinner}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  )
}
