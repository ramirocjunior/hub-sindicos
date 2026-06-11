import { Badge } from '@/components/ui/badge'
import type { BookingStatus } from '@/types'
import { cn } from '@/lib/utils'

const statusConfig: Record<BookingStatus, { label: string; className: string }> = {
  pendente: { label: 'Pendente', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmado: { label: 'Confirmado', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  cancelado: { label: 'Cancelado', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  recusado: { label: 'Recusado', className: 'bg-red-50 text-red-700 border-red-200' },
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status]
  return (
    <Badge variant="outline" className={cn('text-xs font-medium', config.className)}>
      {config.label}
    </Badge>
  )
}
