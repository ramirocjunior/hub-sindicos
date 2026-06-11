import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { PageHeader } from '@/components/layout/page-header'
import { RoomManager } from '@/components/rooms/room-manager'
import { SetupBanner } from '@/components/layout/setup-banner'
import type { Room } from '@/types'

export default async function SalasPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div>
        <PageHeader title="Salas" description="Gerencie os espaços disponíveis no Hub" />
        <SetupBanner />
      </div>
    )
  }

  const supabase = await createClient()
  const { data: rooms } = await supabase.from('salas').select('*').order('nome')

  return (
    <div>
      <PageHeader
        title="Salas"
        description="Gerencie os espaços disponíveis no Hub"
      />
      <RoomManager rooms={(rooms as Room[]) ?? []} />
    </div>
  )
}
