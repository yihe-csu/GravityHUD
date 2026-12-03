import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const home = homedir();
const geminiDir = join(home, '.gemini');
const brainDir = join(geminiDir, 'antigravity', 'brain');
const cachePath = join(here, 'token-cache.json');
const lastStatePath = join(here, 'last-state.json');
const configPath = join(here, 'overlay-config.json');

const WEEKLY_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const WEEKLY_BINDING_TTL_MS = 5 * 60 * 1000; // 5 minutes when weekly quota is binding (< 5h quota)
const FIVE_HOUR_GUARD_MS = 5.5 * 60 * 60 * 1000;
const forceWeekly = process.argv.includes('--force') || process.argv.includes('--force-weekly');

function loadJson(p, fallback) {
  try {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8'));
  } catch {}
  return fallback;
}

function saveJson(p, data) {
  try {
    mkdirSync(here, { recursive: true });
    writeFileSync(p, JSON.stringify(data), 'utf8');
  } catch {}
}

const FIVE_HOUR_MS = 5 * 60 * 60 * 1000;
const WEEKLY_MS = 7 * 24 * 60 * 60 * 1000;
const USD_TO_CNY = 7.25;

const DEFAULT_PRICING_USD = {
  gemini: { input: 1.25, cache: 0.125, output: 10.0 },
  flash:  { input: 0.15, cache: 0.015, output: 0.6 },
  sonnet: { input: 3.0,  cache: 0.3,   output: 15.0 },
  opus:   { input: 15.0, cache: 1.5,   output: 75.0 },
  gpt:    { input: 2.5,  cache: 0.25,  output: 10.0 },
};

function loadPricingTable() {
  const cfg = loadJson(configPath, {});
  const custom = cfg && typeof cfg.pricing === 'object' && cfg.pricing ? cfg.pricing : {};
  const merged = {};
  for (const [k, def] of Object.entries(DEFAULT_PRICING_USD)) {
    const ov = custom[k];
    merged[k] = {
      input:  (ov && typeof ov.input  === 'number' && ov.input  >= 0) ? ov.input  : def.input,
      cache:  (ov && typeof ov.cache  === 'number' && ov.cache  >= 0) ? ov.cache  : def.cache,
      output: (ov && typeof ov.output === 'number' && ov.output >= 0) ? ov.output : def.output,
    };
  }
  return { table: merged, sig: JSON.stringify(merged) };
}

const activePricing = loadPricingTable();

// Estimated API list prices (USD per 1M tokens), customizable via overlay-config.json -> "pricing"
function getModelPricingUsd(modelName) {
  const m = String(modelName || '').toLowerCase();
  const t = activePricing.table;
  if (m.includes('opus')) return t.opus;
  if (m.includes('sonnet') || m.includes('claude')) return t.sonnet;
  if (m.includes('flash') || m.includes('lite')) return t.flash;
  if (m.includes('gpt') || /\bo[134]\b/.test(m)) return t.gpt;
  return t.gemini;
}

function fmtCny(val) {
  if (!Number.isFinite(val) || val <= 0) return '¥0.00';
  if (val >= 1000) return `¥${Math.round(val)}`;
  if (val >= 100) return `¥${val.toFixed(1)}`;
  return `¥${val.toFixed(2)}`;
}

