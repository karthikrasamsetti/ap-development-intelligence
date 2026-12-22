import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('28-district GeoJSON contains all 28 AP districts including Markapuram & Polavaram', () => {
  const geo = JSON.parse(fs.readFileSync(path.join(root, 'public/data/ap-districts-28.geojson'), 'utf8'));
  assert.equal(geo.type, 'FeatureCollection');
  assert.equal(geo.features.length, 28);
  const names = new Set(geo.features.map((f) => f.properties.district));
  assert.ok(names.has('Markapuram'));
  assert.ok(names.has('Polavaram'));
  assert.ok(names.has('Visakhapatnam'));
  assert.ok(names.has('Tirupati'));
});

test('Electoral dataset contains exact 25 Lok Sabha & 175 Assembly seats with 2024 totals', () => {
  const src = fs.readFileSync(path.join(root, 'lib/apElectoral.ts'), 'utf8');
  const lsMatches = src.match(/no:\s*\d+/g) || [];
  assert.equal(lsMatches.length, 25);

  const acRows = src.match(/row\([^\n]+\)/g) || [];
  assert.equal(acRows.length, 175);

  const countParty = (p) => (src.match(new RegExp(`,\\s*'${p}'`, 'g')) || []).length;
  assert.equal(countParty('TDP'), 135);
  assert.equal(countParty('JSP'), 21);
  assert.equal(countParty('BJP'), 8);
  assert.equal(countParty('YSRCP'), 11);
});

test('All 28 district HQs have coordinates in apGeoPins.ts', () => {
  const geo = JSON.parse(fs.readFileSync(path.join(root, 'public/data/ap-districts-28.geojson'), 'utf8'));
  const pinsSrc = fs.readFileSync(path.join(root, 'lib/apGeoPins.ts'), 'utf8');
  for (const feat of geo.features) {
    const name = feat.properties.district;
    assert.ok(pinsSrc.includes(name), `Missing coordinates for district: ${name}`);
  }
});

test('All local /media/*.webp images referenced in knowledge, tourism & media mapper exist on disk', () => {
  const mediaFiles = new Set(fs.readdirSync(path.join(root, 'public/media')));
  for (const file of ['lib/apKnowledge.ts', 'lib/apTourism.ts', 'lib/apMedia.ts', 'lib/apAmaravati.ts', 'components/APAtlas.tsx']) {
    const txt = fs.readFileSync(path.join(root, file), 'utf8');
    const refs = txt.match(/\/media\/([a-zA-Z0-9._-]+)/g) || [];
    for (const ref of refs) {
      const name = ref.replace('/media/', '');
      assert.ok(mediaFiles.has(name), `Missing image ${name} referenced in ${file}`);
    }
  }
});

test('Backend FastAPI weather_api.py covers all 28 AP districts', () => {
  const geo = JSON.parse(fs.readFileSync(path.join(root, 'public/data/ap-districts-28.geojson'), 'utf8'));
  const weatherPy = fs.readFileSync(path.resolve(root, '../backend/app/weather_api.py'), 'utf8');
  for (const feat of geo.features) {
    const name = feat.properties.district;
    assert.ok(weatherPy.includes(`"${name}"`), `Missing district in weather_api.py: ${name}`);
  }
});

test('Data Sources catalog contains valid HTTPS URLs and active allowlist references', () => {
  const ds = fs.readFileSync(path.join(root, 'lib/apDataSources.ts'), 'utf8');
  assert.ok(ds.includes('https://apiic.in/'));
  assert.ok(ds.includes('https://tourism.ap.gov.in/home'));
  assert.ok(ds.includes('https://api.open-meteo.com/'));
  assert.ok(ds.includes('https://ceoandhra.nic.in/'));
});

test('Water Grid backend water_api.py includes APWRIMS, CWC & PPA official links', () => {
  const waterPy = fs.readFileSync(path.resolve(root, '../backend/app/water_api.py'), 'utf8');
  assert.ok(waterPy.includes('https://apwrims.ap.gov.in/'));
  assert.ok(waterPy.includes('https://cwc.gov.in/'));
  assert.ok(waterPy.includes('https://ppa.gov.in/'));
});

