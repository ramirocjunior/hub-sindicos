import { chromium } from '@playwright/test';

const BASE = 'https://hub-clicksindicos.vercel.app';
const SCREENSHOTS = [];

async function shot(page, name) {
  const path = `C:\\Projetos\\AgendamentoSalas\\agendamento-salas\\screenshot-${name}.png`;
  await page.screenshot({ path, fullPage: false });
  SCREENSHOTS.push({ name, path });
  console.log(`📸 ${name} → ${path}`);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  // ── STEP 1: Landing page ────────────────────────────────────────────────
  console.log('\n=== STEP 1: Landing page ===');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const title = await page.title();
  const heroText = await page.locator('h1').first().textContent();
  console.log('Title:', title);
  console.log('Hero:', heroText?.trim());
  await shot(page, '1-landing');

  // ── STEP 2: /agendar — rooms list ───────────────────────────────────────
  console.log('\n=== STEP 2: /agendar — salas ===');
  await page.goto(`${BASE}/agendar`, { waitUntil: 'networkidle' });
  const roomButtons = await page.locator('button:has-text("Selecionar")').count();
  console.log('Salas visíveis:', roomButtons);
  const roomNames = await page.locator('h3').allTextContents();
  console.log('Nomes:', roomNames.filter(t => t.trim()).join(' | '));
  await shot(page, '2-agendar-salas');

  // ── STEP 3: Select first room ────────────────────────────────────────────
  console.log('\n=== STEP 3: Selecionar sala ===');
  await page.locator('button:has-text("Selecionar")').first().click();
  await page.waitForTimeout(800);
  const stepHeader = await page.locator('h2').first().textContent();
  console.log('Step header:', stepHeader?.trim());
  await shot(page, '3-passo-horario');

  // ── STEP 4: Pick date/time (tomorrow 10h–12h) ────────────────────────────
  console.log('\n=== STEP 4: Escolher horário ===');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const pad = n => String(n).padStart(2, '0');
  const dateStr = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth()+1)}-${pad(tomorrow.getDate())}`;
  const startVal = `${dateStr}T10:00`;
  const endVal   = `${dateStr}T12:00`;

  await page.locator('input[type="datetime-local"]').nth(0).fill(startVal);
  await page.locator('input[type="datetime-local"]').nth(1).fill(endVal);
  await page.waitForTimeout(1500); // wait for conflict check
  const conflictMsg = await page.locator('text=Horário disponível').count();
  const conflictErr = await page.locator('text=conflito').count();
  console.log('Disponível:', conflictMsg > 0 ? '✅ Sim' : '❌ Não');
  console.log('Conflito:', conflictErr > 0 ? '❌ Detectado' : '✅ Nenhum');
  await shot(page, '4-horario-selecionado');

  // ── STEP 5: Continue to personal data ───────────────────────────────────
  console.log('\n=== STEP 5: Dados pessoais ===');
  const continueBtn = page.locator('button:has-text("Continuar")');
  await continueBtn.waitFor({ state: 'visible' });
  await continueBtn.click();
  await page.waitForTimeout(600);

  await page.locator('input[placeholder*="nome completo"]').fill('Ramiro Teste Silva');
  await page.locator('input[placeholder*="email"]').fill('ramiro@gecconsultoria.com.br');
  await page.locator('input[placeholder*="99999"]').fill('(11) 98765-4321');
  await page.locator('input[placeholder*="Reunião"]').fill('Reunião de Síndicos - Teste');
  await page.locator('textarea').fill('Evento de teste do fluxo completo de agendamento.');
  await shot(page, '5-dados-preenchidos');

  const nextBtn = page.locator('button:has-text("Revisar")');
  await nextBtn.click();
  await page.waitForTimeout(600);

  // ── STEP 6: Review ───────────────────────────────────────────────────────
  console.log('\n=== STEP 6: Revisão ===');
  const reviewContent = await page.locator('.bg-white.rounded-xl').first().textContent();
  console.log('Preview:', reviewContent?.replace(/\s+/g,' ').trim().slice(0, 200));
  await shot(page, '6-revisao');

  // ── STEP 7: Submit ───────────────────────────────────────────────────────
  console.log('\n=== STEP 7: Submeter ===');
  await page.locator('button:has-text("Enviar solicitação")').click();
  await page.waitForSelector('text=Solicitação enviada', { timeout: 10000 });
  const successMsg = await page.locator('h2').textContent();
  console.log('Mensagem:', successMsg?.trim());
  await shot(page, '7-sucesso');

  // ── STEP 8: Verify in Supabase ───────────────────────────────────────────
  console.log('\n=== STEP 8: Verificar no Supabase ===');
  const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhnd2NkeHBiZXNjbnJqcWh3bnF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExOTk2NDIsImV4cCI6MjA5Njc3NTY0Mn0.e1-dYLSN-GIKjSI1Hy6Y8CkeY89VrYymrfB0s37WGN8';
  const res = await fetch('https://hgwcdxpbescnrjqhwnqy.supabase.co/rest/v1/agendamentos?select=titulo_evento,status,nome_solicitante&order=created_at.desc&limit=1', {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }
  });
  const [booking] = await res.json();
  console.log('Último agendamento:', booking);

  // ── STEP 9: Probe — conflict detection ──────────────────────────────────
  console.log('\n=== PROBE: Conflito de horário ===');
  await page.goto(`${BASE}/agendar`, { waitUntil: 'networkidle' });
  await page.locator('button:has-text("Selecionar")').first().click();
  await page.waitForTimeout(500);
  await page.locator('input[type="datetime-local"]').nth(0).fill(startVal);
  await page.locator('input[type="datetime-local"]').nth(1).fill(endVal);
  await page.waitForTimeout(2000);
  const hasConflict = await page.locator('text=conflito').count();
  console.log('Conflito detectado para horário já ocupado:', hasConflict > 0 ? '✅ Sim (correto)' : '⚠️ Não detectado');
  await shot(page, '8-probe-conflito');

  await browser.close();

  console.log('\n=== SCREENSHOTS ===');
  SCREENSHOTS.forEach(s => console.log(`  ${s.name}: ${s.path}`));
})();
