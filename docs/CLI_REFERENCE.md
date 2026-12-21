# Stock Research Pipeline CLI & Environment Reference

This document provides a comprehensive reference of all **CLI subcommands**, **`npm run` scripts**, and **environment variables** for the **Stock Research Pipeline** (`v1.50.0`). `package.json` and `src/index.ts` are authoritative.

---

## CLI Subcommands (`src/index.ts`)

The primary CLI entrypoint is `src/index.ts`, invoked via `npm run <command> -- [arguments]`.

| Subcommand | Usage Example | Description |
| :--- | :--- | :--- |
| `research` | `npm run research -- RELIANCE` | Runs complete acquisition, MarkItDown normalization, canonical facts extraction, and readiness gate evaluation for a symbol. Pass `--analyze` to run analysis after acquisition. |
| `analyze` | `npm run analyze -- RELIANCE` | Runs fresh acquisition, checks readiness, executes LLM analysis over `analysis-prompt.txt`, and Ajv-validates `outputs/<SYMBOL>-analysis.json`. |
| `ingest` | `npm run ingest -- RELIANCE` | Re-runs MarkItDown normalization over raw files in an existing `research/<SYMBOL>/raw/` directory. |
| `validate` | `npm run validate -- RELIANCE` | Runs Ajv schema validation check on `outputs/<SYMBOL>-analysis.json`. |
| `prompt` | `npm run prompt -- RELIANCE` | Prints the path and content preview of `analysis-prompt.txt`. |
| `prepare-analysis` | `npm run prepare:analysis -- RELIANCE` | Assembles prompt context and readiness artifacts without running LLM inference. |
| `evidence:pack` | `npm run evidence:pack -- RELIANCE` | Builds `normalized/analysis-evidence-pack.json` from deterministic evidence. |
| `normalize` | `npm run normalize -- RELIANCE` | Runs normalization over raw files for an existing symbol manifest. |
| `evidence:contract` | `npm run evidence:contract -- RELIANCE` | Generates `evidence-contract.json` for a researched symbol. |
| `bundle` | `npm run bundle -- RELIANCE` | Writes the deterministic evidence bundle for a researched symbol. |
| `research-nse` | `npm run research:nse -- RELIANCE` | Runs acquisition exclusively from NSE NextAPI and NSE Archives. |
| `research-chartink` | `npm run research:chartink -- RELIANCE` | Runs stock-level research with opt-in Chartink scans included. |
| `research-tradingview` | `npm run research:tradingview -- RELIANCE` | Runs acquisition exclusively from TradingView public symbol page. |
| `tradingview-doctor` | `npm run tradingview-doctor` | Checks TradingView public symbol-page route/browser health. |
| `tradingview-ui` | `npm run tradingview:ui -- RELIANCE` | Captures configured TradingView public symbol-page UI surfaces. |
| `research-news` | `npm run news -- RELIANCE` | Aggregates headlines and evaluates financial news sentiment. |
| `market-scans` / `scans:all` | `npm run market:scans` | Executes all configured Chartink and NSE market scans. |
| `chartink-top20` / `research:chartink-top20` / `screen:chartink` | `npm run chartink:top20` | Executes top 20 momentum volume scan. |
| `chartink-market-scans` / `research:chartink-scans` / `scan:chartink` | `npm run chartink:scans` | Executes all long-lived Chartink market scans. |
| `nse-52week-high` / `research:nse:52week-high` | `npm run nse:52week-high` | Fetches equities touching or near 52-week highs. |
| `research-screener-screens` / `screener-screens` | `npm run screener-screens` | Runs Screener fundamental filter presets. |
| `research-tijori-market` / `tijori-market` | `npm run tijori-market` | Extracts Tijori sector breakdown dashboards. |
| `research-nse-market` / `nse-market` | `npm run nse-market` | Updates NSE equity security master and index constituents. |
| `nse:securities` | `npm run nse:securities` | Inspects the cached NSE securities master. |
| `nse:lookup` | `npm run nse:lookup -- ITC` | Looks up a symbol or company in the NSE securities master. |
| `nse:validate-symbol` | `npm run nse:validate-symbol -- ITC` | Validates a symbol against the NSE securities master. |

---

## All `package.json` NPM Scripts

