'use client'

import { useState } from 'react'
import type { Room, Booking } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Building2,
  Users,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { formatDateTime, formatTime } from '@/lib/utils'
import { RoomCalendar } from './room-calendar'

interface Props {
  rooms: Room[]
}

const STEPS = ['Sala', 'Horário', 'Dados', 'Confirmação']

const EMPTY_FORM = {
  nome: '',
  email: '',
  telefone: '',
  titulo: '',
  descricao: '',
}

export function BookingWizard({ rooms }: Props) {
  const [step, setStep] = useState(0)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [conflict, setConflict] = useState(false)
  const [checking, setChecking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [existingBookings, setExistingBookings] = useState<Booking[]>([])

  async function loadRoomBookings(roomId: string) {
    const supabase = createClient()
    const { data } = await supabase
      .from('agendamentos')
      .select('data_inicio, data_fim, titulo_evento, status')
      .eq('sala_id', roomId)
      .in('status', ['pendente', 'confirmado'])
      .gte('data_fim', new Date().toISOString())
    setExistingBookings((data as Booking[]) ?? [])
  }

  function handleSelectRoom(room: Room) {
    setSelectedRoom(room)
    setStartDate('')
    setEndDate('')
    setConflict(false)
    loadRoomBookings(room.id)
    setStep(1)
  }

  async function checkConflict(start: string, end: string) {
    if (!selectedRoom || !start || !end) return
    setChecking(true)
    const supabase = createClient()
    const { data } = await supabase.rpc('verificar_conflito_agendamento', {
      p_sala_id: selectedRoom.id,
      p_data_inicio: start,
      p_data_fim: end,
    })
    setConflict(!!data)
    setChecking(false)
  }

  function handleTimeChange(field: 'start' | 'end', value: string) {
    if (field === 'start') {
      setStartDate(value)
      if (endDate) checkConflict(value, endDate)
    } else {
      setEndDate(value)
      if (startDate) checkConflict(startDate, value)
    }
  }

  async function handleSubmit() {
    if (!selectedRoom) return
    setSubmitting(true)

    const phoneDigits = form.telefone.replace(/\D/g, '')
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      toast.error('Telefone inválido')
      setSubmitting(false)
      return
    }

    const supabase = createClient()
    const { error } = await supabase.from('agendamentos').insert({
      sala_id: selectedRoom.id,
      nome_solicitante: form.nome,
      email_solicitante: form.email,
      telefone_solicitante: form.telefone,
      titulo_evento: form.titulo,
      descricao_evento: form.descricao || null,
      data_inicio: startDate,
      data_fim: endDate,
      status: 'pendente',
    })

    if (error) {
      toast.error('Erro ao enviar solicitação. Tente novamente.')
      setSubmitting(false)
      return
    }

    // Notify moderator via API
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sala: selectedRoom.nome,
          nome: form.nome,
          email: form.email,
          titulo: form.titulo,
          inicio: startDate,
          fim: endDate,
        }),
      })
    } catch {}

    setDone(true)
    setSubmitting(false)
  }

  if (done) {
    return (
      <Card className="border-slate-200/60 shadow-sm">
        <CardContent className="py-16 text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Solicitação enviada!</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mb-6">
            Sua solicitação foi recebida e está aguardando aprovação do moderador.
            Você receberá um retorno pelo email <strong>{form.email}</strong>.
          </p>
          <div className="bg-slate-50 rounded-xl p-4 text-left max-w-sm mx-auto mb-6">
            <p className="text-xs font-medium text-slate-500 mb-2">Resumo</p>
            <p className="text-sm font-medium text-slate-700">{form.titulo}</p>
            <p className="text-sm text-slate-500">{selectedRoom?.nome}</p>
            <p className="text-sm text-slate-500">{formatDateTime(startDate)} → {formatDateTime(endDate)}</p>
          </div>
          <Button
            onClick={() => {
              setDone(false); setStep(0); setSelectedRoom(null)
              setStartDate(''); setEndDate('')
              setForm({ ...EMPTY_FORM }); setConflict(false)
            }}
            variant="outline"
          >
            Nova solicitação
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      {/* Stepper */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                i < step ? 'bg-blue-600 text-white' :
                i === step ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
                'bg-slate-200 text-slate-500'
              }`}>
                {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs mt-1 font-medium hidden sm:block ${i === step ? 'text-blue-700' : 'text-slate-400'}`}>
                {s}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-blue-600' : 'bg-slate-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Choose Room */}
      {step === 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Escolha uma sala</h2>
          {rooms.length === 0 ? (
            <Card className="border-slate-200/60">
              <CardContent className="py-12 text-center text-slate-400">
                Nenhuma sala disponível no momento
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {rooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => handleSelectRoom(room)}
                  className="text-left bg-white rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-blue-200 hover:ring-1 hover:ring-blue-100 transition-all p-5 group"
                >
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-slate-800 mb-1">{room.nome}</h3>
                  <div className="flex items-center gap-1 text-sm text-slate-500 mb-3">
                    <Users className="w-3.5 h-3.5" />
                    <span>Até {room.capacidade} pessoas</span>
                  </div>
                  {room.descricao && (
                    <p className="text-xs text-slate-500 mb-3 line-clamp-2">{room.descricao}</p>
                  )}
                  {room.recursos.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {room.recursos.slice(0, 4).map(r => (
                        <span key={r} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{r}</span>
                      ))}
                      {room.recursos.length > 4 && (
                        <span className="text-xs text-slate-400">+{room.recursos.length - 4}</span>
                      )}
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-1 text-blue-600 text-sm font-medium">
                    <span>Selecionar</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 1: Choose Time */}
      {step === 1 && selectedRoom && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Sala selecionada</p>
              <p className="font-semibold text-slate-800">{selectedRoom.nome}</p>
            </div>
          </div>

          <h2 className="text-lg font-semibold text-slate-800 mb-4">Escolha o horário</h2>

          {/* Calendar view of existing bookings */}
          <RoomCalendar bookings={existingBookings} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Data e hora de início
              </Label>
              <Input
                type="datetime-local"
                value={startDate}
                min={new Date().toISOString().slice(0, 16)}
                onChange={e => handleTimeChange('start', e.target.value)}
                className="h-10 border-slate-200"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Data e hora de encerramento
              </Label>
              <Input
                type="datetime-local"
                value={endDate}
                min={startDate || new Date().toISOString().slice(0, 16)}
                onChange={e => handleTimeChange('end', e.target.value)}
                className="h-10 border-slate-200"
              />
            </div>
          </div>

          {checking && (
            <div className="flex items-center gap-2 mt-3 text-slate-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Verificando disponibilidade...
            </div>
          )}

          {!checking && conflict && (
            <div className="mt-3 flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                Este horário entra em conflito com um agendamento existente (incluindo o intervalo de 30 minutos entre eventos). Escolha outro horário.
              </p>
            </div>
          )}

          {!checking && !conflict && startDate && endDate && (
            <div className="mt-3 flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <p className="text-sm text-emerald-700">Horário disponível!</p>
            </div>
          )}

          <p className="text-xs text-slate-400 mt-3">
            * Reservamos 30 minutos após cada evento para limpeza e organização.
          </p>

          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setStep(0)}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Voltar
            </Button>
            <Button
              onClick={() => setStep(2)}
              disabled={!startDate || !endDate || conflict || checking || new Date(endDate) <= new Date(startDate)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Continuar
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Personal data */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Seus dados</h2>
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6 space-y-5">
            <div className="space-y-1.5">
              <Label>Nome completo *</Label>
              <Input
                value={form.nome}
                onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                placeholder="Seu nome completo"
                className="h-10 border-slate-200"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="seu@email.com"
                  className="h-10 border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Telefone *</Label>
                <Input
                  type="tel"
                  value={form.telefone}
                  onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))}
                  placeholder="(11) 99999-9999"
                  className="h-10 border-slate-200"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Título do evento *</Label>
              <Input
                value={form.titulo}
                onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
                placeholder="Ex: Reunião de síndicos"
                className="h-10 border-slate-200"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Descrição do evento</Label>
              <textarea
                value={form.descricao}
                onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))}
                className="w-full min-h-[100px] text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Descreva brevemente o evento (opcional)"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Voltar
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={!form.nome || !form.email || !form.telefone || !form.titulo}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Revisar pedido
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && selectedRoom && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Revisão do pedido</h2>
          <div className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-6 space-y-5">
            <Section label="Sala">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-slate-700">{selectedRoom.nome}</span>
                <Badge variant="outline" className="text-xs ml-auto border-slate-200 text-slate-500">
                  Até {selectedRoom.capacidade} pessoas
                </Badge>
              </div>
            </Section>

            <Section label="Horário">
              <div className="flex flex-col gap-1 text-sm text-slate-700">
                <span><span className="text-slate-500">Início:</span> {formatDateTime(startDate)}</span>
                <span><span className="text-slate-500">Fim:</span> {formatDateTime(endDate)}</span>
                <span className="text-xs text-slate-400 mt-1">
                  Duração: {Math.round((new Date(endDate).getTime() - new Date(startDate).getTime()) / 60000)} min
                </span>
              </div>
            </Section>

            <Section label="Evento">
              <p className="font-medium text-slate-700">{form.titulo}</p>
              {form.descricao && <p className="text-sm text-slate-500 mt-1">{form.descricao}</p>}
            </Section>

            <Section label="Solicitante">
              <div className="text-sm text-slate-700 space-y-0.5">
                <p className="font-medium">{form.nome}</p>
                <p className="text-slate-500">{form.email}</p>
                <p className="text-slate-500">{form.telefone}</p>
              </div>
            </Section>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mt-4">
            <p className="text-sm text-blue-700">
              Após enviar, o moderador analisará sua solicitação e você receberá um retorno no email <strong>{form.email}</strong>.
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={() => setStep(2)}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Voltar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Enviar solicitação
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{label}</p>
      {children}
    </div>
  )
}
