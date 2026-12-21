import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAuth, RequireClinicalStaff, RequireRole } from '@/features/auth'
import { AppLayout } from './layout/app-layout'

// Cada página se descarga cuando se visita (code splitting por ruta).
export const router = createBrowserRouter([
  {
    path: '/login',
    lazy: async () => ({ Component: (await import('@/pages/login-page')).LoginPage }),
  },
  {
    path: '/forgot-password',
    lazy: async () => ({ Component: (await import('@/pages/forgot-password-page')).ForgotPasswordPage }),
  },
  {
    path: '/reset-password',
    lazy: async () => ({ Component: (await import('@/pages/reset-password-page')).ResetPasswordPage }),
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
            path: '/agenda',
            lazy: async () => ({ Component: (await import('@/pages/agenda-page')).AgendaPage }),
          },
          {
            element: <RequireRole roles={['ADMIN', 'PROFESSIONAL']} />,
            children: [
              {
                path: '/agenda/settings',
                lazy: async () => ({ Component: (await import('@/pages/agenda-settings-page')).AgendaSettingsPage }),
              },
            ],
          },
          {
            element: <RequireClinicalStaff />,
            children: [
              {
                path: '/appointments/:id/session',
                lazy: async () => ({ Component: (await import('@/pages/session-page')).SessionPage }),
              },
            ],
          },
          {
            path: '/patients',
            lazy: async () => ({ Component: (await import('@/pages/patients-page')).PatientsPage }),
          },
          {
            path: '/patients/new',
            lazy: async () => ({ Component: (await import('@/pages/patient-new-page')).PatientNewPage }),
          },
          {
            path: '/patients/:id',
            lazy: async () => ({ Component: (await import('@/pages/patient-detail-page')).PatientDetailPage }),
          },
          {
            path: '/patients/:id/edit',
            lazy: async () => ({ Component: (await import('@/pages/patient-edit-page')).PatientEditPage }),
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
