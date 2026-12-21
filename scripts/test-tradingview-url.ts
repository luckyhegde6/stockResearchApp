import assert from 'node:assert/strict';
import { RESEARCH_CONFIG } from '../src/lib/research-config.js';
import {
  buildTradingViewInstrument,
  buildTradingViewSurfaceUrl,
  TRADINGVIEW_SURFACE_PATHS,
  type TradingViewUiSurface,
} from '../src/lib/tradingview-url.js';

const symbols = ['ITC', 'RELIANCE', 'HDFCBANK', 'M&M'];
const configuredSurfaces = RESEARCH_CONFIG.tradingViewUiSurfaces as TradingViewUiSurface[];

assert.ok(configuredSurfaces.length > 0, 'RESEARCH_CONFIG.tradingViewUiSurfaces must not be empty');
for (const surface of configuredSurfaces) {
  assert.ok(
    surface in TRADINGVIEW_SURFACE_PATHS,
    `Configured TradingView surface "${surface}" must exist in TRADINGVIEW_SURFACE_PATHS`,
  );
}

const allKnownSurfaces = Object.keys(TRADINGVIEW_SURFACE_PATHS) as TradingViewUiSurface[];

for (const symbol of symbols) {
  const instrument = buildTradingViewInstrument(symbol, 'NSE');
  assert.equal(instrument.tvSymbol, 'NSE:' + symbol);
  assert.equal(instrument.chartUrl, 'https://in.tradingview.com/chart/?symbol=' + encodeURIComponent('NSE:' + symbol));

  for (const surface of allKnownSurfaces) {
    const url = new URL(buildTradingViewSurfaceUrl(symbol, 'NSE', surface));
    assert.equal(url.hostname, 'in.tradingview.com');
    assert.ok(url.pathname.startsWith('/symbols/NSE-'));
    assert.ok(url.pathname.endsWith('/' + TRADINGVIEW_SURFACE_PATHS[surface] + '/'));
    assert.ok(url.pathname.includes('/NSE-' + encodeURIComponent(symbol) + '/'));
  }
}

const itc = buildTradingViewInstrument('ITC', 'NSE');
assert.equal(itc.chartUrl, 'https://in.tradingview.com/chart/?symbol=NSE%3AITC');
for (const surface of configuredSurfaces) {
  assert.equal(
    buildTradingViewSurfaceUrl('ITC', 'NSE', surface),
    `https://in.tradingview.com/symbols/NSE-ITC/${TRADINGVIEW_SURFACE_PATHS[surface]}/`,
  );
}

console.log(JSON.stringify({ ok: true, symbols, configuredSurfaces, allKnownSurfaces }, null, 2));
