import fs from 'fs';
import path from 'path';
import { AMARAVATI_PROJECTS } from './apAmaravati';
import { getConfiguredAdminToken } from './adminAuth';
import { getCachedJson, setCachedJson } from './cacheStore';
import { DISTRICT_COORDS } from './apGeoPins';
import { DISTRICT_DOSSIERS } from './apKnowledge';
import { STATEWIDE_PROJECT_PORTFOLIO } from './apProjectsCatalog';
import { getServerEnv } from './rootEnv';
import { getControlState, mutateControlState, type ProjectOverride } from './runtimeStore';

export interface OfficialOrderAlert {
  id: string;
  kind: 'GO / Policy' | 'Tender / EPC' | 'Cabinet / MoU' | 'Infrastructure Alert';
  title: string;
  source: string;
  url: string;
  district: string;
  published: string | null;
}

export interface ProgressSignal {
  targetScope: 'amaravati' | 'statewide';
  projectId: string;
  projectTitle: string;
  detectedPct: number | null;
  headline: string;
  source: string;
  url: string;
  published: string | null;
  applied: boolean;
}

export interface DistrictPulseEntry {
  district: string;
  region: string;
  pulseScore: number;
  temperatureC: number | null;
  rainProbPct: number | null;
  newsVelocity: number;
  avgExecutionPct: number;
}

export interface AutoPilotSnapshot {
  ranAt: string;
  signals: ProgressSignal[];
  officialOrders: OfficialOrderAlert[];
  districtPulse: DistrictPulseEntry[];
  waterBulletinCount: number;
  backendSync: {
    attempted: boolean;
    ok: boolean;
    autoPublishedDevelopments: number;
    briefingStatus: string;
  };
  errors: string[];
}

const SNAPSHOT_CACHE_KEY = 'apdi:autopilot:snapshot:v1';
const LOCAL_SNAPSHOT_FILE = path.join(process.cwd(), '.apdi-autopilot-snapshot.json');

type RssStory = {
  title: string;
  url: string;
  source: string;
  published: string | null;
  bucket: string;
};

const AUTOPILOT_FEEDS: ReadonlyArray<readonly [string, string]> = [
  ['orders', 'Andhra Pradesh cabinet approval OR "government order" OR GO OR tender APCRDA APIIC'],
  ['amaravati', 'Amaravati capital construction percentage OR Secretariat OR High Court OR Assembly OR Quantum Valley'],
  ['megaprojects', 'Polavaram OR Bhogapuram OR Veligonda OR Google Vizag AI OR Pudimadaka hydrogen OR Ramayapatnam port'],
  ['water', 'Polavaram OR Srisailam OR Prakasam barrage OR Dowleswaram inflow storage cusecs AP'],
];

const PROJECT_KEYWORDS: Array<{
  scope: 'amaravati' | 'statewide';
  id: string;
  title: string;
  basePct: number;
  keywords: RegExp[];
}> = [
  { scope: 'amaravati', id: 'amv-secretariat-towers', title: 'AP Secretariat & HoD 5 Iconic Towers', basePct: 46, keywords: [/secretariat/i, /hod tower/i, /iconic tower/i] },
  { scope: 'amaravati', id: 'amv-high-court', title: 'AP Permanent High Court Complex', basePct: 54, keywords: [/high court/i, /justice city/i] },
  { scope: 'amaravati', id: 'amv-assembly-complex', title: 'AP Legislative Assembly Complex (250m Spire)', basePct: 42, keywords: [/legislative assembly/i, /assembly tower/i, /assembly.*amaravati/i] },
  { scope: 'amaravati', id: 'amv-quantum-valley', title: 'Amaravati Quantum Valley (156-Qubit IBM Hub)', basePct: 24, keywords: [/quantum valley/i, /quantum computing/i, /ibm.*amaravati/i] },
  { scope: 'amaravati', id: 'amv-orr-corridor', title: 'Amaravati Outer Ring Road (195 km)', basePct: 22, keywords: [/outer ring road/i, /\borr\b.*amaravati/i] },
  { scope: 'amaravati', id: 'amv-kondaveeti-flood', title: 'Kondaveeti Vagu & Flood Pumping Grid', basePct: 72, keywords: [/kondaveeti/i, /flood.*amaravati/i, /pala vagu/i] },
  { scope: 'statewide', id: 'st-google-ai-vizag', title: 'Google $15B AI Data Center (Vizag)', basePct: 26, keywords: [/google.*vizag/i, /visakhapatnam.*ai.*hub/i, /15b.*vizag/i] },
  { scope: 'statewide', id: 'st-bhogapuram-airport', title: 'Alluri Sitarama Raju International Airport (Bhogapuram)', basePct: 92, keywords: [/bhogapuram/i] },
  { scope: 'statewide', id: 'st-polavaram-national', title: 'Polavaram Multipurpose National Irrigation Project', basePct: 76, keywords: [/polavaram/i] },
  { scope: 'statewide', id: 'st-green-hydrogen-pudimadaka', title: 'NTPC Pudimadaka Green Hydrogen Hub', basePct: 34, keywords: [/pudimadaka/i, /green hydrogen/i] },
  { scope: 'statewide', id: 'st-greenfield-ports', title: 'Ramayapatnam, Machilipatnam & Mulapeta Ports', basePct: 58, keywords: [/ramayapatnam/i, /machilipatnam port/i, /mulapeta/i] },
  { scope: 'statewide', id: 'st-veligonda-hnss', title: 'Veligonda & HNSS Canal Lining', basePct: 79, keywords: [/veligonda/i, /handri.?neeva/i] },
  { scope: 'statewide', id: 'st-sricity-electronics', title: 'Sri City & Tirupati EMC-2 Cluster', basePct: 86, keywords: [/sri city/i, /tirupati.*electronics/i] },
  { scope: 'statewide', id: 'st-orvakal-kopparthy', title: 'Orvakal & Kopparthy Smart Industrial Cities', basePct: 54, keywords: [/orvakal/i, /kopparthy/i] },
];

