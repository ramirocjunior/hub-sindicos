'use client'

import type { Booking } from '@/types'
import { formatDateTime, formatTime } from '@/lib/utils'
import { CalendarDays, Clock } from 'lucide-react'

interface Props {
  bookings: Booking[]
}

export function RoomCalendar({ bookings }: Props) {
  const upcoming = bookings
    .filter(b => new Date(b.data_fim) > new Date())
    .sort((a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime())
    .slice(0, 8)

  if (upcoming.length === 0) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center gap-3">
        <CalendarDays className="w-5 h-5 text-emerald-600 flex-shrink-0" />
        <p className="text-sm text-emerald-700 font-medium">
          Nenhum agendamento futuro para esta sala — todos os horários estão disponíveis!
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        <CalendarDays className="w-4 h-4 text-slate-500" />
        <p className="text-sm font-semibold text-slate-700">Agendamentos existentes nesta sala</p>
      </div>
      <div className="space-y-2">
        {upcoming.map((b, i) => {
          const start = new Date(b.data_inicio)
          const end = new Date(b.data_fim)
          const isToday = start.toDateString() === new Date().toDateString()
          return (
            <div key={i} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg text-sm">
              <div className="w-1 h-10 bg-amber-400 rounded-full flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-700 truncate">{(b as unknown as { titulo_evento: string }).titulo_evento}</p>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>
                    {isToday ? 'Hoje' : start.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    {' · '}{formatTime(b.data_inicio)} – {formatTime(b.data_fim)}
                  </span>
                </div>
              </div>
              <div className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">
                {b.status === 'confirmado' ? 'Confirmado' : 'Pendente'}
              </div>
            </div>
          )
        })}
      </div>
      {bookings.length > 8 && (
        <p className="text-xs text-slate-400 mt-2 text-center">
          +{bookings.length - 8} agendamentos não exibidos
        </p>
      )}
    </div>
  )
}
