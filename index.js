const cron = require('node-cron');
const { chromium } = require('playwright');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function getRandomDelay() {
  const maxDelayMin = 5; // Random 0 to 5 minutes window
  return Math.floor(Math.random() * maxDelayMin * 60 * 1000);
}

async function registrarPonto(stepName) {
  console.log(`[${new Date().toISOString()}] Iniciando Playwright para: ${stepName}`);
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Base Dimep Kairos URL
    await page.goto('https://www.dimepkairos.com.br/');

    // 1. Click the first element (The link wrapper)
    const primeiroBotao = page.locator('a.btn-mais:has-text("Marcar ponto")');
    await primeiroBotao.waitFor({ state: 'visible', timeout: 15000 });
    await primeiroBotao.click();
    console.log(`[${stepName}] Primeiro botão clicado.`);

    // 2. Wait for the final submit button to render/become active
    const segundoBotao = page.locator('input.submitLogin[value="Marcar ponto"]');
    await segundoBotao.waitFor({ state: 'visible', timeout: 20000 });

    // 3. Click the final submit input button
    await segundoBotao.click();
    console.log(`[${new Date().toISOString()}] Sucesso total: Ponto registrado (${stepName})!`);

    // Guard timeout to ensure the network payload finishes sending before browser teardown
    await page.waitForTimeout(5000);

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Erro crítico durante o fluxo ${stepName}:`, error);
  } finally {
    await browser.close();
    console.log(`[${new Date().toISOString()}] Instância do navegador encerrada para ${stepName}.`);
  }
}

// Main Cron: Triggers everyday at 07:55 AM Brasilia Time (10:55 UTC)
cron.schedule('55 10 * * *', async () => {
  console.log('Gatilho mestre ativado (07:55 BRT / 10:55 UTC)');
  
  // Apply random offset between 0 and 5 minutes
  const initialDelay = getRandomDelay();
  console.log(`Aplicando atraso randômico de ${(initialDelay / 1000 / 60).toFixed(2)} minutos...`);
  await delay(initialDelay);

  // 1. Morning punch
  await registrarPonto('TURNO_MANHA');

  // 2. Wait exactly 9 hours internally 
  const noveHorasEmMs = 9 * 60 * 60 * 1000;
  console.log(`Turno da manhã processado. Aguardando intervalo de 9 horas em segundo plano...`);
  await delay(noveHorasEmMs);

  // 3. Afternoon punch (exact same logic repeated)
  await registrarPonto('TURNO_TARDE');
}, {
  timezone: "UTC"
});

console.log("Serviço em nuvem ativo. Monitorando cronômetro para o próximo ciclo...");