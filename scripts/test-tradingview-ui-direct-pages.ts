import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { RESEARCH_CONFIG } from '../src/lib/research-config.js';
import {
  buildTradingViewSurfaceUrl,
  TRADINGVIEW_SURFACE_PATHS,
  type TradingViewUiSurface,
} from '../src/lib/tradingview-url.js';

async function main() {
  const src = await readFile(new URL('../src/adapters/tradingview.ts', import.meta.url), 'utf8');
  const surfaces = RESEARCH_CONFIG.tradingViewUiSurfaces as TradingViewUiSurface[];
  assert.ok(surfaces.length > 0, 'configured TradingView surfaces must not be empty');

  const urls = Object.fromEntries(
    surfaces.map((surface) => {
      assert.ok(surface in TRADINGVIEW_SURFACE_PATHS, `surface ${surface} missing from TRADINGVIEW_SURFACE_PATHS`);
      return [surface, buildTradingViewSurfaceUrl('ITC', 'NSE', surface)];
    }),
  ) as Record<TradingViewUiSurface, string>;

  const checks = {
    directPlaywright: src.includes('playwright-direct-public-symbol-page'),
    fullPageScreenshot: src.includes('fullPage: true'),
    canonicalBuilder: src.includes('buildTradingViewSurfaceUrl'),
    noMetricsLauncher: !src.includes('clickMetricsLauncher') && !src.includes('openTradingViewMetricsMenu'),
    noLocalSurfaceBuilder: !src.includes('function tradingViewSurfaceUrl'),
    routeConfirmation: src.includes('routeMatched') && src.includes('targetUrl'),
    evidenceContractUnchanged: src.includes('direct-public-symbol-page'),
  };
  assert.ok(Object.values(checks).every(Boolean));
  for (const surface of surfaces) {
    assert.ok(
      urls[surface].endsWith(`/symbols/NSE-ITC/${TRADINGVIEW_SURFACE_PATHS[surface]}/`),
      `unexpected route for ${surface}: ${urls[surface]}`,
    );
  }
  console.log(JSON.stringify({ ok: true, checks, urls }, null, 2));
}
main().catch((e) => { console.error(e); process.exit(1); });
