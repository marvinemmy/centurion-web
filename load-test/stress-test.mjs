/**
 * Script de test de charge - marcusvance.com
 * Mesure: temps de réponse, utilisateurs simultanés, débit
 */
import https from 'https';
import { performance } from 'perf_hooks';

const BASE_URL = 'https://marcusvance.com';

const PAGES = [
  { path: '/', name: 'Homepage' },
  { path: '/courses', name: 'Courses' },
  { path: '/pricing', name: 'Pricing' },
  { path: '/sitemap.xml', name: 'Sitemap' },
];

const PHASES = [
  { name: 'Warmup',        users: 10,  duration: 20 },
  { name: 'Ramp-up',       users: 50,  duration: 20 },
  { name: 'Peak',          users: 100, duration: 30 },
  { name: 'Heavy stress',  users: 200, duration: 20 },
  { name: 'Spike test',    users: 500, duration: 10 },
];

const stats = {
  total: 0, success: 0, errors: 0,
  latencies: [], byPage: {},
};

for (const p of PAGES) {
  stats.byPage[p.name] = { total: 0, success: 0, errors: 0, latencies: [] };
}

function fetchPage(page) {
  return new Promise((resolve) => {
    const start = performance.now();
    const req = https.get(`${BASE_URL}${page.path}`, {
      headers: {
        'User-Agent': 'CenturionLoadTest/1.0',
        'Accept': 'text/html,application/xhtml+xml,*/*',
      },
      timeout: 15000,
    }, (res) => {
      res.resume();
      const duration = Math.round(performance.now() - start);
      const ok = res.statusCode < 400;
      resolve({ ok, status: res.statusCode, duration, page: page.name });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, status: 'TIMEOUT', duration: 15000, page: page.name });
    });

    req.on('error', (err) => {
      const duration = Math.round(performance.now() - start);
      resolve({ ok: false, status: err.code || 'ERROR', duration, page: page.name });
    });
  });
}

function recordResult(r) {
  stats.total++;
  stats.latencies.push(r.duration);
  const p = stats.byPage[r.page];
  p.total++;
  p.latencies.push(r.duration);
  if (r.ok) { stats.success++; p.success++; }
  else       { stats.errors++;  p.errors++;  }
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, idx)];
}

async function runPhase(phase) {
  console.log(`\n  ▶ Phase: ${phase.name} — ${phase.users} utilisateurs simultanés pendant ${phase.duration}s`);
  const end = Date.now() + phase.duration * 1000;
  const phaseResults = { requests: 0, errors: 0 };
  let active = 0;

  const worker = async () => {
    while (Date.now() < end) {
      const page = PAGES[Math.floor(Math.random() * PAGES.length)];
      active++;
      const r = await fetchPage(page);
      active--;
      recordResult(r);
      phaseResults.requests++;
      if (!r.ok) phaseResults.errors++;
    }
  };

  const workers = Array.from({ length: phase.users }, () => worker());
  await Promise.all(workers);

  const errRate = ((phaseResults.errors / phaseResults.requests) * 100).toFixed(1);
  console.log(`     ✓ ${phaseResults.requests} requêtes | ${phaseResults.errors} erreurs (${errRate}%) | RPS ≈ ${Math.round(phaseResults.requests / phase.duration)}`);
  return phaseResults;
}