function toLocalDateKey(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function calcTimeRemainPct(isoTime, windowMs, nowMs) {
  if (!isoTime) return null;
  const ts = Date.parse(isoTime);
  if (!Number.isFinite(ts) || ts <= 86400000) return null;
  const remainMs = Math.max(0, Math.min(windowMs, ts - nowMs));
  return Math.round((remainMs / windowMs) * 1000) / 10;
}

function scanTranscript(filePath, fallbackMtimeMs) {
  let input = 0;
  let output = 0;
  let cacheRead = 0;
  let lastModel = '';
  let lastActivityMs = 0;
  let costUsd = 0;
  let inputCostUsd = 0;
  let cacheCostUsd = 0;
  let outputCostUsd = 0;
  let cacheSavedUsd = 0;
  let turnId = '';
  let turnStartMs = 0;
  let turnLastEventMs = 0;
  let turnTokens = 0;
  let turnCacheTokens = 0;
  let turnInputTokens = 0;
  let turnOutputTokens = 0;
  let turnCostUsd = 0;
  let turnCacheSavedUsd = 0;
  let turnPeakTokens = 0;
  let turnSteps = 0;
  const byDay = {};
  const costUsdByDay = {};
  const fallbackKey = toLocalDateKey(fallbackMtimeMs || Date.now());
  const text = readFileSync(filePath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.length < 2) continue;
    if (!line.includes('input_tokens') && !line.includes('output_tokens') && !line.includes('"model"') && !line.includes('USER_INPUT')) continue;
    try {
      const r = JSON.parse(line);
      const ts = r.created_at ? Date.parse(r.created_at) : NaN;
      if (r.type === 'USER_INPUT') {
        turnId = r.created_at || String(Number.isFinite(ts) ? ts : Date.now());
        turnStartMs = Number.isFinite(ts) ? ts : (fallbackMtimeMs || Date.now());
        turnLastEventMs = turnStartMs;
        turnTokens = 0;
        turnCacheTokens = 0;
        turnInputTokens = 0;
        turnOutputTokens = 0;
        turnCostUsd = 0;
        turnCacheSavedUsd = 0;
        turnPeakTokens = 0;
        turnSteps = 0;
      }
      if (Number.isFinite(ts) && ts > turnLastEventMs) turnLastEventMs = ts;

      const inp = typeof r.input_tokens === 'number' ? r.input_tokens : 0;
      const out = typeof r.output_tokens === 'number' ? r.output_tokens : 0;
      const cac = typeof r.cache_read_tokens === 'number' ? r.cache_read_tokens : 0;
      input += inp;
      output += out;
      cacheRead += cac;
      if (typeof r.model === 'string' && r.model) lastModel = r.model;
      const sum = inp + out + cac;
      if (sum > 0) {
        const p = getModelPricingUsd(r.model || lastModel);
        const inpU = (inp * p.input) / 1e6;
        const cacU = (cac * p.cache) / 1e6;
        const outU = (out * p.output) / 1e6;
        const lineUsd = inpU + cacU + outU;
        const savedUsd = (cac * Math.max(0, p.input - p.cache)) / 1e6;
        inputCostUsd += inpU;
        cacheCostUsd += cacU;
        outputCostUsd += outU;
        costUsd += lineUsd;
        cacheSavedUsd += savedUsd;

        if (turnId) {
          turnTokens += sum;
          turnCacheTokens += cac;
          turnInputTokens += inp;
          turnOutputTokens += out;
          turnCostUsd += lineUsd;
          turnCacheSavedUsd += savedUsd;
          if (sum > turnPeakTokens) turnPeakTokens = sum;
          turnSteps += 1;
        }

        const key = Number.isFinite(ts) ? toLocalDateKey(ts) : fallbackKey;
        byDay[key] = (byDay[key] || 0) + sum;
        costUsdByDay[key] = (costUsdByDay[key] || 0) + lineUsd;
        if (Number.isFinite(ts) && ts > lastActivityMs) lastActivityMs = ts;
      }
    } catch {}
  }
  const lastTurn = turnId
    ? {
        id: turnId,
        startMs: turnStartMs,
        lastEventMs: turnLastEventMs,
        tokens: turnTokens,
        cacheTokens: turnCacheTokens,
        inputTokens: turnInputTokens,
        outputTokens: turnOutputTokens,
        costUsd: Math.round(turnCostUsd * 10000) / 10000,
        cacheSavedUsd: Math.round(turnCacheSavedUsd * 10000) / 10000,
        peakTokens: turnPeakTokens,
        steps: turnSteps,
      }
    : null;
  return { input, output, cacheRead, lastModel, byDay, costUsdByDay, costUsd, inputCostUsd, cacheCostUsd, outputCostUsd, cacheSavedUsd, lastActivityMs, lastTurn };
}

