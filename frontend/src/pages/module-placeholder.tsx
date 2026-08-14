import type { LucideIcon } from 'lucide-react'

import { EmptyState } from '@/components/ui/empty-state'
import { PageHeader } from '@/components/ui/page-header'

interface ModulePlaceholderProps {
  title: string
  icon: LucideIcon
  description: string
}

/** Shared placeholder for modules that arrive in upcoming deliveries. */
export function ModulePlaceholder({ title, icon, description }: ModulePlaceholderProps) {
  return (
    <div className="space-y-8">
      <PageHeader title={title} />
      <EmptyState
        icon={icon}
        title={`Módulo ${title} em construção`}
        description={description}
      />
    </div>
  )
}
