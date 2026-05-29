import { Component, type ErrorInfo, type ReactNode } from 'react'
import tokens from '../../design-system/tokens'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: tokens.spacing[6],
            fontFamily: tokens.typography.fontFamily.sans,
            backgroundColor: tokens.color.background.page,
          }}
        >
          <h2 style={{ color: tokens.color.status.error, marginBottom: tokens.spacing[4] }}>
            Có lỗi xảy ra
          </h2>
          <p style={{ color: tokens.color.text.secondary, marginBottom: tokens.spacing[6] }}>
            {this.state.error?.message ?? 'Lỗi không xác định'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              padding: `${tokens.spacing[2]} ${tokens.spacing[4]}`,
              backgroundColor: tokens.color.primary[600],
              color: '#fff',
              border: 'none',
              borderRadius: tokens.borderRadius.md,
              cursor: 'pointer',
            }}
          >
            Thử lại
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
