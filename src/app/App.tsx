import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './providers'
import { router } from './router'
import LoadingSpinner from '../shared/components/LoadingSpinner'
import ErrorBoundary from '../shared/components/ErrorBoundary'
import ToastProvider from '../shared/components/ToastProvider'
import AuthInitializer from '../shared/components/AuthInitializer'

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthInitializer>
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <RouterProvider router={router} />
          </Suspense>
          <ToastProvider />
        </AuthInitializer>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
