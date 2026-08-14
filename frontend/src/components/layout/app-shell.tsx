import { NavLink, Outlet } from 'react-router-dom'
import { LogOut, Moon, Sun, Wallet } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useTheme } from '@/contexts/theme'
import { useAuth } from '@/contexts/auth'
import { navGroups } from '@/components/layout/navigation'

function Brand() {
  return (
    <div className="flex items-center gap-3 px-4 py-6">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-card">
        <Wallet className="h-5 w-5" />
      </div>
      <div className="hidden md:block">
        <p className="text-base font-semibold leading-tight tracking-tight">GDS</p>
        <p className="text-xs text-muted">Controle financeiro pessoal</p>
      </div>
    </div>
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()

  return (
    <button
      type="button"
      onClick={toggle}
      title={theme === 'light' ? 'Mudar para tema escuro' : 'Mudar para tema claro'}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  )
}

function SidebarLink({ to, label, icon: Icon }: { to: string; label: string; icon: React.ElementType }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      title={label}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
          'justify-center md:justify-start',
          isActive
            ? 'bg-primary-soft text-foreground'
            : 'text-muted hover:bg-surface-2/60 hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'h-[18px] w-[18px] shrink-0 transition-colors duration-150',
              isActive ? 'text-primary-light' : 'text-muted group-hover:text-foreground',
            )}
          />
          <span className="hidden truncate md:block">{label}</span>
        </>
      )}
    </NavLink>
  )
}

export function AppShell() {
  const { logout } = useAuth()

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 flex w-16 flex-col border-r border-border bg-sidebar md:w-64">
        <Brand />
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 pb-6">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-muted md:block">
                {group.label}
              </p>
              <div className="flex flex-col gap-1">
                {group.items.map((item) => (
                  <SidebarLink key={item.to} {...item} />
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="flex items-center justify-center gap-1 border-t border-border p-4 md:justify-end">
          <button
            type="button"
            onClick={logout}
            title="Sair"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <LogOut className="h-4 w-4" />
          </button>
          <ThemeToggle />
        </div>
      </aside>

      <main className="min-h-screen md:pl-64">
        <div className="w-full p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
