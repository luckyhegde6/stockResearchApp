import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { buildAnalysisReadiness } from '../src/lib/analysis-readiness.js';
import type { ResearchManifest } from '../src/types/research.js';

async function runRegressionSuite() {
  const fixtureDir = path.join(process.cwd(), 'fixtures', 'research', 'ITC');
  const tempParent = await mkdtemp(path.join(os.tmpdir(), 'stockresearch-readiness-'));
  const prevAllowPartial = process.env.ANALYSIS_ALLOW_PARTIAL;

  try {
    const cloneFixture = async (name: string) => {
      const dir = path.join(tempParent, name);
      await cp(fixtureDir, dir, { recursive: true });
      const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8')) as ResearchManifest;
      return { dir, manifest };
    };

    delete process.env.ANALYSIS_ALLOW_PARTIAL;

    // 1. Baseline fixture should be ready and deterministic.
    {
      const { dir, manifest } = await cloneFixture('baseline');
      const report = await buildAnalysisReadiness(dir, manifest);
      assert.equal(report.ready, true, 'baseline fixture must be ready');
      assert.equal(report.deterministic, true);
      assert.equal(report.llmUsed, false);
      assert.deepEqual(report.blockingReasons, []);
    }

    // 2. Advisory manifest gaps (BSE + annual report unavailable) must not block readiness.
    {
      const { dir, manifest } = await cloneFixture('advisory-gaps');
      manifest.dataGaps = [
        'BSE quote unavailable for symbol',
        'Annual report could not be downloaded from Screener',
      ];
      const report = await buildAnalysisReadiness(dir, manifest);
      assert.equal(report.ready, true, 'advisory manifest gaps must not block readiness');
      assert.deepEqual(report.blockingReasons, []);
      assert.equal(report.advisoryReasons.length >= 2, true);
    }

    // 3. Non-advisory manifest gaps must block readiness.
    {
      const { dir, manifest } = await cloneFixture('blocking-gap');
      manifest.dataGaps = ['NSE historical OHLCV series missing'];
      const report = await buildAnalysisReadiness(dir, manifest);
      assert.equal(report.ready, false, 'non-advisory manifest gap must block readiness');
      assert.ok(report.blockingReasons.includes('manifest-data-gaps'));
    }

    // 4. Non-actionable source warnings must not block; actionable warnings must block.
    {
      const { dir, manifest } = await cloneFixture('warnings');
      await writeFile(
        path.join(dir, 'source-health.json'),
        JSON.stringify({
          overall: { status: 'partial' },
          sources: {
            nse: { warningDetails: ['NSE API quote returned 403 Forbidden; fallback used'] },
            screener: { warningDetails: ['Screener concall 1: fetch failed (timeout)', 'Screener: no direct concall PDF links found'] },
            tijori: { warningDetails: ['Tijori latest concall fetch failed'] },
            news: { warningDetails: ['News TradingView News Flow pagination stopped after 10 items: cursor rejected'] },
            tv: { warningDetails: ['TradingView community UI surface screenshot could not be created'] },
          },
        }),
      );
      const nonBlocking = await buildAnalysisReadiness(dir, manifest);
      assert.equal(nonBlocking.ready, true, 'advisory/fallback warnings must not block readiness');
      assert.deepEqual(nonBlocking.actionableWarnings, []);

      await writeFile(
        path.join(dir, 'source-health.json'),
        JSON.stringify({
          overall: { status: 'degraded' },
          sources: {
            nse: { warningDetails: ['NSE master symbol resolution mismatch'] },
          },
        }),
      );
      const blocking = await buildAnalysisReadiness(dir, manifest);
      assert.equal(blocking.ready, false, 'actionable source warning must block readiness');
      assert.ok(blocking.blockingReasons.includes('actionable-source-warnings'));
      assert.deepEqual(blocking.actionableWarnings, ['NSE master symbol resolution mismatch']);
    }

    // 5. Zero-byte required file must block; missing optional markdown files are advisory only.
    {
      const { dir, manifest } = await cloneFixture('files');
      await rm(path.join(dir, 'markdown', 'ALL_EVIDENCE.md'), { force: true });
      const missingAdvisory = await buildAnalysisReadiness(dir, manifest);
      assert.equal(missingAdvisory.ready, true, 'missing optional markdown files must not block readiness');
      assert.ok(missingAdvisory.advisoryReasons.includes('optional-markdown-aggregate-files-missing'));

      await writeFile(path.join(dir, 'analysis-prompt.txt'), '');
      const emptyRequired = await buildAnalysisReadiness(dir, manifest);
      assert.equal(emptyRequired.ready, false, '0-byte required file must block readiness');
      assert.ok(emptyRequired.blockingReasons.includes('missing-required-files'));
      assert.ok(emptyRequired.missingFiles.includes('analysis-prompt.txt'));
    }

    // 6. Alternative file groups: missing all options in a group blocks with group id.
    {
      const { dir, manifest } = await cloneFixture('alt-group');
      await rm(path.join(dir, 'raw', 'tijori', 'financial-context.json'), { force: true });
      await rm(path.join(dir, 'normalized', 'tijori-context.json'), { force: true });
      const missingGroup = await buildAnalysisReadiness(dir, manifest);
      assert.equal(missingGroup.ready, false, 'missing all alternatives in tijori-source must block');
      assert.ok(missingGroup.missingFiles.includes('tijori-source'));
    }

    // 7. Quality partial with coreCompleteness.missing === 0 does not block; missing > 0 blocks.
    {
      const { dir, manifest } = await cloneFixture('quality');
      await writeFile(
        path.join(dir, 'evidence-quality.json'),
        JSON.stringify({ status: 'partial', summary: { missing: 0 }, coreCompleteness: { missing: 0 } }),
      );
      const advisoryPartial = await buildAnalysisReadiness(dir, manifest);
      assert.equal(advisoryPartial.ready, true, 'partial quality with 0 core missing must not block');

      await writeFile(
        path.join(dir, 'evidence-quality.json'),
        JSON.stringify({ status: 'partial', summary: { missing: 2 }, coreCompleteness: { missing: 2 } }),
      );
      const blockingPartial = await buildAnalysisReadiness(dir, manifest);
      assert.equal(blockingPartial.ready, false, 'coreCompleteness.missing > 0 must block');
      assert.ok(blockingPartial.blockingReasons.includes('evidence-quality-partial'));
    }

    // 8. Empty evidence contract blocks even when ANALYSIS_ALLOW_PARTIAL=true.
    {
      const { dir, manifest } = await cloneFixture('empty-contract');
      process.env.ANALYSIS_ALLOW_PARTIAL = 'true';
      await writeFile(
        path.join(dir, 'evidence-contract.json'),
        JSON.stringify({ summary: { factCount: 0, calculatedMetricCount: 0, sourceEvidenceCount: 0 } }),
      );
      const emptyContract = await buildAnalysisReadiness(dir, manifest);
      assert.equal(emptyContract.ready, false, 'empty evidence contract must block even with ANALYSIS_ALLOW_PARTIAL=true');
      assert.ok(emptyContract.blockingReasons.includes('empty-evidence-contract'));
    }

    console.log(JSON.stringify({ ok: true, suites: 8 }, null, 2));
  } finally {
    if (prevAllowPartial === undefined) {
      delete process.env.ANALYSIS_ALLOW_PARTIAL;
    } else {
      process.env.ANALYSIS_ALLOW_PARTIAL = prevAllowPartial;
    }
    await rm(tempParent, { recursive: true, force: true });
  }
}

const ticker = process.argv[2]?.trim().toUpperCase();

if (!ticker) {
  await runRegressionSuite();
} else {
  if (!/^[A-Z0-9._-]+$/.test(ticker)) {
    throw new Error('Ticker may contain only letters, numbers, dot, underscore, and hyphen.');
  }

  const researchDir = path.join(process.cwd(), 'research', ticker);
  const manifestPath = path.join(researchDir, 'manifest.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as ResearchManifest;
  const report = await buildAnalysisReadiness(researchDir, manifest);

  console.log(JSON.stringify(report, null, 2));
  if (!report.ready) process.exitCode = 1;
}
