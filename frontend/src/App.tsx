import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import {
  BarChart3,
  Calendar,
  CalendarDays,
  Settings,
  Target,
} from 'lucide-react'

import { AppShell } from '@/components/layout/app-shell'
import { useAuth } from '@/contexts/auth'
import { AccountsPage } from '@/pages/accounts'
import { CategoriesPage } from '@/pages/categories'
import { DashboardPage } from '@/pages/dashboard'
import { InstallmentsPage } from '@/pages/installments'
import { LoginPage } from '@/pages/login'
import { ModulePlaceholder } from '@/pages/module-placeholder'
import { RecurrencesPage } from '@/pages/recurrences'
import { TransactionsPage } from '@/pages/transactions'

function RequireAuth() {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <span className="h-4 w-4 rounded-full border-2 border-current" />
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') return <Navigate to="/login" replace />
  return <Outlet />
}

export default function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="contas" element={<AccountsPage />} />
        <Route path="movimentacoes" element={<TransactionsPage />} />
        <Route
          path="categorias"
          element={<CategoriesPage />}
        />
        <Route
          path="parcelamentos"
          element={<InstallmentsPage />}
        />
        <Route
          path="recorrencias"
          element={<RecurrencesPage />}
        />
        <Route
          path="planejamento"
          element={
            <ModulePlaceholder
              title="Planejamento"
              icon={CalendarDays}
              description="Explorar mês a mês: saldo inicial, entradas, saídas, parcelas e saldo previsto."
            />
          }
        />
        <Route
          path="calendario"
          element={
            <ModulePlaceholder
              title="Calendário"
              icon={Calendar}
              description="Visualização mensal com receitas, despesas, parcelas e transferências por dia."
            />
          }
        />
        <Route
          path="metas"
          element={
            <ModulePlaceholder
              title="Metas"
              icon={Target}
              description="Defina objetivos e descubra quanto conseguir economizar até cada data."
            />
          }
        />
        <Route
          path="relatorios"
          element={
            <ModulePlaceholder
              title="Relatórios"
              icon={BarChart3}
              description="Análises por categoria, mês e tendências para entender seus hábitos."
            />
          }
        />
        <Route
          path="configuracoes"
          element={
            <ModulePlaceholder
              title="Configurações"
              icon={Settings}
              description="Preferências do sistema, moeda e dados da sua linha do tempo financeira."
            />
          }
        />
      </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
