import { chromium } from '@playwright/test';

const BASE = 'https://hub-clicksindicos.vercel.app';
const EMAIL = 'moderador@clicksindicos.com.br';
const PASS  = 'Giordane110626';

async function shot(page, name) {
  const path = `C:\\Projetos\\AgendamentoSalas\\agendamento-salas\\screenshot-mod-${name}.png`;
  await page.screenshot({ path, fullPage: false });
  console.log(`📸 ${name} → ${path}`);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  // ── STEP 1: Login ──────────────────────────────────────────────────────────
  console.log('\n=== STEP 1: Login ===');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  const loginTitle = await page.locator('h1,h2').first().textContent();
  console.log('Página:', loginTitle?.trim());
  await shot(page, '1-login-page');

  await page.locator('input[type="email"]').fill(EMAIL);
  await page.locator('input[type="password"]').fill(PASS);
  await page.locator('button[type="submit"]').click();

  // Wait for redirect to dashboard
  await page.waitForURL(`${BASE}/dashboard`, { timeout: 15000 });
  console.log('Redirecionado para:', page.url());
  await page.waitForTimeout(1500);
  await shot(page, '2-dashboard');

  // ── STEP 2: Dashboard stats ────────────────────────────────────────────────
  console.log('\n=== STEP 2: Dashboard ===');
  const statCards = await page.locator('[class*="card"], .bg-white').allTextContents();
  const pendentes = statCards.find(t => t.includes('Pendente') || t.includes('pendente'));
  console.log('Cards visíveis:', statCards.length);

  // Look for "Reunião de Síndicos - Teste" in recent bookings
  const recentText = await page.locator('body').textContent();
  const hasRecent = recentText?.includes('Ramiro Teste') || recentText?.includes('Reunião de Síndicos');
  console.log('Agendamento recente visível no dashboard:', hasRecent ? '✅ Sim' : '⚠️ Verificar /agendamentos');

  // ── STEP 3: /agendamentos ─────────────────────────────────────────────────
  console.log('\n=== STEP 3: /agendamentos ===');
  await page.goto(`${BASE}/agendamentos`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await shot(page, '3-agendamentos-list');

  const pageText = await page.locator('body').textContent();
  const hasBooking = pageText?.includes('Ramiro Teste') || pageText?.includes('Reunião de Síndicos');
  console.log('Agendamento de teste encontrado:', hasBooking ? '✅ Sim' : '❌ Não');

  // Count total rows
  const rows = await page.locator('table tbody tr, [role="row"]').count();
  console.log('Linhas na tabela:', rows);

  // ── STEP 4: Confirmar o agendamento ──────────────────────────────────────
  console.log('\n=== STEP 4: Confirmar agendamento ===');
  // Confirm button is an icon-only button with title="Confirmar"
  const confirmBtn = page.locator('button[title="Confirmar"]').first();
  const confirmCount = await confirmBtn.count();
  console.log('Botão Confirmar (ícone) encontrado:', confirmCount > 0 ? '✅ Sim' : '❌ Não');

  if (confirmCount > 0) {
    await confirmBtn.click();
    await page.waitForTimeout(2000);
    await shot(page, '4-apos-confirmar');

    // Check that the pending buttons are gone (status changed)
    const stillPending = await page.locator('button[title="Confirmar"]').count();
    console.log('Agendamento confirmado (botão sumiu):', stillPending === 0 ? '✅ Sim' : '⚠️ Ainda pendente');

    // Verify status badge changed
    const pageAfter = await page.locator('body').textContent();
    const isConfirmed = pageAfter?.includes('confirmado') || pageAfter?.includes('Confirmado');
    console.log('Badge "confirmado" visível:', isConfirmed ? '✅ Sim' : '⚠️ Verificar');

    // 🔍 Probe: test reject path too — go back to /agendamentos, find another pending if any
    const rejectBtn = page.locator('button[title="Recusar"]').first();
    const rejectCount = await rejectBtn.count();
    console.log('🔍 Botão Recusar disponível (outros pendentes):', rejectCount > 0 ? `✅ ${rejectCount} encontrado(s)` : '— nenhum pendente restante');
  } else {
    console.log('⚠️ Botão não encontrado — verificar screenshot');
    await shot(page, '4-sem-botao-confirmar');
  }

  // ── STEP 5: Verify status in Supabase ────────────────────────────────────
  console.log('\n=== STEP 5: Verificar status no Supabase ===');
  const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhnd2NkeHBiZXNjbnJqcWh3bnF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExOTk2NDIsImV4cCI6MjA5Njc3NTY0Mn0.e1-dYLSN-GIKjSI1Hy6Y8CkeY89VrYymrfB0s37WGN8';
  const res = await fetch(
    'https://hgwcdxpbescnrjqhwnqy.supabase.co/rest/v1/agendamentos?select=titulo_evento,status,nome_solicitante&order=created_at.desc&limit=3',
    { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
  );
  const bookings = await res.json();
  console.log('Últimos 3 agendamentos:');
  bookings.forEach((b, i) => console.log(`  ${i+1}. [${b.status}] ${b.titulo_evento} — ${b.nome_solicitante}`));

  // ── STEP 6: Dashboard final ───────────────────────────────────────────────
  console.log('\n=== STEP 6: Dashboard final ===');
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await shot(page, '5-dashboard-final');

  await browser.close();
  console.log('\n✅ Fluxo do moderador concluído.');
})();
