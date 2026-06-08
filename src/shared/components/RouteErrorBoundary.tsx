import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';
import tokens from '../../design-system/tokens';

/**
 * React Router v6 error element — catches errors thrown in route loaders,
 * actions, or during rendering of a route component.
 *
 * Usage: add `errorElement: <RouteErrorBoundary />` to route objects.
 */
export function RouteErrorBoundary() {
  const error = useRouteError();

  let message: string;
  let status: string | null = null;

  if (isRouteErrorResponse(error)) {
    status = String(error.status);
    message = error.statusText || 'Lỗi không xác định';
  } else if (error instanceof Error) {
    message = error.message;
  } else {
    message = 'Lỗi không xác định';
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        padding: tokens.spacing[8],
        textAlign: 'center',
        fontFamily: tokens.typography.fontFamily.sans,
      }}
    >
      {status && (
        <div
          style={{
            fontSize: tokens.typography.fontSize['4xl'],
            fontWeight: tokens.typography.fontWeight.bold,
            color: tokens.color.status.error,
            marginBottom: tokens.spacing[2],
          }}
        >
          {status}
        </div>
      )}
      <h2
        style={{
          fontSize: tokens.typography.fontSize['2xl'],
          fontWeight: tokens.typography.fontWeight.semibold,
          color: tokens.color.text.primary,
          marginBottom: tokens.spacing[3],
        }}
      >
        Da xay ra loi
      </h2>
      <p
        style={{
          color: tokens.color.text.secondary,
          fontSize: tokens.typography.fontSize.base,
          marginBottom: tokens.spacing[6],
          maxWidth: 480,
        }}
      >
        {message}
      </p>
      <Link
        to="/dashboard"
        style={{
          padding: `${tokens.spacing[2]} ${tokens.spacing[5]}`,
          backgroundColor: tokens.color.primary[600],
          color: '#fff',
          borderRadius: tokens.borderRadius.md,
          textDecoration: 'none',
          fontSize: tokens.typography.fontSize.sm,
          fontWeight: tokens.typography.fontWeight.medium,
        }}
      >
        Ve trang chu
      </Link>
    </div>
  );
}