function computeTotalTokens(nowMs) {
  const cache = loadJson(cachePath, {});
  let dirty = false;
  let totalInput = 0;
  let totalOutput = 0;
  let totalCache = 0;
  let totalCostUsd = 0;
  let totalInputCostUsd = 0;
  let totalCacheCostUsd = 0;
  let totalOutputCostUsd = 0;
  let totalCacheSavedUsd = 0;
  let convCount = 0;
  let latestMtime = 0;
  let latestActivityMs = 0;
  let latestSessionTokens = 0;
  let latestSessionCostUsd = 0;
  let latestModel = '';
  let latestConvId = '';
  let latestTurn = null;
  const allDays = {};
  const allCostUsdDays = {};

  if (existsSync(brainDir)) {
    for (const ent of readdirSync(brainDir, { withFileTypes: true })) {
      if (!ent.isDirectory()) continue;
      const tPath = join(brainDir, ent.name, '.system_generated', 'logs', 'transcript.jsonl');
      if (!existsSync(tPath)) continue;
      let st;
      try {
        st = statSync(tPath);
      } catch {
        continue;
      }
      convCount++;
      const prev = cache[tPath];
      let rec;
      if (prev && prev.size === st.size && prev.mtimeMs === st.mtimeMs && 'lastTurn' in prev && (!prev.lastTurn || 'cacheTokens' in prev.lastTurn) && 'inputCostUsd' in prev && 'costUsdByDay' in prev && prev.pricingSig === activePricing.sig) {
        rec = prev;
      } else {
        const scanned = scanTranscript(tPath, st.mtimeMs);
        rec = { size: st.size, mtimeMs: st.mtimeMs, pricingSig: activePricing.sig, ...scanned };
        cache[tPath] = rec;
        dirty = true;
      }
      totalInput += rec.input || 0;
      totalOutput += rec.output || 0;
      totalCache += rec.cacheRead || 0;
      totalCostUsd += rec.costUsd || 0;
      totalInputCostUsd += rec.inputCostUsd || 0;
      totalCacheCostUsd += rec.cacheCostUsd || 0;
      totalOutputCostUsd += rec.outputCostUsd || 0;
      totalCacheSavedUsd += rec.cacheSavedUsd || 0;
      if (rec.byDay) {
        for (const [k, v] of Object.entries(rec.byDay)) {
          allDays[k] = (allDays[k] || 0) + v;
        }
      }
      if (rec.costUsdByDay) {
        for (const [k, v] of Object.entries(rec.costUsdByDay)) {
          allCostUsdDays[k] = (allCostUsdDays[k] || 0) + v;
        }
      }
      if ((rec.lastActivityMs || 0) > latestActivityMs) {
        latestActivityMs = rec.lastActivityMs || 0;
      }
      if (st.mtimeMs >= latestMtime) {
        latestMtime = st.mtimeMs;
        latestConvId = ent.name;
        latestTurn = rec.lastTurn || null;
        latestSessionTokens = (rec.input || 0) + (rec.output || 0) + (rec.cacheRead || 0);
        latestSessionCostUsd = rec.costUsd || 0;
        if (rec.lastModel) latestModel = rec.lastModel;
      }
    }
  }

  if (dirty) saveJson(cachePath, cache);

  // Build 7-day sparkline ending today (local time)
  const dailySparkline = [];
  const todayBase = new Date(nowMs);
  todayBase.setHours(12, 0, 0, 0);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayBase.getTime() - i * 86400000);
    const key = toLocalDateKey(d.getTime());
    const dayUsd = allCostUsdDays[key] || 0;
    dailySparkline.push({
      date: key.slice(5),
      tokens: allDays[key] || 0,
      costUsd: Math.round(dayUsd * 10000) / 10000,
      costCny: Math.round(dayUsd * USD_TO_CNY * 100) / 100,
      isToday: i === 0,
    });
  }
  const todayTokens = dailySparkline[dailySparkline.length - 1]?.tokens || 0;
  const todayCostUsd = allCostUsdDays[toLocalDateKey(todayBase.getTime())] || 0;
  const isActive = (nowMs - Math.max(latestMtime, latestActivityMs)) < 20000;

  return {
    total: totalInput + totalOutput,
    input: totalInput,
    output: totalOutput,
    cacheRead: totalCache,
    conversations: convCount,
    latestSessionTokens,
    latestSessionCostUsd,
    latestSessionCostCny: latestSessionCostUsd * USD_TO_CNY,
    latestModel,
    latestConvId,
    latestTurn,
    todayTokens,
    todayCostUsd,
    todayCostCny: todayCostUsd * USD_TO_CNY,
    totalCostUsd,
    totalCostCny: totalCostUsd * USD_TO_CNY,
    inputCostUsd: totalInputCostUsd,
    cacheCostUsd: totalCacheCostUsd,
    outputCostUsd: totalOutputCostUsd,
    totalCacheSavedUsd,
    totalCacheSavedCny: totalCacheSavedUsd * USD_TO_CNY,
    dailySparkline,
    isActive,
  };
}

