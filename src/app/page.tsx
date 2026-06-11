import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Building2,
  CalendarCheck,
  Shield,
  Clock,
  Users,
  ChevronRight,
  CheckCircle2,
  BarChart3,
  Bell,
} from 'lucide-react'

const features = [
  {
    icon: CalendarCheck,
    title: 'Agendamento Online',
    desc: 'Solicite reservas diretamente pela plataforma, sem precisar entrar em contato pelo WhatsApp.',
  },
  {
    icon: Shield,
    title: 'Aprovação pelo Moderador',
    desc: 'O moderador recebe notificação e confirma ou recusa cada solicitação com agilidade.',
  },
  {
    icon: Clock,
    title: 'Disponibilidade em Tempo Real',
    desc: 'Consulte a agenda atualizada de cada sala antes de fazer sua solicitação.',
  },
  {
    icon: BarChart3,
    title: 'Dashboard Analítico',
    desc: 'Moderadores têm visão completa de ocupação, tendências e estatísticas das salas.',
  },
  {
    icon: Bell,
    title: 'Notificações por Email',
    desc: 'Receba confirmações e atualizações diretamente no seu email.',
  },
  {
    icon: Users,
    title: 'Multi-sala',
    desc: 'Gerencie múltiplas salas com diferentes capacidades e recursos disponíveis.',
  },
]

const rooms = [
  { name: 'Sala de Reuniões A', capacity: 12, tags: ['Projetor', 'Videoconferência', 'Wi-Fi'] },
  { name: 'Auditório Principal', capacity: 80, tags: ['Sistema de som', 'Projetor 4K', 'Palco'] },
  { name: 'Sala de Treinamento B', capacity: 25, tags: ['Computadores', 'Lousa digital', 'Wi-Fi'] },
  { name: 'Sala de Co-working', capacity: 20, tags: ['Mesas modulares', 'TV 55"', 'Café'] },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-semibold text-slate-800 text-sm">Hub Síndicos</span>
              <span className="text-slate-400 text-xs ml-1">by clicksíndicos</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-600">
                Moderador
              </Button>
            </Link>
            <Link href="/agendar">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                Solicitar Sala
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-4 bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-50">
            Hub de Síndicos · clicksíndicos
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
            Reserve salas do Hub{' '}
            <span className="text-blue-600">de forma simples</span> e rápida
          </h1>
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-8 leading-relaxed">
            Consulte a disponibilidade das salas, solicite seu agendamento e receba a confirmação
            por email. Sem burocracia, sem WhatsApp.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/agendar">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 w-full sm:w-auto">
                Solicitar Agendamento
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Área do Moderador
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Rooms Preview */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              Nossas Salas
            </h2>
            <p className="text-slate-500">Espaços para reuniões, treinamentos e eventos</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rooms.map((room) => (
              <div key={room.name} className="bg-white rounded-xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm mb-1">{room.name}</h3>
                <p className="text-xs text-slate-500 mb-3">Até {room.capacity} pessoas</p>
                <div className="flex flex-wrap gap-1">
                  {room.tags.map(tag => (
                    <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/agendar">
              <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                Ver disponibilidade e agendar
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              Tudo que você precisa
            </h2>
            <p className="text-slate-500">Uma plataforma completa para gestão de espaços</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-5 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1 text-sm">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              Como funciona
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Escolha a sala e horário', desc: 'Consulte a disponibilidade e selecione o melhor horário para seu evento.' },
              { step: '02', title: 'Preencha seus dados', desc: 'Informe nome, telefone e email de contato junto com os detalhes do evento.' },
              { step: '03', title: 'Aguarde a confirmação', desc: 'O moderador avalia sua solicitação e você recebe a confirmação por email.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-blue-600 rounded-2xl p-10 text-white">
            <CheckCircle2 className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-3">Pronto para agendar?</h2>
            <p className="text-blue-100 mb-6 text-sm leading-relaxed">
              Verifique a disponibilidade e faça sua solicitação agora mesmo.
              O processo é rápido e totalmente online.
            </p>
            <Link href="/agendar">
              <Button size="lg" variant="secondary" className="bg-white text-blue-700 hover:bg-blue-50">
                Solicitar Agendamento
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <Building2 className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm text-slate-500">Hub Síndicos · clicksíndicos</span>
          </div>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} clicksíndicos. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  )
}
