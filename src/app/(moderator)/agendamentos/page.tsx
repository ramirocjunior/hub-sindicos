import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/page-header'
import { BookingTable } from '@/components/booking/booking-table'
import { SetupBanner } from '@/components/layout/setup-banner'
import type { Booking } from '@/types'

export default async function AgendamentosPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div>
        <PageHeader title="Agendamentos" description="Gerencie todas as solicitações de reserva" />
        <SetupBanner />
      </div>
    )
  }

  const supabase = await createClient()

  const { data: bookings } = await supabase
    .from('agendamentos')
    .select('*, sala:salas(id, nome, capacidade)')
    .order('created_at', { ascending: false })

  const { data: rooms } = await supabase
    .from('salas')
    .select('id, nome')
    .eq('status', 'ativo')
    .order('nome')

  return (
    <div>
      <PageHeader
        title="Agendamentos"
        description="Gerencie todas as solicitações de reserva"
      />
      <BookingTable
        bookings={(bookings as Booking[]) ?? []}
        rooms={rooms ?? []}
      />
    </div>
  )
}
