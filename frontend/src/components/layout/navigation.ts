import {
  BarChart3,
  Calendar,
  CalendarDays,
  CalendarRange,
  LayoutDashboard,
  Repeat,
  Settings,
  Tags,
  Target,
  Wallet,
  ArrowLeftRight,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Visão geral',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Gerenciar',
    items: [
      { to: '/contas', label: 'Contas', icon: Wallet },
      { to: '/movimentacoes', label: 'Movimentações', icon: ArrowLeftRight },
      { to: '/categorias', label: 'Categorias', icon: Tags },
      { to: '/parcelamentos', label: 'Parcelamentos', icon: CalendarRange },
      { to: '/recorrencias', label: 'Recorrências', icon: Repeat },
    ],
  },
  {
    label: 'Planejar',
    items: [
      { to: '/planejamento', label: 'Planejamento', icon: CalendarDays },
      { to: '/calendario', label: 'Calendário', icon: Calendar },
      { to: '/metas', label: 'Metas', icon: Target },
    ],
  },
  {
    label: 'Analisar',
    items: [{ to: '/relatorios', label: 'Relatórios', icon: BarChart3 }],
  },
  {
    label: 'Sistema',
    items: [{ to: '/configuracoes', label: 'Configurações', icon: Settings }],
  },
]