function printReport(phaseResults) {
  console.log('\n\n' + '═'.repeat(70));
  console.log('  RAPPORT DE TEST DE CHARGE — marcusvance.com');
  console.log('═'.repeat(70));

  console.log('\n  RÉSUMÉ GLOBAL');
  console.log('  ' + '─'.repeat(50));
  console.log(`  Total requêtes    : ${stats.total}`);
  console.log(`  Succès            : ${stats.success} (${((stats.success/stats.total)*100).toFixed(1)}%)`);
  console.log(`  Erreurs           : ${stats.errors} (${((stats.errors/stats.total)*100).toFixed(1)}%)`);
  console.log(`  Latence médiane   : ${percentile(stats.latencies, 50)} ms`);
  console.log(`  Latence p95       : ${percentile(stats.latencies, 95)} ms`);
  console.log(`  Latence p99       : ${percentile(stats.latencies, 99)} ms`);
  console.log(`  Latence max       : ${Math.max(...stats.latencies)} ms`);

  console.log('\n  RÉSULTATS PAR PAGE');
  console.log('  ' + '─'.repeat(50));
  for (const [name, p] of Object.entries(stats.byPage)) {
    if (!p.total) continue;
    const ok = ((p.success/p.total)*100).toFixed(0);
    console.log(`  ${name.padEnd(15)} | p50: ${String(percentile(p.latencies, 50)).padStart(5)} ms | p95: ${String(percentile(p.latencies, 95)).padStart(5)} ms | OK: ${ok}%`);
  }

  console.log('\n  CAPACITÉ ESTIMÉE');
  console.log('  ' + '─'.repeat(50));

  // Trouver la phase où le taux d'erreur reste < 5%
  let maxStableUsers = 0;
  let maxUsers = 0;
  for (let i = 0; i < PHASES.length; i++) {
    const pr = phaseResults[i];
    const errRate = (pr.errors / pr.requests) * 100;
    const phase = PHASES[i];
    if (errRate < 5) maxStableUsers = phase.users;
    maxUsers = phase.users;
    const status = errRate < 5 ? '✅ STABLE' : errRate < 15 ? '⚠️  DÉGRADÉ' : '❌ SATURÉ';
    console.log(`  ${phase.name.padEnd(16)} | ${String(phase.users).padStart(3)} users | err: ${String(errRate.toFixed(1)).padStart(5)}% | ${status}`);
  }

  console.log('\n  CONCLUSION');
  console.log('  ' + '─'.repeat(50));
  console.log(`  ✅ Utilisateurs stables simultanés  : ~${maxStableUsers}`);
  console.log(`  ⚠️  Utilisateurs max testés           : ~${maxUsers}`);
  console.log(`  📊 p95 global                        : ${percentile(stats.latencies, 95)} ms`);

  const p95 = percentile(stats.latencies, 95);
  if (p95 < 1000 && stats.errors / stats.total < 0.05) {
    console.log('  🚀 Performance : EXCELLENTE (p95 < 1s, erreurs < 5%)');
  } else if (p95 < 3000 && stats.errors / stats.total < 0.10) {
    console.log('  ✅ Performance : BONNE (p95 < 3s, erreurs < 10%)');
  } else if (p95 < 8000) {
    console.log('  ⚠️  Performance : MOYENNE — optimisations recommandées');
  } else {
    console.log('  ❌ Performance : À AMÉLIORER — goulot d\'étranglement détecté');
  }

  console.log('\n  RECOMMANDATIONS VERCEL / SUPABASE');
  console.log('  ' + '─'.repeat(50));
  if (maxStableUsers >= 200) {
    console.log('  • Le plan Vercel Hobby gère bien la charge actuelle');
    console.log('  • Supabase pooler est recommandé pour >200 connexions DB');
  } else if (maxStableUsers >= 50) {
    console.log('  • Passez à Vercel Pro pour >50 users simultanés stables');
    console.log('  • Activez Supabase Pooler (PgBouncer) pour les connexions DB');
  } else {
    console.log('  • Vérifiez la mise en cache Next.js (ISR / static generation)');
    console.log('  • Activez le Edge Runtime pour les routes critiques');
  }
  console.log('\n' + '═'.repeat(70) + '\n');
}

async function main() {
  console.log('╔' + '═'.repeat(68) + '╗');
  console.log('║   TEST DE CHARGE — marcusvance.com                                ║');
  console.log('║   Stack: Next.js 16 / Vercel / Supabase                           ║');
  console.log('╚' + '═'.repeat(68) + '╝\n');
  console.log(`  Démarrage: ${new Date().toLocaleString('fr-FR')}`);
  console.log(`  Pages testées: ${PAGES.map(p => p.path).join(', ')}`);
  console.log(`  Phases: ${PHASES.map(p => p.users + ' users').join(' → ')}`);

  const phaseResults = [];
  for (const phase of PHASES) {
    const result = await runPhase(phase);
    phaseResults.push(result);
  }

  printReport(phaseResults);
}

main().catch(console.error);
