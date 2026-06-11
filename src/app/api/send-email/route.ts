import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { sala, nome, email, titulo, inicio, fim } = body

    const moderatorEmail = process.env.MODERATOR_EMAIL
    if (!moderatorEmail) {
      return NextResponse.json({ ok: true, skipped: true })
    }

    const startDate = new Date(inicio).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
    const endDate = new Date(fim).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

    // Using Resend if configured, otherwise log (can be swapped for any email provider)
    const resendKey = process.env.RESEND_API_KEY
    if (resendKey) {
      const html = `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
          <div style="background:#2563eb;padding:24px;border-radius:12px 12px 0 0">
            <h2 style="color:white;margin:0;font-size:18px">Nova Solicitação de Agendamento</h2>
            <p style="color:#bfdbfe;margin:4px 0 0;font-size:13px">Hub Síndicos · clicksíndicos</p>
          </div>
          <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px">
            <table style="width:100%;font-size:14px;color:#475569">
              <tr><td style="padding:6px 0;color:#94a3b8;width:110px">Evento</td><td><strong style="color:#1e293b">${titulo}</strong></td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Sala</td><td>${sala}</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Início</td><td>${startDate}</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Fim</td><td>${endDate}</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Solicitante</td><td>${nome}</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Email</td><td>${email}</td></tr>
            </table>
            <a href="${appUrl}/agendamentos" style="display:inline-block;margin-top:20px;background:#2563eb;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600">
              Revisar no painel →
            </a>
          </div>
        </div>
      `

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Hub Síndicos <noreply@hubsindicos.com.br>',
          to: [moderatorEmail],
          subject: `[Hub Síndicos] Nova solicitação: ${titulo}`,
          html,
        }),
      })

      if (!res.ok) {
        console.error('Email error:', await res.text())
      }
    } else {
      console.log('[Email simulado] Nova solicitação:', { sala, nome, email, titulo, inicio, fim })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Send email error:', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
