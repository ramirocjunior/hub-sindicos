import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/page-header'
import { ReportsView } from '@/components/dashboard/reports-view'
import { SetupBanner } from '@/components/layout/setup-banner'
import type { Booking, Room } from '@/types'

export default async function RelatoriosPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div>
        <PageHeader title="Relatórios" description="Análise de ocupação e estatísticas das salas" />
        <SetupBanner />
      </div>
    )
  }

  const supabase = await createClient()

  const [{ data: bookings }, { data: rooms }] = await Promise.all([
    supabase
      .from('agendamentos')
      .select('*, sala:salas(id, nome, capacidade)')
      .order('data_inicio', { ascending: false }),
    supabase.from('salas').select('*').order('nome'),
  ])

  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Análise de ocupação e estatísticas das salas"
      />
      <ReportsView
        bookings={(bookings as Booking[]) ?? []}
        rooms={(rooms as Room[]) ?? []}
      />
    </div>
  )
}