function fmtChineseTokens(n) {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(2)}万`;
  return `${Math.round(n)}`;
}

function fmtCountdown(isoTime, nowMs) {
  if (!isoTime) return '';
  const ts = Date.parse(isoTime);
  if (!Number.isFinite(ts) || ts <= 86400000) return '';
  const diffSec = Math.max(0, Math.round((ts - nowMs) / 1000));
  if (diffSec < 60) return `${diffSec}s`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remM = mins % 60;
  if (hrs < 24) return remM > 0 ? `${hrs}h${remM}m` : `${hrs}h`;
  const days = Math.floor(hrs / 24);
  const remH = hrs % 24;
  return remH > 0 ? `${days}d${remH}h` : `${days}d`;
}

function findAgyExe() {
  const localAppData = process.env.LOCALAPPDATA || join(home, 'AppData', 'Local');
  const defaultPath = join(localAppData, 'agy', 'bin', 'agy.exe');
  if (existsSync(defaultPath)) return defaultPath;
  return 'agy';
}

function fetchAgyUsage(nowMs) {
  const exe = findAgyExe();
  const env = {
    ...process.env,
    HTTP_PROXY: process.env.HTTP_PROXY || 'http://127.0.0.1:7897',
    HTTPS_PROXY: process.env.HTTPS_PROXY || 'http://127.0.0.1:7897',
    NO_PROXY: process.env.NO_PROXY || 'localhost,127.0.0.1,::1',
  };
  let stdout = '';
  try {
    stdout = execFileSync(exe, ['usage'], {
      encoding: 'utf8',
      timeout: 20000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
    });
  } catch {
    stdout = execFileSync(exe, ['-p', '/usage', '--print-timeout', '45s'], {
      encoding: 'utf8',
      timeout: 50000,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env,
    });
  }

  const groups = new Map();
  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const parts = line.split('\t').map((s) => s.trim());
    if (parts.length < 3) continue;
    const [groupName, metricName, pctStr, resetIso = ''] = parts;
    const pctMatch = pctStr.match(/(\d+(?:\.\d+)?)\s*%/);
    const pct = pctMatch ? Math.round(Number(pctMatch[1])) : null;
    if (pct === null) continue;

    if (!groups.has(groupName)) {
      groups.set(groupName, { name: groupName, fiveHour: null, weekly: null });
    }
    const g = groups.get(groupName);
    const item = {
      name: groupName,
      pct,
      resetTime: resetIso || null,
      reset: fmtCountdown(resetIso, nowMs),
    };
    if (/five\s*hour|5\s*h/i.test(metricName)) {
      g.fiveHour = { label: '5h', ...item, timeRemainPct: calcTimeRemainPct(resetIso, FIVE_HOUR_MS, nowMs) };
    } else if (/weekly|week/i.test(metricName)) {
      g.weekly = { label: '周', ...item, timeRemainPct: calcTimeRemainPct(resetIso, WEEKLY_MS, nowMs) };
    }
  }
  return [...groups.values()];
}

function pidAlive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

function discoverLocalLsEndpoint() {
  const addr = process.env.ANTIGRAVITY_LS_ADDRESS;
  const tok = process.env.ANTIGRAVITY_CSRF_TOKEN;
  if (addr && tok) return { base: `http://${addr}`, token: tok };

  const cands = [];
  if (existsSync(geminiDir)) {
    for (const ent of readdirSync(geminiDir, { withFileTypes: true })) {
      if (!ent.isDirectory()) continue;
      const dd = join(geminiDir, ent.name, 'daemon');
      if (!existsSync(dd)) continue;
      for (const n of readdirSync(dd)) {
        if (!/^hub_\d+\.json$/.test(n)) continue;
        try {
          const p = join(dd, n);
          const st = statSync(p);
          cands.push({ p, mtime: st.mtimeMs });
        } catch {}
      }
    }
  }
  cands.sort((a, b) => b.mtime - a.mtime);
  for (const c of cands) {
    try {
      const j = JSON.parse(readFileSync(c.p, 'utf8'));
      if (!j.httpPort || !j.csrfToken) continue;
      if (j.pid && !pidAlive(j.pid)) continue;
      return { base: `http://127.0.0.1:${j.httpPort}`, token: j.csrfToken };
    } catch {}
  }
  return null;
}