All `package.json` scripts are listed below by category. Most scripts wrap execution via `scripts/with-google-sheets-step.ts` for command lifecycle tracking.

### Core Research & Analysis

| Script | Description |
| :--- | :--- |
| `research` | Deterministic acquisition and preparation (`tsx src/index.ts research`). |
| `research:full` | Alias for `research` (`tsx src/index.ts research`). |
| `analyze` | Fresh deterministic acquisition, readiness check, LLM analysis, and Ajv validation (`tsx src/index.ts analyze`). |
| `ingest` | Re-run MarkItDown ingestion on `research/<SYMBOL>/raw/` (`tsx src/index.ts ingest`). |
| `validate` | Ajv schema validation on `outputs/<SYMBOL>-analysis.json` (`tsx src/index.ts validate`). |
| `prompt` | Print path and preview of `analysis-prompt.txt` (`tsx src/index.ts prompt`). |
| `prepare:analysis` | Prepare analysis inputs and prompt without LLM inference (`tsx src/index.ts prepare-analysis`). |
| `analysis:prepare` | Alias for `prepare:analysis`. |
| `evidence:pack` | Build compact `analysis-evidence-pack.json` (`tsx src/index.ts evidence:pack`). |
| `analysis:pack` | Alias for `evidence:pack`. |

### Source-Targeted & Market Research

| Script | Description |
| :--- | :--- |
| `research:nse` | NSE-only acquisition (`tsx src/index.ts research-nse`). |
| `research:nse:debug` | NSE-only acquisition alias (`tsx src/index.ts research-nse`). |
| `research:chartink` | Chartink stock-level acquisition (`tsx src/index.ts research-chartink`). |
| `chartink` | Alias for `research:chartink`. |
| `chartink:debug` | Alias for `research:chartink`. |
| `research:tradingview` | TradingView stock-level acquisition (`tsx src/index.ts research-tradingview`). |
| `tradingview` | Alias for `research:tradingview`. |
| `tradingview:ui` | Capture TradingView public UI surfaces (`tsx src/index.ts tradingview-ui`). |
| `research:news` | Financial news & sentiment acquisition (`tsx src/index.ts research-news`). |
| `news` | Alias for `research:news`. |
| `market:scans` | Run all market scans (`tsx src/index.ts market-scans`). |
| `scans:all` | Alias for `market:scans` (`tsx src/index.ts market-scans`). |
| `chartink:top20` | Chartink top-20 momentum scan (`tsx src/index.ts chartink-top20`). |
| `research:chartink-top20` | Alias for `chartink:top20` (`tsx src/index.ts research:chartink-top20`). |
| `screen:chartink` | Alias for `chartink:top20` (`tsx src/index.ts screen:chartink`). |
| `chartink:scans` | Chartink long-lived market scans (`tsx src/index.ts chartink-market-scans`). |
| `research:chartink-scans` | Alias for `chartink:scans` (`tsx src/index.ts chartink-market-scans`). |
| `scan:chartink` | Alias for `chartink:scans` (`tsx src/index.ts chartink-market-scans`). |
| `nse:52week-high` | NSE 52-week high scan (`tsx src/index.ts nse-52week-high`). |
| `research:nse:52week-high` | Alias for `nse:52week-high` (`tsx src/index.ts nse-52week-high`). |
| `research:screener-screens` | Screener fundamental filter presets (`tsx src/index.ts research-screener-screens`). |
| `screener-screens` | Alias for `research:screener-screens` (`tsx src/index.ts screener-screens`). |
| `research:tijori-market` | Tijori sector breakdown dashboards (`tsx src/index.ts research-tijori-market`). |
| `tijori-market` | Alias for `research:tijori-market` (`tsx src/index.ts research-tijori-market`). |
| `research:nse-market` | NSE market datasets (`tsx src/index.ts research-nse-market`). |
| `nse-market` | Alias for `research:nse-market` (`tsx src/index.ts nse-market`). |

### NSE Securities Master & NextAPI

