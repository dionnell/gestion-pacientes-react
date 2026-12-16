import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAuth, RequireRole } from '@/features/auth'
import { AppLayout } from './layout/app-layout'

// Cada página se descarga cuando se visita (code splitting por ruta).
export const router = createBrowserRouter([
  {
    path: '/login',
    lazy: async () => ({ Component: (await import('@/pages/login-page')).LoginPage }),
  },
  {
    path: '/register',
    lazy: async () => ({ Component: (await import('@/pages/register-page')).RegisterPage }),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            lazy: async () => ({ Component: (await import('@/pages/dashboard-page')).DashboardPage }),
          },
          {
            element: <RequireRole roles={['ADMIN']} />,
            children: [
              {
                path: '/users',
                lazy: async () => ({ Component: (await import('@/pages/users-page')).UsersPage }),
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
