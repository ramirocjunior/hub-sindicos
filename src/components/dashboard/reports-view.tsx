'use client'

import { useState, useMemo } from 'react'
import type { Booking, Room } from '@/types'
import { downloadCSV, formatDateTime } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Download, TrendingUp, PieChart as PieIcon, Building2 } from 'lucide-react'

interface Props {
  bookings: Booking[]
  rooms: Room[]
}

const STATUS_COLORS: Record<string, string> = {
  confirmado: '#10b981',
  pendente: '#f59e0b',
  cancelado: '#94a3b8',
  recusado: '#ef4444',
}

const PERIOD_OPTIONS = [
  { value: 'month', label: 'Este mês' },
  { value: 'quarter', label: 'Últimos 3 meses' },
  { value: 'year', label: 'Este ano' },
  { value: 'all', label: 'Todo período' },
]

export function ReportsView({ bookings, rooms }: Props) {
  const [period, setPeriod] = useState('month')
  const [roomFilter, setRoomFilter] = useState('all')

  const filtered = useMemo(() => {
    const now = new Date()
    return bookings.filter(b => {
      const d = new Date(b.data_inicio)
      let matchPeriod = true
      if (period === 'month') {
        matchPeriod = d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      } else if (period === 'quarter') {
        const q = new Date(now); q.setMonth(now.getMonth() - 3)
        matchPeriod = d >= q
      } else if (period === 'year') {
        matchPeriod = d.getFullYear() === now.getFullYear()
      }
      const matchRoom = roomFilter === 'all' || b.sala_id === roomFilter
      return matchPeriod && matchRoom
    })
  }, [bookings, period, roomFilter])

  // Status distribution for pie
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {}
    filtered.forEach(b => { counts[b.status] = (counts[b.status] ?? 0) + 1 })
    return Object.entries(counts).map(([status, value]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value,
      status,
    }))
  }, [filtered])

  // Bookings by room
  const byRoom = useMemo(() => {
    const map: Record<string, { nome: string; total: number; confirmados: number }> = {}
    filtered.forEach(b => {
      if (!map[b.sala_id]) {
        map[b.sala_id] = { nome: b.sala?.nome ?? 'Sala', total: 0, confirmados: 0 }
      }
      map[b.sala_id].total++
      if (b.status === 'confirmado') map[b.sala_id].confirmados++
    })
    return Object.values(map).sort((a, b) => b.total - a.total)
  }, [filtered])

  // Monthly trend
  const trend = useMemo(() => {
    const map: Record<string, number> = {}
    filtered.forEach(b => {
      const key = new Date(b.data_inicio).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
      map[key] = (map[key] ?? 0) + 1
    })
    return Object.entries(map).slice(-12).map(([date, agendamentos]) => ({ date, agendamentos }))
  }, [filtered])

  // Hours booked (confirmed only)
  const totalHours = useMemo(() => {
    return filtered
      .filter(b => b.status === 'confirmado')
      .reduce((acc, b) => {
        const ms = new Date(b.data_fim).getTime() - new Date(b.data_inicio).getTime()
        return acc + ms / 3600000
      }, 0)
  }, [filtered])

  function handleExport() {
    const data = filtered.map(b => ({
      'Título': b.titulo_evento,
      'Sala': b.sala?.nome ?? '',
      'Solicitante': b.nome_solicitante,
      'Email': b.email_solicitante,
      'Telefone': b.telefone_solicitante,
      'Início': formatDateTime(b.data_inicio),
      'Fim': formatDateTime(b.data_fim),
      'Status': b.status,
      'Observações': b.observacoes_moderador ?? '',
    }))
    downloadCSV(data, `relatorio-${period}`)
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3">
          <Select value={period} onValueChange={v => setPeriod(v ?? 'month')}>
            <SelectTrigger className="w-40 h-9 text-sm border-slate-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map(o => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={roomFilter} onValueChange={v => setRoomFilter(v ?? 'all')}>
            <SelectTrigger className="w-40 h-9 text-sm border-slate-200">
              <SelectValue placeholder="Todas as salas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as salas</SelectItem>
              {rooms.map(r => (
                <SelectItem key={r.id} value={r.id}>{r.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport} className="h-9 border-slate-200">
          <Download className="w-3.5 h-3.5 mr-1.5" />
          Exportar CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Total de solicitações" value={filtered.length} />
        <SummaryCard
          label="Confirmados"
          value={filtered.filter(b => b.status === 'confirmado').length}
          valueClass="text-emerald-600"
        />
        <SummaryCard
          label="Pendentes"
          value={filtered.filter(b => b.status === 'pendente').length}
          valueClass="text-amber-600"
        />
        <SummaryCard
          label="Horas reservadas"
          value={`${totalHours.toFixed(1)}h`}
          valueClass="text-blue-600"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Evolução de agendamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trend.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
                Sem dados no período
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={trend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }}
                    formatter={(v) => [v, 'Agendamentos']}
                  />
                  <Bar dataKey="agendamentos" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-blue-600" />
              Distribuição por status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
                Sem dados no período
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12 }}
                    formatter={(v, n) => [v, n]}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* By Room */}
      {byRoom.length > 0 && (
        <Card className="border-slate-200/60 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              Ocupação por sala
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {byRoom.map(r => {
                const pct = r.total > 0 ? Math.round((r.confirmados / r.total) * 100) : 0
                return (
                  <div key={r.nome}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{r.nome}</span>
                      <span className="text-slate-500">{r.total} solicitações · {r.confirmados} confirmadas</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{pct}% de confirmação</p>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  valueClass = 'text-slate-800',
}: {
  label: string
  value: string | number
  valueClass?: string
}) {
  return (
    <Card className="border-slate-200/60 shadow-sm">
      <CardContent className="pt-4 pb-4">
        <p className={`text-2xl font-bold ${valueClass}`}>{value}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </CardContent>
    </Card>
  )
}