| Script | Description |
| :--- | :--- |
| `nse:securities` | Inspect cached NSE securities master (`tsx src/index.ts nse:securities`). |
| `nse:lookup` | Look up NSE symbol metadata (`tsx src/index.ts nse:lookup`). |
| `nse:validate-symbol` | Validate symbol against NSE securities master (`tsx src/index.ts nse:validate-symbol`). |
| `refresh:nse-securities` | Refresh cached NSE securities master (`scripts/refresh-nse-securities.ts`). |
| `nse:nextapi` | Query NSE NextAPI directly (`scripts/nse-nextapi.ts`). |

### Evidence, Quality & Reconciliation

| Script | Description |
| :--- | :--- |
| `normalize` | Run normalization (`src/lib/normalize.ts`). |
| `bundle` | Build evidence bundle (`src/lib/evidence-bundle.ts`). |
| `evidence:contract` | Generate evidence contract (`src/lib/evidence-contract.ts`). |
| `evidence:contract:check` | Check evidence contract (`src/lib/evidence-contract.ts`). |
| `evidence:quality` | Evaluate evidence quality (`src/lib/evidence-quality.ts`). |
| `quality` | Run quality check (`src/lib/quality-check.ts`). |
| `source:health` | Evaluate source health (`src/lib/source-health.ts`). |
| `stock:evidence` | Build canonical individual-stock evidence & reconciliation (`src/lib/individual-stock-evidence.ts`). |
| `stock:reconcile` | Alias for `stock:evidence` (`src/lib/individual-stock-evidence.ts`). |
| `scan:quality` | Evaluate market scan quality (`src/lib/market-scan-quality.ts`). |

### Agent Harness & Audit

| Script | Description |
| :--- | :--- |
| `agents:inspect` | Read-only inspection of research artifacts (`scripts/agent-harness.ts inspect`). |
| `agents:validate` | Validate structured agent result JSON against `.agents/harness/agent-result.schema.json` (`scripts/agent-harness.ts validate`). |
| `agents:audit` | Deterministic manifest/pack provenance & readiness audit (`scripts/evidence-auditor.ts`). |

### Dashboard, Batch, Cron & Laya

| Script | Description |
| :--- | :--- |
| `dashboard` | Start local dashboard server at `http://localhost:3000` (`src/server.ts`). |
| `cron` | Run scheduled research cron (`scripts/cron-scheduler.ts`). |
| `research:batch` | Run deterministic research for multiple symbols (`scripts/run-batch-research.ts`). |
| `tracking:update` | Run performance tracker update (`scripts/test-performance-tracker.ts`). |
| `laya:decisions` | Run Laya decision pipeline (`scripts/laya-decision-run.ts`). |
| `laya` | Alias for `laya:decisions` (`scripts/laya-decision-run.ts`). |

### Google Sheets Integration & Acceptance

| Script | Description |
| :--- | :--- |
| `sheets:export` | Export research or analysis artifacts to Google Sheets (`scripts/export-to-google-sheets.ts`). |
| `sheets:doctor` | Check Apps Script webhook health and workbook configuration (`scripts/google-sheets-doctor.ts`). |
| `acceptance:e2e` | Run end-to-end research & publishing acceptance check (`scripts/research-publishing-acceptance.ts`). |

### Diagnostics, Setup & Static Checks

| Script | Description |
| :--- | :--- |
| `setup:playwright` | Install Playwright Chromium and `playwright-cli` skills. |
| `playwright:doctor` | Check Playwright CLI & Chromium availability (`src/lib/cli-doctor.ts`). |
| `markitdown:doctor` | Check MarkItDown CLI & PDF conversion (`src/lib/markitdown-doctor.ts`). |
| `source:doctor` | Check external source reachability (`src/lib/source-doctor.ts`). |
| `tradingview-doctor` | Check TradingView public symbol-page health (`src/index.ts tradingview-doctor`). |
| `debug:show` | Show debug artifacts for a symbol (`src/lib/show-debug.ts`). |
| `research:config` | Print active research feature config (`src/lib/research-config.ts`). |
| `version:check` | Verify `package.json` version synchronization (`scripts/version-check.mjs`). |
| `typecheck` | Run TypeScript typecheck (`tsc --noEmit`). |

### Test Suites