function isFiveHourWindow(resetIso, nowMs) {
  if (!resetIso) return true;
  const ms = Date.parse(resetIso);
  if (!Number.isFinite(ms) || ms <= 0) return true;
  return (ms - nowMs) <= FIVE_HOUR_GUARD_MS;
}

// Built-in zero-dependency local Language Server RPC for live binding quota (5h normally, or weekly when weekly < 5h)
async function fetchLocalLsFiveHour(nowMs) {
  const ep = discoverLocalLsEndpoint();
  if (!ep) return null;
  const res = await fetch(`${ep.base}/exa.language_server_pb.LanguageServerService/GetUserStatus`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-codeium-csrf-token': ep.token,
      'x-antigravity-csrf-token': ep.token,
    },
    body: '{}',
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const cfgs = data?.userStatus?.cascadeModelConfigData?.clientModelConfigs || [];
  const models = [];
  for (const c of cfgs) {
    const q = c.quotaInfo;
    if (!q || (q.remainingFraction === undefined && !q.resetTime)) continue;
    models.push({
      label: c.label || c.modelOrAlias?.model || '',
      remaining: typeof q.remainingFraction === 'number' ? q.remainingFraction : 0,
      resetTime: q.resetTime || null,
    });
  }
  if (!models.length) return null;

  const gemini = models.find((m) => /gemini/i.test(m.label));
  const claudeGpt = models.find((m) => /claude|gpt/i.test(m.label));
  const map = new Map();
  const packEntry = (groupName, m) => {
    const is5h = isFiveHourWindow(m.resetTime, nowMs);
    return {
      kind: is5h ? 'fiveHour' : 'weekly',
      item: {
        label: is5h ? '5h' : '周',
        name: groupName,
        pct: Math.round(m.remaining * 100),
        resetTime: m.resetTime || null,
        reset: fmtCountdown(m.resetTime, nowMs),
        timeRemainPct: calcTimeRemainPct(m.resetTime, is5h ? FIVE_HOUR_MS : WEEKLY_MS, nowMs),
      },
    };
  };
  if (gemini) map.set('Gemini Models', packEntry('Gemini Models', gemini));
  if (claudeGpt) map.set('Claude and GPT models', packEntry('Claude and GPT models', claudeGpt));
  return map;
}

