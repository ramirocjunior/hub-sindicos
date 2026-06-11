import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { BookingWizard } from '@/components/booking/booking-wizard'
import { SetupBanner } from '@/components/layout/setup-banner'
import type { Room } from '@/types'
import Link from 'next/link'
import { Building2, ArrowLeft } from 'lucide-react'

export default async function AgendarPage() {
  let rooms: Room[] = []

  if (isSupabaseConfigured()) {
    const supabase = await createClient()
    const { data } = await supabase
      .from('salas')
      .select('*')
      .eq('status', 'ativo')
      .order('nome')
    rooms = (data as Room[]) ?? []
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-slate-800 text-sm">Hub Síndicos</span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 mb-1">Solicitar Agendamento</h1>
          <p className="text-slate-500 text-sm">
            Preencha os dados abaixo. Após a solicitação, o moderador irá confirmar a disponibilidade e você receberá um retorno.
          </p>
        </div>

        {!isSupabaseConfigured() ? (
          <SetupBanner />
        ) : (
          <BookingWizard rooms={rooms} />
        )}
      </main>
    </div>
  )
}