| Script | Description |
| :--- | :--- |
| `test` | Alias for `test:all`. |
| `test:all` | Run all unified test suites (`scripts/test-all.ts`). |
| `test:fixture` | Ensure deterministic ITC research test fixture (`scripts/ensure-test-research-fixture.ts`). |
| `test:agent-harness` | Agent harness schema/policy validation tests. |
| `test:analysis-evidence-pack` | Analysis evidence pack tests. |
| `test:analysis-orchestration` | Analysis orchestration tests. |
| `test:analysis-readiness` | Analysis readiness gate tests. |
| `test:canonical-evidence` | Canonical evidence tests. |
| `test:chartink-feature-flag` | Chartink feature flag tests. |
| `test:chartink-no-results` | Chartink empty-result handling tests. |
| `test:chartink-scan-registry` | Chartink scan registry tests. |
| `test:cli-docs-sync` | Verify `docs/CLI_REFERENCE.md` stays synchronized with `package.json`. |
| `test:evidence-auditor` | Deterministic evidence auditor tests. |
| `test:evidence-completeness` | Evidence completeness tests. |
| `test:evidence-readiness` | Evidence readiness tests. |
| `test:evidence-reconciliation` | Period/unit-aware evidence reconciliation tests. |
| `test:google-sheets-dashboard` | Google Sheets dashboard integration tests. |
| `test:google-sheets-transformers` | Google Sheets transformer tests. |
| `test:individual-stock-evidence` | Individual stock evidence tests. |
| `test:investment-reasoning-contract` | Investment reasoning contract tests. |
| `test:laya` | Laya decision tests. |
| `test:market-scan-quality` | Market scan quality tests. |
| `test:news-sentiment` | News sentiment tests. |
| `test:nse-52week-high` | NSE 52-week high tests. |
| `test:nse-market-transformers` | NSE market transformer tests. |
| `test:nse-nextapi` | NSE NextAPI integration tests. |
| `test:nse-nextapi-expanded` | NSE NextAPI expanded tests. |
| `test:nse-nextapi-normalizers` | NSE NextAPI normalizer tests. |
| `test:nse-nextapi-stability` | NSE NextAPI stability tests. |
| `test:nse-securities` | NSE securities master tests. |
| `test:reasoning-readiness-rules` | Reasoning readiness rules tests. |
| `test:research-config` | Research config tests. |
| `test:screenshot-acceptance` | Screenshot optimization/embedding acceptance tests. |
| `test:source-classifier` | Source classifier tests. |
| `test:source-health-fallback` | Source health fallback tests. |
| `test:source-precedence` | Source precedence tests. |
| `test:symbol-agnostic` | Symbol-agnostic pipeline tests. |
| `test:tradingview-capture` | TradingView capture tests. |
| `test:tradingview-ui-confirmation` | TradingView UI confirmation tests. |
| `test:tradingview-ui-direct-pages` | TradingView direct page route tests. |
| `test:tradingview-ui-surface-routing` | TradingView surface routing tests. |
| `test:tradingview-ui-surfaces` | TradingView UI surfaces tests. |
| `test:tradingview-url` | TradingView canonical URL builder tests. |

---

## Environment Variables (`.env`)