function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/\s+/g, ' ')
    .trim();
}

function readTag(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeXml(m[1]) : '';
}

async function fetchRssFeed(bucket: string, query: string): Promise<RssStory[]> {
  try {
    const url =
      'https://news.google.com/rss/search?q=' +
      encodeURIComponent(`${query} when:14d`) +
      '&hl=en-IN&gl=IN&ceid=IN:en';
    const res = await fetch(url, { signal: AbortSignal.timeout(6500), cache: 'no-store' });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      .slice(0, 12)
      .map((m) => {
        const block = m[1];
        const rawTitle = readTag(block, 'title');
        const source = readTag(block, 'source') || 'Publisher via Google News';
        const title = source && rawTitle.endsWith(' - ' + source) ? rawTitle.slice(0, -source.length - 3) : rawTitle;
        const pub = Date.parse(readTag(block, 'pubDate'));
        return {
          title,
          url: readTag(block, 'link'),
          source,
          published: Number.isFinite(pub) ? new Date(pub).toISOString() : null,
          bucket,
        };
      })
      .filter((x) => x.title && x.url.startsWith('https://'));
  } catch {
    return [];
  }
}

function detectDistrict(title: string): string {
  const low = title.toLowerCase();
  for (const d of DISTRICT_DOSSIERS) {
    if (low.includes(d.name.toLowerCase()) || low.includes(d.hq.toLowerCase())) {
      return d.name;
    }
  }
  if (/amaravati|apcrda|thullur/i.test(low)) return 'Guntur';
  if (/vizag|bhogapuram/i.test(low)) return 'Visakhapatnam';
  if (/polavaram/i.test(low)) return 'Polavaram';
  if (/veligonda|markapuram/i.test(low)) return 'Markapuram';
  return 'Statewide / Multi-District';
}

function classifyOrderKind(title: string): OfficialOrderAlert['kind'] {
  if (/tender|bid|rfp|contract|epc|retender/i.test(title)) return 'Tender / EPC';
  if (/cabinet|mou|investment|crore|approved/i.test(title)) return 'Cabinet / MoU';
  if (/\bgo\b|government order|gazette|policy|circular|notification/i.test(title)) return 'GO / Policy';
  return 'Infrastructure Alert';
}

function extractPercentFromHeadline(title: string): number | null {
  const m = title.match(/\b(\d{1,3})\s*(?:%|percent|per cent)\b/i);
  if (!m) return null;
  const val = Number(m[1]);
  if (!Number.isFinite(val) || val < 5 || val > 100) return null;
  return val;
}