async function fetchConversationRunState(convId) {
  if (!convId) return '';
  const ep = discoverLocalLsEndpoint();
  if (!ep) return '';
  try {
    const res = await fetch(`${ep.base}/product.v1.ConversationService/GetConversation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Connect-Protocol-Version': '1',
        'x-codeium-csrf-token': ep.token,
        'x-antigravity-csrf-token': ep.token,
      },
      body: JSON.stringify({ conversationId: convId }),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return '';
    const data = await res.json();
    const conv = data?.conversation || data || {};
    return String(conv?.state?.runState || '');
  } catch {
    return '';
  }
}

async function main() {
  const nowMs = Date.now();
  const totals = computeTotalTokens(nowMs);
  const prevState = loadJson(lastStatePath, null);
  let err = null;

  // 1) Probe local Language Server first (~5ms) to detect whether GetUserStatus is returning 5h or weekly (binding) quota
  let pulseMap = null;
  try {
    pulseMap = await fetchLocalLsFiveHour(nowMs);
  } catch (e) {
    if (!err) err = String(e?.message || e);
  }
  const anyWeeklyBinding = Boolean(pulseMap && [...pulseMap.values()].some((v) => v.kind === 'weekly'));

  // 2) Decide whether to invoke agy.exe for full dual-window (5h + Weekly) quota
  const prevWeeklyAt = typeof prevState?.weeklyFetchedAt === 'number' ? prevState.weeklyFetchedAt : 0;
  const hasPrevWeekly = Array.isArray(prevState?.usageGroups) && prevState.usageGroups.some((g) => g?.weekly?.pct != null);
  const prevFiveHourCorrupted =
    Array.isArray(prevState?.usageGroups) &&
    prevState.usageGroups.some((g) => g?.fiveHour?.resetTime && !isFiveHourWindow(g.fiveHour.resetTime, nowMs));
  const effectiveTtl = anyWeeklyBinding ? WEEKLY_BINDING_TTL_MS : WEEKLY_TTL_MS;
  const needAgy = forceWeekly || !hasPrevWeekly || prevFiveHourCorrupted || (nowMs - prevWeeklyAt >= effectiveTtl);

  let usageGroups = [];
  let weeklyFetchedAt = prevWeeklyAt;
  let source = 'ag-pulse+cached-weekly';

  if (needAgy) {
    try {
      usageGroups = fetchAgyUsage(nowMs);
      if (usageGroups.length > 0) {
        weeklyFetchedAt = nowMs;
        source = 'agy-cli';
      }
    } catch (e) {
      err = String(e?.message || e);
    }
  }

  if (usageGroups.length === 0 && Array.isArray(prevState?.usageGroups)) {
    // Deep copy cached groups and refresh countdown + time-pacing strings from stored resetTime
    usageGroups = prevState.usageGroups.map((g) => ({
      name: g.name,
      fiveHour: g.fiveHour
        ? {
            ...g.fiveHour,
            reset: fmtCountdown(g.fiveHour.resetTime, nowMs),
            timeRemainPct: calcTimeRemainPct(g.fiveHour.resetTime, FIVE_HOUR_MS, nowMs),
          }
        : null,
      weekly: g.weekly
        ? {
            ...g.weekly,
            reset: fmtCountdown(g.weekly.resetTime, nowMs),
            timeRemainPct: calcTimeRemainPct(g.weekly.resetTime, WEEKLY_MS, nowMs),
          }
        : null,
    }));
  }

  // 3) Merge live local Language Server quota into the matching window (5h if <=5.5h, weekly if >5.5h)
  if (pulseMap && pulseMap.size > 0) {
    for (const [groupName, entry] of pulseMap.entries()) {
      let g = usageGroups.find((x) => x.name === groupName);
      if (!g) {
        g = {
          name: groupName,
          fiveHour: entry.kind === 'fiveHour' ? entry.item : null,
          weekly: entry.kind === 'weekly' ? entry.item : null,
        };
        usageGroups.push(g);
      } else if (entry.kind === 'fiveHour') {
        g.fiveHour = entry.item;
      } else {
        g.weekly = entry.item;
      }
    }
  }

  // 3) Check live runState of the most recent conversation for Work Mode (Dynamic Island)
  const runState = await fetchConversationRunState(totals.latestConvId);
  const isRunning = /RUNNING|IN_PROGRESS/i.test(runState);
  const currentTurn = totals.latestTurn
    ? {
        convId: totals.latestConvId,
        ...totals.latestTurn,
        runState,
        isRunning,
      }
    : null;

  const isClaudeOrGpt = /claude|gpt/i.test(totals.latestModel || '');
  const activeGroup =
    usageGroups.find((g) => (isClaudeOrGpt ? /claude|gpt/i.test(g.name) : /gemini/i.test(g.name))) ||
    usageGroups[0] ||
    null;

  const totalAll = totals.total + totals.cacheRead;
  const out = {
    ok: usageGroups.length > 0,
    error: err,
    source,
    isActive: totals.isActive || isRunning,
    currentTurn,
    weeklyFetchedAt,
    weeklyUpdatedAt: weeklyFetchedAt ? new Date(weeklyFetchedAt).toLocaleTimeString('zh-CN', { hour12: false }) : '--',
    totalTokens: totalAll,
    totalInput: totals.input,
    totalOutput: totals.output,
    totalCache: totals.cacheRead,
    totalTokensText: `累计 ${fmtChineseTokens(totalAll)}`,
    todayTokens: totals.todayTokens,
    todayTokensText: fmtChineseTokens(totals.todayTokens),
    totalCostUsd: Math.round(totals.totalCostUsd * 10000) / 10000,
    inputCostUsd: Math.round(totals.inputCostUsd * 10000) / 10000,
    cacheCostUsd: Math.round(totals.cacheCostUsd * 10000) / 10000,
    outputCostUsd: Math.round(totals.outputCostUsd * 10000) / 10000,
    todayCostUsd: Math.round(totals.todayCostUsd * 10000) / 10000,
    sessionCostUsd: Math.round(totals.latestSessionCostUsd * 10000) / 10000,
    cacheSavedUsd: Math.round(totals.totalCacheSavedUsd * 10000) / 10000,
    totalCostCny: Math.round(totals.totalCostCny * 100) / 100,
    totalCostText: fmtCny(totals.totalCostCny),
    todayCostCny: Math.round(totals.todayCostCny * 100) / 100,
    todayCostText: fmtCny(totals.todayCostCny),
    sessionCostCny: Math.round(totals.latestSessionCostCny * 100) / 100,
    sessionCostText: fmtCny(totals.latestSessionCostCny),
    cacheSavedCny: Math.round(totals.totalCacheSavedCny * 100) / 100,
    cacheSavedText: fmtCny(totals.totalCacheSavedCny),
    dailySparkline: totals.dailySparkline,
    totalNonCacheText: fmtChineseTokens(totals.total),
    totalInputText: fmtChineseTokens(totals.input),
    totalOutputText: fmtChineseTokens(totals.output),
    totalCacheText: fmtChineseTokens(totals.cacheRead),
    conversations: totals.conversations,
    sessionTokens: totals.latestSessionTokens,
    sessionTokensText: fmtChineseTokens(totals.latestSessionTokens),
    currentModel: totals.latestModel || (activeGroup ? activeGroup.name : ''),
    activeGroupName: activeGroup ? activeGroup.name : '',
    fiveHour: activeGroup ? activeGroup.fiveHour : null,
    weekly: activeGroup ? activeGroup.weekly : null,
    usageGroups,
    updatedAt: new Date(nowMs).toLocaleTimeString('zh-CN', { hour12: false }),
  };

  saveJson(lastStatePath, out);
  process.stdout.write(JSON.stringify(out));
}

main();