test('Demographics 28 districts sum to 175 current MLAs and 495.77L 2011 Census population', () => {
  const src = fs.readFileSync(path.join(root, 'lib/apDemographics.ts'), 'utf8');
  const mlaMatches = [...src.matchAll(/currentMlaSeats:\s*(\d+)/g)].map((m) => Number(m[1]));
  assert.equal(mlaMatches.length, 28);
  assert.equal(mlaMatches.reduce((s, x) => s + x, 0), 175);

  const popMatches = [...src.matchAll(/pop2011Lakh:\s*([\d.]+)/g)].map((m) => Number(m[1]));
  assert.equal(popMatches.length, 28);
  const sumPop = popMatches.reduce((s, x) => s + x, 0);
  assert.ok(sumPop > 495 && sumPop < 497, `Expected ~495.77L got ${sumPop}`);
});

test('District agriculture, directory towns & photo query maps cover all 28 AP districts', () => {
  const geo = JSON.parse(fs.readFileSync(path.join(root, 'public/data/ap-districts-28.geojson'), 'utf8'));
  const agriSrc = fs.readFileSync(path.join(root, 'lib/apAgriculture.ts'), 'utf8');
  const dirSrc = fs.readFileSync(path.join(root, 'lib/apDirectory.ts'), 'utf8');
  const mediaSrc = fs.readFileSync(path.join(root, 'lib/apMedia.ts'), 'utf8');
  for (const feat of geo.features) {
    const name = feat.properties.district;
    assert.ok(agriSrc.includes(`district: '${name}'`), `Missing district in apAgriculture.ts: ${name}`);
    assert.ok(dirSrc.includes(`district: '${name}'`), `Missing district in apDirectory.ts: ${name}`);
    assert.ok(mediaSrc.includes(name), `Missing district photo query in apMedia.ts: ${name}`);
  }
});

test('50% expansion delimitation constants & APSmartImage AI badge helper exist', () => {
  const demoSrc = fs.readFileSync(path.join(root, 'lib/apDemographics.ts'), 'utf8');
  assert.ok(demoSrc.includes('expansion50MlaTarget: 263'));
  assert.ok(demoSrc.includes('expansion50MpTarget: 38'));
  assert.ok(demoSrc.includes('allocateDelimitationPackage'));

  const mediaSrc = fs.readFileSync(path.join(root, 'lib/apMedia.ts'), 'utf8');
  assert.ok(mediaSrc.includes('isAiGeneratedMedia'));
  const smartImgSrc = fs.readFileSync(path.join(root, 'components/APSmartImage.tsx'), 'utf8');
  assert.ok(smartImgSrc.includes('✦ AI-Generated Visual'));
  assert.ok(smartImgSrc.includes('Image details:'));
});

test('Sports/Innovation directory & PNG infographic card exporter exist', () => {
  const dirSrc = fs.readFileSync(path.join(root, 'lib/apDirectory.ts'), 'utf8');
  assert.ok(dirSrc.includes('AP_SPORTS_AND_INNOVATION'));
  const expSrc = fs.readFileSync(path.join(root, 'lib/apExportCard.ts'), 'utf8');
  assert.ok(expSrc.includes('downloadInfographicPng'));
});