async function computeDistrictPulse(stories: RssStory[]): Promise<DistrictPulseEntry[]> {
  let weatherRows: Array<{ current?: { temperature_2m?: number }; daily?: { precipitation_probability_max?: number[] } }> = [];
  const validCoords = DISTRICT_DOSSIERS.map((d) => DISTRICT_COORDS[d.name] || { lat: 16.51, lon: 80.51 });
  try {
    const lats = validCoords.map((c) => c.lat).join(',');
    const lons = validCoords.map((c) => c.lon).join(',');
    const u = new URL('https://api.open-meteo.com/v1/forecast');
    u.searchParams.set('latitude', lats);
    u.searchParams.set('longitude', lons);
    u.searchParams.set('current', 'temperature_2m');
    u.searchParams.set('daily', 'precipitation_probability_max');
    u.searchParams.set('timezone', 'Asia/Kolkata');
    u.searchParams.set('forecast_days', '1');
    const r = await fetch(u.toString(), { signal: AbortSignal.timeout(5500), cache: 'no-store' });
    if (r.ok) {
      const data = await r.json();
      if (Array.isArray(data)) weatherRows = data;
    }
  } catch {
    weatherRows = [];
  }

  return DISTRICT_DOSSIERS.map((d, idx) => {
    const w = weatherRows[idx];
    const temp = typeof w?.current?.temperature_2m === 'number' ? Math.round(w.current.temperature_2m) : null;
    const rainProb =
      Array.isArray(w?.daily?.precipitation_probability_max) && typeof w.daily.precipitation_probability_max[0] === 'number'
        ? Math.round(w.daily.precipitation_probability_max[0])
        : null;

    const matchingProjects = STATEWIDE_PROJECT_PORTFOLIO.filter(
      (p) => p.district.toLowerCase() === d.name.toLowerCase() || p.region === d.region
    );
    const avgExec = matchingProjects.length
      ? Math.round(matchingProjects.reduce((s, p) => s + p.progressPct, 0) / matchingProjects.length)
      : 55;

    const velocity = stories.filter((s) => {
      const low = s.title.toLowerCase();
      return low.includes(d.name.toLowerCase()) || low.includes(d.hq.toLowerCase());
    }).length;

    const climatePenalty = temp !== null && temp >= 41 ? 8 : rainProb !== null && rainProb >= 80 ? 6 : 0;
    const pulseScore = Math.max(42, Math.min(98, Math.round(avgExec * 0.55 + Math.min(20, velocity * 5) + 32 - climatePenalty)));

    return {
      district: d.name,
      region: d.region,
      pulseScore,
      temperatureC: temp,
      rainProbPct: rainProb,
      newsVelocity: velocity,
      avgExecutionPct: avgExec,
    };
  });
}

export async function getAutoPilotSnapshot(): Promise<AutoPilotSnapshot | null> {
  const cached = await getCachedJson<AutoPilotSnapshot>(SNAPSHOT_CACHE_KEY, false);
  if (cached) return cached;
  try {
    if (fs.existsSync(LOCAL_SNAPSHOT_FILE)) {
      return JSON.parse(fs.readFileSync(LOCAL_SNAPSHOT_FILE, 'utf8')) as AutoPilotSnapshot;
    }
  } catch {
    // ignore read-only fs
  }
  return null;
}

export async function saveAutoPilotSnapshot(snapshot: AutoPilotSnapshot): Promise<void> {
  await setCachedJson(SNAPSHOT_CACHE_KEY, snapshot, 60 * 60 * 24 * 7);
  try {
    fs.writeFileSync(LOCAL_SNAPSHOT_FILE, JSON.stringify(snapshot), 'utf8');
  } catch {
    // ignore read-only serverless fs
  }
}

