import { AlertTriangle } from 'lucide-react'

export function SetupBanner() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex gap-3">
      <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-amber-800 text-sm">Supabase não configurado</p>
        <p className="text-amber-700 text-sm mt-1">
          Configure as variáveis de ambiente no arquivo <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code> com as
          credenciais do seu projeto Supabase para usar o app.
          Consulte o arquivo <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">SETUP.md</code> para instruções.
        </p>
      </div>
    </div>
  )
}
