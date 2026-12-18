import { CalendarDays, LayoutDashboard, LogOut, UserRound, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Brand } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { ROLE_LABELS, useAuth } from '@/features/auth'
import { cn } from '@/lib/utils'

function NavItem({ to, end, children }: { to: string; end?: boolean; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors [&_svg]:size-4',
          isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
        )
      }
    >
      {children}
    </NavLink>
  )
}

export function AppLayout() {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Brand />
            <span className="hidden h-6 w-px bg-border sm:block" aria-hidden />
            <span className="max-w-48 truncate text-base font-semibold sm:max-w-72" title={user.organization.name}>
              {user.organization.name}
            </span>
          </div>
          <nav aria-label="Principal" className="flex flex-1 items-center gap-1">
            <NavItem to="/" end>
              <LayoutDashboard aria-hidden /> Inicio
            </NavItem>
            <NavItem to="/agenda">
              <CalendarDays aria-hidden /> Agenda
            </NavItem>
            <NavItem to="/patients">
              <UserRound aria-hidden /> Pacientes
            </NavItem>
            {user.role === 'ADMIN' && (
              <NavItem to="/users">
                <Users aria-hidden /> Equipo
              </NavItem>
            )}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline">
              {user.firstName} <span className="text-muted-foreground">({ROLE_LABELS[user.role]})</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => void logout()}>
              <LogOut aria-hidden /> Salir
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