export async function runAutoPilotCycle(options?: { syncBackend?: boolean }): Promise<AutoPilotSnapshot> {
  const errors: string[] = [];
  const state = await getControlState();
  const nowIso = new Date().toISOString();

  const rssResults = await Promise.all(AUTOPILOT_FEEDS.map(([b, q]) => fetchRssFeed(b, q)));
  const seenTitles = new Set<string>();
  const allStories = rssResults.flat().filter((s) => {
    const key = s.title.toLowerCase().replace(/\W/g, '').slice(0, 80);
    if (seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  });

  // 1. Official Orders / Cabinet / Tenders feed
  const officialOrders: OfficialOrderAlert[] = allStories
    .filter((s) => s.bucket === 'orders' || /cabinet|tender|go\b|gazette|approval|mou|investment|apcrda|apiic/i.test(s.title))
    .slice(0, 18)
    .map((s, idx) => ({
      id: `order-${idx}-${s.title.slice(0, 16).replace(/\W+/g, '')}`,
      kind: classifyOrderKind(s.title),
      title: s.title,
      source: s.source,
      url: s.url,
      district: detectDistrict(s.title),
      published: s.published,
    }));

  // 2. Match progress milestones against Amaravati & Statewide project catalog
  const signals: ProgressSignal[] = [];
  const newAmvOverrides: Record<string, ProjectOverride> = { ...(state.amaravatiOverrides || {}) };
  const newStateOverrides: Record<string, ProjectOverride> = { ...(state.statewideOverrides || {}) };

  for (const target of PROJECT_KEYWORDS) {
    const hit = allStories.find((s) => target.keywords.some((rx) => rx.test(s.title)));
    if (!hit) continue;
    const detectedPct = extractPercentFromHeadline(hit.title);
    const existingPct =
      target.scope === 'amaravati'
        ? newAmvOverrides[target.id]?.progressPct ??
          AMARAVATI_PROJECTS.find((p) => p.id === target.id)?.progressPct ??
          target.basePct
        : newStateOverrides[target.id]?.progressPct ??
          STATEWIDE_PROJECT_PORTFOLIO.find((p) => p.id === target.id)?.progressPct ??
          target.basePct;

    const safePct = detectedPct !== null && detectedPct >= existingPct ? detectedPct : existingPct;
    const shouldApply = state.autoPilot.autoApplyDetectedProgress;

    if (shouldApply) {
      const ov: ProjectOverride = {
        progressPct: safePct,
        weeklyNote: `${hit.title} (${hit.source})`.slice(0, 260),
        sourceUrl: hit.url,
        autoDetected: true,
        updatedAt: nowIso,
      };
      if (target.scope === 'amaravati') {
        newAmvOverrides[target.id] = {
          ...(newAmvOverrides[target.id] || {}),
          ...ov,
        };
      } else {
        newStateOverrides[target.id] = {
          ...(newStateOverrides[target.id] || {}),
          ...ov,
        };
      }
    }

    signals.push({
      targetScope: target.scope,
      projectId: target.id,
      projectTitle: target.title,
      detectedPct,
      headline: hit.title,
      source: hit.source,
      url: hit.url,
      published: hit.published,
      applied: shouldApply,
    });
  }

  // 3. District Pulse Scores
  const districtPulse = await computeDistrictPulse(allStories);
  const waterBulletinCount = allStories.filter((s) => s.bucket === 'water').length;

  // 4. Optional Backend Auto-Pilot Sync
  const backendSync = {
    attempted: false,
    ok: false,
    autoPublishedDevelopments: 0,
    briefingStatus: 'not_attempted',
  };
  const backendBase = (getServerEnv('APDI_API_URL') || getServerEnv('BACKEND_URL') || '').replace(/\/+$/, '');
  const adminToken = getConfiguredAdminToken() || '';
  if (options?.syncBackend && backendBase && adminToken) {
    backendSync.attempted = true;
    try {
      const r = await fetch(`${backendBase}/api/v1/admin/autopilot/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Token': adminToken,
        },
        body: JSON.stringify({
          force: true,
          scan_links: true,
          seed_starter: true,
          auto_publish_developments: true,
          auto_publish_briefing: state.autoPilot.autoPublishBriefings,
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (r.ok) {
        const d = await r.json();
        backendSync.ok = true;
        backendSync.autoPublishedDevelopments = Number(d.auto_published_developments || 0);
        backendSync.briefingStatus = String(d.briefing_status || 'ok');
      } else {
        errors.push(`Backend autopilot returned HTTP ${r.status}`);
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'Backend sync timeout');
    }
  }

  const snapshot: AutoPilotSnapshot = {
    ranAt: nowIso,
    signals,
    officialOrders,
    districtPulse,
    waterBulletinCount,
    backendSync,
    errors,
  };

  await saveAutoPilotSnapshot(snapshot);
  await mutateControlState((prev) => ({
    ...prev,
    amaravatiOverrides: newAmvOverrides,
    statewideOverrides: newStateOverrides,
    autoPilot: {
      ...prev.autoPilot,
      lastRunAt: nowIso,
      lastStatus: errors.length ? 'partial' : 'ok',
      lastSummary: `${signals.length} project milestones, ${officialOrders.length} GOs/tenders, ${districtPulse.length} districts scored`,
      runsCount: (prev.autoPilot?.runsCount || 0) + 1,
      lastSignalsCount: signals.length,
      lastOrdersCount: officialOrders.length,
      lastWaterLive: waterBulletinCount > 0,
    },
  }));

  return snapshot;
}