test('Consolidated Hub, OpenGraph, 3D & Notebook components and Sitemap assets exist', () => {
  assert.ok(fs.existsSync(path.join(root, 'app/opengraph-image.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'app/twitter-image.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'app/sitemap.ts')));
  assert.ok(fs.existsSync(path.join(root, 'app/robots.ts')));
  assert.ok(fs.existsSync(path.join(root, 'components/Horizon3DView.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'components/DirectoryAtlasView.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'components/AILabPanel.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'components/ResearchNotebookPanel.tsx')));
});

test('Consolidated Districts Spatial Hub, Governance milestone tracker & UAE 7-Emirates Twin exist', () => {
  assert.ok(fs.existsSync(path.join(root, 'app/districts/page.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'app/projects/page.tsx')));
  assert.ok(fs.existsSync(path.join(root, 'lib/apGovernance.ts')));
  assert.ok(fs.existsSync(path.join(root, 'lib/apUaeData.ts')));
  assert.ok(fs.existsSync(path.join(root, 'app/uae/page.tsx')));
  const uaeSrc = fs.readFileSync(path.join(root, 'lib/apUaeData.ts'), 'utf8');
  for (const emirate of ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']) {
    assert.ok(uaeSrc.includes(emirate), `Missing UAE Emirate: ${emirate}`);
  }
  const sitemapSrc = fs.readFileSync(path.join(root, 'app/sitemap.ts'), 'utf8');
  assert.ok(sitemapSrc.includes("'/uae'"));
  assert.ok(!sitemapSrc.includes("'/showcase'"));
});

test('Rate limit, caching, security headers, Admin Console & deployment docs exist', () => {
  for (const rel of [
    'lib/runtimeStore.ts',
    'lib/rateLimit.ts',
    'lib/cacheStore.ts',
    'lib/adminAuth.ts',
    'lib/aiGate.ts',
    'lib/aiClientAuth.ts',
    'components/AiAccessGateBanner.tsx',
    'app/api/ai-access/route.ts',
    'app/api/admin/session/route.ts',
    'app/api/admin/control/route.ts',
    'app/api/health/route.ts',
    'app/admin/page.tsx',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing security/admin file: ${rel}`);
  }
  const nextCfg = fs.readFileSync(path.join(root, 'next.config.ts'), 'utf8');
  assert.ok(nextCfg.includes('Content-Security-Policy'));
  assert.ok(nextCfg.includes('X-Frame-Options'));
  assert.ok(nextCfg.includes('https://*.wikimedia.org'));
  const rtStore = fs.readFileSync(path.join(root, 'lib/runtimeStore.ts'), 'utf8');
  assert.ok(rtStore.includes('KV_REST_API_URL') && rtStore.includes('UPSTASH_REDIS_REST_URL'));
  assert.ok(fs.existsSync(path.join(root, '../backend/app/rate_limit.py')));
  assert.ok(fs.existsSync(path.join(root, '../docs/DEPLOYMENT.md')));
});

test('Amaravati Capital Hub, Masterplan Map, 3D Diagram & Statewide Projects Catalog exist', () => {
  for (const rel of [
    'lib/apAmaravati.ts',
    'lib/apProjectsCatalog.ts',
    'components/AmaravatiMasterplanMap.tsx',
    'components/Amaravati3DDiagram.tsx',
    'components/AmaravatiProjectDrawer.tsx',
    'app/amaravati/page.tsx',
    'app/api/amaravati-tracker/route.ts',
    'public/media/amaravati-assembly-render.webp',
    'public/media/amaravati-secretariat-render.webp',
    'public/media/amaravati-highcourt-render.webp',
    'public/media/amaravati-quantum-bridge-render.webp',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing Amaravati asset: ${rel}`);
  }
  const amvSrc = fs.readFileSync(path.join(root, 'lib/apAmaravati.ts'), 'utf8');
  assert.ok(amvSrc.includes('Government City') && amvSrc.includes('Justice City') && amvSrc.includes('Media City'));
  assert.ok(amvSrc.includes('AMARAVATI_POOLED_VILLAGES') && amvSrc.includes('Velagapudi') && amvSrc.includes('Thullur'));
  assert.ok(amvSrc.includes('AMARAVATI_TIMELINE_PHASES'));
  assert.ok(fs.existsSync(path.join(root, 'app/api/amaravati-overrides/route.ts')));
  const srcReg = fs.readFileSync(path.join(root, '../backend/app/source_registry.py'), 'utf8');
  assert.ok(srcReg.includes('apcrda-home') && srcReg.includes('ap-goir') && srcReg.includes('apedb-home'));
  for (const rel of [
    'lib/autopilot.ts',
    'app/api/autopilot/run/route.ts',
    'app/api/autopilot/status/route.ts',
    '../backend/app/autopilot_api.py',
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing Auto-Pilot module: ${rel}`);
  }
  const atlasSrc = fs.readFileSync(path.join(root, 'components/APAtlas.tsx'), 'utf8');
  assert.ok(atlasSrc.includes('Andhra Pradesh Master Project Tracker') && atlasSrc.includes('STATEWIDE_PROJECT_PORTFOLIO'));
  const sitemapSrc = fs.readFileSync(path.join(root, 'app/sitemap.ts'), 'utf8');
  assert.ok(sitemapSrc.includes("'/amaravati'"));
});
