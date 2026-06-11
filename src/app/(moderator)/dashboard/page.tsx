import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/booking/status-badge'
import { formatDateTime } from '@/lib/utils'
import { SetupBanner } from '@/components/layout/setup-banner'
import { CalendarDays, CheckCircle, Clock, XCircle, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { DashboardChart } from '@/components/dashboard/chart'
import type { Booking } from '@/types'

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Visão geral dos agendamentos" />
        <SetupBanner />
      </div>
    )
  }

  const supabase = await createClient()

  const [
    { data: allBookings },
    { data: recentBookings },
    { data: rooms },
  ] = await Promise.all([
    supabase.from('agendamentos').select('status, created_at'),
    supabase
      .from('agendamentos')
      .select('*, sala:salas(nome)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('salas').select('id, nome').eq('status', 'ativo'),
  ])

  const stats = {
    total: allBookings?.length ?? 0,
    pendentes: allBookings?.filter(b => b.status === 'pendente').length ?? 0,
    confirmados: allBookings?.filter(b => b.status === 'confirmado').length ?? 0,
    cancelados: allBookings?.filter(b => b.status === 'cancelado' || b.status === 'recusado').length ?? 0,
  }

  // Build last 7 days chart data
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = d.toISOString().split('T')[0]
    const label = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    const count = allBookings?.filter(b => b.created_at?.startsWith(key)).length ?? 0
    return { date: label, agendamentos: count }
  })

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Visão geral dos agendamentos do Hub Síndicos"
      >
        <Link href="/agendamentos">
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            Ver todos
          </Button>
        </Link>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<CalendarDays className="w-5 h-5 text-blue-600" />}
          bg="bg-blue-50"
          label="Total"
          value={stats.total}
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-600" />}
          bg="bg-amber-50"
          label="Pendentes"
          value={stats.pendentes}
          highlight={stats.pendentes > 0}
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
          bg="bg-emerald-50"
          label="Confirmados"
          value={stats.confirmados}
        />
        <StatCard
          icon={<XCircle className="w-5 h-5 text-red-500" />}
          bg="bg-red-50"
          label="Cancelados/Recusados"
          value={stats.cancelados}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2 border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Solicitações — últimos 7 dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DashboardChart data={last7} />
          </CardContent>
        </Card>

        {/* Recent */}
        <Card className="border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">Recentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(recentBookings as Booking[])?.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">Nenhum agendamento</p>
            )}
            {(recentBookings as Booking[])?.map(b => (
              <div key={b.id} className="flex items-start gap-3 py-2 border-b border-slate-100 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{b.titulo_evento}</p>
                  <p className="text-xs text-slate-400 truncate">{b.sala?.nome}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(b.data_inicio)}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
            {(recentBookings as Booking[])?.length > 0 && (
              <Link href="/agendamentos">
                <Button variant="ghost" size="sm" className="w-full text-xs text-slate-500">
                  Ver todos os agendamentos
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Rooms quick view */}
      {rooms && rooms.length > 0 && (
        <Card className="mt-6 border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">Salas Ativas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {rooms.map(r => (
                <Link key={r.id} href={`/salas`}>
                  <span className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 text-xs rounded-lg transition-colors cursor-pointer">
                    {r.nome}
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function StatCard({
  icon,
  bg,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode
  bg: string
  label: string
  value: number
  highlight?: boolean
}) {
  return (
    <Card className={`border-slate-200/60 shadow-sm ${highlight ? 'ring-1 ring-amber-200' : ''}`}>
      <CardContent className="pt-5">
        <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
          {icon}
        </div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </CardContent>
    </Card>
  )
}
