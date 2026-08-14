import { Routes, Route } from 'react-router-dom'
import {
  BarChart3,
  Calendar,
  CalendarDays,
  Settings,
  Target,
} from 'lucide-react'

import { AppShell } from '@/components/layout/app-shell'
import { AccountsPage } from '@/pages/accounts'
import { CategoriesPage } from '@/pages/categories'
import { DashboardPage } from '@/pages/dashboard'
import { InstallmentsPage } from '@/pages/installments'
import { ModulePlaceholder } from '@/pages/module-placeholder'
import { RecurrencesPage } from '@/pages/recurrences'
import { TransactionsPage } from '@/pages/transactions'

export default function App() {
  return (
    <Routes>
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
    </Routes>
  )
}