| Variable Name | Default Value | Required For | Description |
| :--- | :--- | :--- | :--- |
| `RESEARCH_INCLUDE_CHARTINK` | `false` | `research` | Toggle opt-in Chartink adapter for individual stock research. |
| `DEBUG_CONSOLE` | `true` | All | Enable verbose console debug output. |
| `NEWS_ENABLE_GOOGLE_RSS` | `true` | `news` | Enable Google News RSS headline fetching. |
| `NEWS_TV_MAX_PAGES` | `3` | `news` | Maximum TradingView news pages to fetch. |
| `NEWS_GOOGLE_MAX_ITEMS` | `40` | `news` | Maximum Google News RSS items to retain. |
| `NEWS_NSE_MAX_ITEMS` | `200` | `news` | Maximum NSE news/announcement items to retain. |
| `NEWS_MAX_STORED_HEADLINES` | `100` | `news` | Maximum stored headlines in normalized news output. |
| `GOOGLE_SHEETS_WEBHOOK_URL` | *None* | Sheets | Apps Script Web App URL for Google Sheets publishing. |
| `GOOGLE_SHEETS_WEBHOOK_TOKEN` | *None* | Sheets | Shared secret token for Apps Script Web App requests. |
| `GOOGLE_SHEETS_AUTO_EXPORT` | `true` | Sheets | Automatically publish supported artifacts after runs when URL + token are set. |
| `GOOGLE_SHEETS_ID` | `1YMKesB9CBnntEnLp-rznzuOOixWDwX6WaWqb-FmtRak` | Sheets | Target Google Spreadsheet ID. |
| `GOOGLE_SHEETS_MAX_SCREENSHOT_SOURCE_BYTES` | `20000000` | Sheets | Input file size cap before JPEG re-encoding. |
| `GOOGLE_SHEETS_MAX_SCREENSHOT_BYTES` | `1400000` | Sheets | Compressed upload cap per screenshot image. |
| `GOOGLE_SHEETS_MAX_SCREENSHOT_TOTAL_BYTES` | `5000000` | Sheets | Total screenshot payload cap per export. |
| `GOOGLE_SHEETS_MAX_SCREENSHOTS` | `8` | Sheets | Maximum number of screenshots per export. |
| `LLM_PROVIDER_ID` | `openai-compatible` | `analyze` | Model provider identifier (`src/lib/model-provider.ts`). |
| `LLM_ENDPOINT` | *None* | `analyze` | OpenAI-compatible chat completions endpoint URL. |
| `LLM_API_KEY` | *None* | `analyze` | API key for LLM provider. |
| `LLM_MODEL` | *None* | `analyze` | Model string passed to chat completions request. |
| `LLM_TIMEOUT_MS` | `120000` | `analyze` | Timeout in milliseconds for LLM HTTP call. |
| `LLM_BOUNDED_REASONING` | `0` | `analyze` | Set to `1` to run fixed `evidence-auditor` and `decision-reviewer` passes after readiness succeeds; any incomplete/invalid step blocks final analysis. |
| `TRADINGVIEW_UI_SURFACES` | `forecast,news,documents,seasonals,community` | `tradingview:ui` | Comma-separated TradingView public symbol-page surfaces to capture. |
| `TRADINGVIEW_INITIAL_SETTLE_MS` | `8000` | TradingView | Initial page settle delay in milliseconds. |
| `TRADINGVIEW_DIRECT_SURFACE_SETTLE_MS` | `5000` | TradingView | Settle delay after direct surface navigation. |
| `TRADINGVIEW_DIRECT_SURFACE_TIMEOUT_MS` | `120000` | TradingView | Timeout for direct surface page capture. |
| `TRADINGVIEW_UI_CONFIRM_TIMEOUT_MS` | `10000` | TradingView | Timeout for confirming surface-specific visible content. |
| `TRADINGVIEW_RANGE_SETTLE_MS` | `3000` | TradingView | Settle delay after chart range changes. |
| `NSE_TIMEOUT_MS` | `30000` | All | Network timeout for NSE NextAPI requests. |
| `SOURCE_TIMEOUT_MS` | `45000` | All | Network timeout for external browser adapters. |
| `PLAYWRIGHT_CLI` | `npx playwright-cli` | Browser | Path/command to invoke Playwright CLI executable. |
| `MARKITDOWN_BIN` | `markitdown` | Ingestion | Path/command to invoke Microsoft MarkItDown executable. |
| `CONCALL_LIMIT` | `3` | `research` | Maximum earnings concall PDF transcripts to download. |
| `ANNUAL_REPORT_LIMIT` | `3` | `research` | Maximum annual report PDFs to download. |

---

### Optional bounded reasoning mode

Set `LLM_BOUNDED_REASONING=1` in `.env` before running `npm run analyze -- SYMBOL` to enable a fixed two-step review. The deterministic readiness gate must pass first. The runner supplies the contents of `analysis-prompt.txt` to both roles under a repository-contained path and input budget; the final analysis runs only if both structured results pass the existing harness. With the variable unset or `0`, the existing single-call analysis path is unchanged.

## TradingView public UI surfaces

The standalone surface command is `npm run tradingview:ui -- RELIANCE`.

It captures the configured public symbol-page surfaces: `forecast,news,documents,seasonals,community`.

Surface navigation is direct Playwright page navigation. The adapter verifies the exact TradingView host/path and surface-specific visible content before marking the visual evidence `ok`.
