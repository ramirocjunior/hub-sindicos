'use client'

import { useState, useMemo } from 'react'
import type { Booking, BookingStatus } from '@/types'
import { StatusBadge } from './status-badge'
import { formatDateTime, formatPhone, downloadCSV } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Check,
  X,
  Eye,
  Search,
  Download,
  Filter,
  Calendar,
  Phone,
  Mail,
  Users,
  Clock,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useRouter } from 'next/navigation'

interface Props {
  bookings: Booking[]
  rooms: { id: string; nome: string }[]
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os status' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'cancelado', label: 'Cancelado' },
  { value: 'recusado', label: 'Recusado' },
]

const PERIOD_OPTIONS = [
  { value: 'all', label: 'Todos os períodos' },
  { value: 'today', label: 'Hoje' },
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mês' },
  { value: 'year', label: 'Este ano' },
]

export function BookingTable({ bookings, rooms }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [roomFilter, setRoomFilter] = useState('all')
  const [periodFilter, setPeriodFilter] = useState('all')
  const [selected, setSelected] = useState<Booking | null>(null)
  const [obs, setObs] = useState('')
  const [loading, setLoading] = useState(false)

  const filtered = useMemo(() => {
    return bookings.filter(b => {
      const matchSearch =
        !search ||
        b.titulo_evento.toLowerCase().includes(search.toLowerCase()) ||
        b.nome_solicitante.toLowerCase().includes(search.toLowerCase()) ||
        b.email_solicitante.toLowerCase().includes(search.toLowerCase()) ||
        b.sala?.nome?.toLowerCase().includes(search.toLowerCase())

      const matchStatus = statusFilter === 'all' || b.status === statusFilter
      const matchRoom = roomFilter === 'all' || b.sala_id === roomFilter

      let matchPeriod = true
      if (periodFilter !== 'all') {
        const now = new Date()
        const d = new Date(b.data_inicio)
        if (periodFilter === 'today') {
          matchPeriod = d.toDateString() === now.toDateString()
        } else if (periodFilter === 'week') {
          const start = new Date(now); start.setDate(now.getDate() - now.getDay())
          const end = new Date(start); end.setDate(start.getDate() + 7)
          matchPeriod = d >= start && d < end
        } else if (periodFilter === 'month') {
          matchPeriod = d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
        } else if (periodFilter === 'year') {
          matchPeriod = d.getFullYear() === now.getFullYear()
        }
      }
      return matchSearch && matchStatus && matchRoom && matchPeriod
    })
  }, [bookings, search, statusFilter, roomFilter, periodFilter])

  async function updateStatus(id: string, status: BookingStatus, observacoes?: string) {
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('agendamentos')
      .update({ status, observacoes_moderador: observacoes ?? null })
      .eq('id', id)

    if (error) {
      toast.error('Erro ao atualizar agendamento')
    } else {
      toast.success(`Agendamento ${status === 'confirmado' ? 'confirmado' : 'recusado'} com sucesso`)
      setSelected(null)
      router.refresh()
    }
    setLoading(false)
  }

  function handleExport() {
    const data = filtered.map(b => ({
      'Título': b.titulo_evento,
      'Sala': b.sala?.nome ?? '',
      'Solicitante': b.nome_solicitante,
      'Email': b.email_solicitante,
      'Telefone': formatPhone(b.telefone_solicitante),
      'Início': formatDateTime(b.data_inicio),
      'Fim': formatDateTime(b.data_fim),
      'Status': b.status,
      'Observações': b.observacoes_moderador ?? '',
      'Criado em': formatDateTime(b.created_at),
    }))
    downloadCSV(data, `agendamentos-${new Date().toISOString().split('T')[0]}`)
  }

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-4 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar por evento, solicitante ou sala..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 border-slate-200 text-sm"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v ?? 'all')}>
              <SelectTrigger className="w-40 h-9 text-sm border-slate-200">
                <Filter className="w-3.5 h-3.5 mr-1 text-slate-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={roomFilter} onValueChange={v => setRoomFilter(v ?? 'all')}>
              <SelectTrigger className="w-40 h-9 text-sm border-slate-200">
                <SelectValue placeholder="Sala" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as salas</SelectItem>
                {rooms.map(r => (
                  <SelectItem key={r.id} value={r.id}>{r.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={periodFilter} onValueChange={v => setPeriodFilter(v ?? 'all')}>
              <SelectTrigger className="w-40 h-9 text-sm border-slate-200">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                {PERIOD_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="h-9 border-slate-200 text-slate-600"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              CSV
            </Button>
          </div>
        </div>
        {filtered.length !== bookings.length && (
          <p className="text-xs text-slate-400 mt-2">
            {filtered.length} de {bookings.length} agendamentos
          </p>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card className="border-slate-200/60 shadow-sm">
          <CardContent className="py-16 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Nenhum agendamento encontrado</p>
            <p className="text-sm text-slate-400 mt-1">Tente ajustar os filtros</p>
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Evento</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 hidden md:table-cell">Sala</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 hidden lg:table-cell">Data</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3 hidden sm:table-cell">Solicitante</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Status</th>
                  <th className="text-right text-xs font-medium text-slate-500 px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">
                        {b.titulo_evento}
                      </p>
                      <p className="text-xs text-slate-400 md:hidden">{b.sala?.nome}</p>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="text-sm text-slate-600">{b.sala?.nome}</span>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <p className="text-sm text-slate-600">{formatDateTime(b.data_inicio)}</p>
                      <p className="text-xs text-slate-400">até {formatDateTime(b.data_fim)}</p>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <p className="text-sm text-slate-600">{b.nome_solicitante}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 text-slate-400 hover:text-slate-700"
                          onClick={() => { setSelected(b); setObs(b.observacoes_moderador ?? '') }}
                          title="Ver detalhes"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        {b.status === 'pendente' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-7 h-7 text-emerald-600 hover:bg-emerald-50"
                              onClick={() => updateStatus(b.id, 'confirmado')}
                              title="Confirmar"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-7 h-7 text-red-500 hover:bg-red-50"
                              onClick={() => { setSelected(b); setObs('') }}
                              title="Recusar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{selected?.titulo_evento}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <InfoItem icon={<Calendar className="w-3.5 h-3.5" />} label="Sala" value={selected.sala?.nome ?? ''} />
                <InfoItem icon={<Clock className="w-3.5 h-3.5" />} label="Início" value={formatDateTime(selected.data_inicio)} />
                <InfoItem icon={<Clock className="w-3.5 h-3.5" />} label="Fim" value={formatDateTime(selected.data_fim)} />
                <InfoItem icon={<Users className="w-3.5 h-3.5" />} label="Solicitante" value={selected.nome_solicitante} />
                <InfoItem icon={<Mail className="w-3.5 h-3.5" />} label="Email" value={selected.email_solicitante} />
                <InfoItem icon={<Phone className="w-3.5 h-3.5" />} label="Telefone" value={formatPhone(selected.telefone_solicitante)} />
              </div>

              {selected.descricao_evento && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
                  <p className="text-xs font-medium text-slate-500 mb-1">Descrição</p>
                  {selected.descricao_evento}
                </div>
              )}

              <div className="flex items-center gap-2">
                <StatusBadge status={selected.status} />
                <span className="text-xs text-slate-400">
                  Solicitado em {formatDateTime(selected.created_at)}
                </span>
              </div>

              {selected.status === 'pendente' && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-600">Observações do moderador (opcional)</Label>
                  <textarea
                    value={obs}
                    onChange={e => setObs(e.target.value)}
                    className="w-full min-h-[80px] text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Adicione uma observação..."
                  />
                </div>
              )}

              {selected.observacoes_moderador && selected.status !== 'pendente' && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600">
                  <p className="text-xs font-medium text-slate-500 mb-1">Observação do moderador</p>
                  {selected.observacoes_moderador}
                </div>
              )}
            </div>
          )}
          {selected?.status === 'pendente' && (
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                disabled={loading}
                onClick={() => updateStatus(selected.id, 'recusado', obs)}
              >
                <X className="w-4 h-4 mr-1.5" />
                Recusar
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700"
                disabled={loading}
                onClick={() => updateStatus(selected.id, 'confirmado', obs)}
              >
                <Check className="w-4 h-4 mr-1.5" />
                Confirmar
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 flex items-center gap-1 mb-0.5">
        {icon} {label}
      </p>
      <p className="font-medium text-slate-700 break-all">{value}</p>
    </div>
  )
}
