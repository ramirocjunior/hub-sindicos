export type RoomStatus = 'ativo' | 'inativo'
export type BookingStatus = 'pendente' | 'confirmado' | 'cancelado' | 'recusado'

export interface Room {
  id: string
  nome: string
  capacidade: number
  descricao: string | null
  recursos: string[]
  status: RoomStatus
  imagem_url: string | null
  created_at: string
}

export interface Booking {
  id: string
  sala_id: string
  sala?: Room
  nome_solicitante: string
  email_solicitante: string
  telefone_solicitante: string
  titulo_evento: string
  descricao_evento: string | null
  data_inicio: string
  data_fim: string
  status: BookingStatus
  observacoes_moderador: string | null
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  total_agendamentos: number
  pendentes: number
  confirmados: number
  cancelados: number
  taxa_ocupacao: number
}

export interface OccupancyData {
  date: string
  agendamentos: number
  horas: number
}
