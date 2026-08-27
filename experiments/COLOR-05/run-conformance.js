'use strict';

const fs = require('fs');
const path = require('path');
const { deriveGraph, dotted, sha256 } = require('./derive-lib');

const here = __dirname;
const fixturePath = path.join(here, 'fixture.html');
const policyPath = path.join(here, 'conformance-policy.json');
const receiptPath = path.join(here, 'conformance-receipt.json');

function embedded(source, id) {
  const expression = new RegExp(`<script[^>]+id=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`);
  const match = expression.exec(source);
  if (!match) throw new Error(`missing embedded fixture block: ${id}`);
  return match[1].replace(/^\n/, '').replace(/\n\s*$/, '');
}

function matchesExpected(actual, expected) {
  for (const [key, wanted] of Object.entries(expected)) {
    if (key.endsWith('_pattern')) {
      const actualKey = key.slice(0, -8);
      const expression = new RegExp(`^${wanted.split('*').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
      if (!expression.test(String(actual[actualKey]))) return false;
    } else if (actual[key] !== wanted) return false;
  }
  return true;
}

function conciseEdge(edge) {
  return {
    kind: edge.kind,
    variant: edge.variant || null,
    a: edge.a,
    b: edge.b,
    site: edge.site,
    binding: edge.binding,
    threshold_key: edge.threshold_key,
  };
}

async function main() {
  const fixtureSource = fs.readFileSync(fixturePath, 'utf8');
  const cssText = embedded(fixtureSource, 'fixture-injected-css');
  const manifest = JSON.parse(embedded(fixtureSource, 'fixture-manifest'));
  const policy = JSON.parse(fs.readFileSync(policyPath, 'utf8'));
  const thresholds = JSON.parse(fs.readFileSync(path.resolve(here, policy.threshold_source), 'utf8'));
  const startedAt = new Date().toISOString();
  let priorAttempts = [];
  if (fs.existsSync(receiptPath)) {
    try { priorAttempts = JSON.parse(fs.readFileSync(receiptPath, 'utf8')).development_attempts || []; } catch { priorAttempts = []; }
  }

  let graph = null;
  const checks = [];
  const check = (name, passed, detail = null) => checks.push({ name, passed: !!passed, detail });
  let fatal = null;
  try {
    ({ graph } = await deriveGraph({
      htmlPath: fixturePath,
      roles: manifest.roles,
      cssText,
      policyPath,
    }));

    check('page has no runtime errors', graph.page_errors.length === 0, graph.page_errors);
    check('Chrome version provenance is present', typeof graph.runtime.chrome_version === 'string'
      && graph.runtime.chrome_version.length > 0, graph.runtime.chrome_version);
    check('Chrome executable path provenance is present', typeof graph.runtime.chrome_executable_path === 'string'
      && path.isAbsolute(graph.runtime.chrome_executable_path)
      && graph.runtime.chrome_executable_path.length > 0, graph.runtime.chrome_executable_path);
    check('Chrome executable SHA-256 is present and 64 hex characters',
      typeof graph.runtime.chrome_executable_sha256 === 'string'
      && /^[0-9a-f]{64}$/.test(graph.runtime.chrome_executable_sha256),
    graph.runtime.chrome_executable_sha256);
    check('repeat screenshots are byte-identical', graph.capture_repeat.screenshots_byte_identical, graph.capture_repeat);
    check('repeat count comes from threshold source', graph.capture_repeat.required_replicates
      === dotted(thresholds, 'instrument.capture_replicates'),
      { source: graph.policy.threshold_source, observed: graph.capture_repeat.required_replicates });
    check('threshold source is COLOR-03 directly', policy.threshold_source === '../COLOR-03/thresholds.json'
      && graph.policy.threshold_source.endsWith('/COLOR-03/thresholds.json'), graph.policy.threshold_source);
    check('text and mark support share the existing dotted text-support key',
      graph.policy.pixel_support.text_threshold_key === 'instrument.text_probe_minimum_pixel_support'
      && graph.policy.pixel_support.mark_threshold_key === graph.policy.pixel_support.text_threshold_key
      && graph.policy.pixel_support.shared_existing_threshold === true,
    graph.policy.pixel_support);
    check('requested CSS fingerprint is exact', graph.requested_css.sha256 === sha256(cssText), graph.requested_css.sha256);
    check('requested CSS byte length is exact', graph.requested_css.byte_length === Buffer.byteLength(cssText), graph.requested_css.byte_length);
    check('every requested role token resolved', manifest.roles.every((role) => graph.requested_css.tokens[role].parsed),
      manifest.roles.filter((role) => !graph.requested_css.tokens[role].parsed));
    check('requested alpha identities are preserved', ['scrim', 'alpha-panel'].every((role) => graph.requested_css.tokens[role].parsed.a < 1),
      ['scrim', 'alpha-panel'].map((role) => graph.requested_css.tokens[role]));
    check('sentinels are unique', graph.identity.unique_verified === true, graph.identity);
    check('sentinels are free of two-colour aliases', graph.identity.two_colour_alias_free_verified === true, graph.identity.salt);
    check('requested token alpha values are enumerated by role',
      Object.keys(graph.identity.alpha_composite_alias_check.requested_alpha_by_role).length === manifest.roles.length
      && graph.identity.alpha_composite_alias_check.requested_alpha_values.length > 1,
    graph.identity.alpha_composite_alias_check.requested_alpha_values);
    check('two-layer alpha composites do not alias a different sentinel',
      graph.identity.alpha_composite_alias_check.two_layer.alias_free_verified === true
      && graph.identity.alpha_composite_alias_check.two_layer.aliases.length === 0,
    graph.identity.alpha_composite_alias_check.two_layer);
    check('three-layer alpha composites do not alias a different sentinel',
      graph.identity.alpha_composite_alias_check.three_layer.alias_free_verified === true
      && graph.identity.alpha_composite_alias_check.three_layer.aliases.length === 0,
    graph.identity.alpha_composite_alias_check.three_layer);
    check('actual exact-pixel map is injective', graph.exact_pixel_map.injective_verified_on_actual_capture === true,
      graph.exact_pixel_map.observed_role_count);
    check('DOM and pixel witnesses are separate collections',
      Array.isArray(graph.witnesses.dom) && Array.isArray(graph.witnesses.pixel)
      && graph.witnesses.dom.length > 0 && graph.witnesses.pixel.length > 0,
      { dom: graph.witnesses.dom.length, pixel: graph.witnesses.pixel.length });
    check('semantic edges are separate from witnesses', Array.isArray(graph.semantic_edges)
      && graph.semantic_edges.every((edge) => edge.semantic_witness), graph.semantic_edges.length);
    check('no aggregate score is produced', graph.aggregate_score === null, graph.aggregate_score);

    const matchedRequired = [];
    for (const expected of manifest.required_edges) {
      const matches = graph.edges.filter((edge) => matchesExpected(edge, expected));
      check(`required edge ${JSON.stringify(expected)}`, matches.length === 1, matches.map(conciseEdge));
      if (matches.length === 1) matchedRequired.push(matches[0]);
    }
    for (const expected of manifest.required_exclusions) {
      const matches = graph.exclusions.filter((entry) => matchesExpected(entry, expected));
      check(`required exclusion ${JSON.stringify(expected)}`, matches.length === 1, matches);
    }
    for (const forbidden of manifest.forbidden_edges) {
      const matches = graph.edges.filter((edge) => matchesExpected(edge, forbidden));
      check(`forbidden edge absent ${JSON.stringify(forbidden)}`, matches.length === 0, matches.map(conciseEdge));
    }

    const expectedBindingKeys = new Set(matchedRequired.filter((edge) => edge.binding).map((edge) => [
      edge.kind, edge.variant || '', edge.a, edge.b, edge.site,
    ].join('|')));
    const unexpectedBindingEdges = graph.edges.filter((edge) => edge.binding && !expectedBindingKeys.has([
      edge.kind, edge.variant || '', edge.a, edge.b, edge.site,
    ].join('|'))).map(conciseEdge);
    check('unexpected binding edges are reported and absent', unexpectedBindingEdges.length === 0, unexpectedBindingEdges);

    const textEdges = graph.edges.filter((edge) => edge.kind === 'text' && ['inline-normal', 'inline-large'].includes(edge.site));
    check('large text is distinguished per site', textEdges.length === 2
      && textEdges.find((edge) => edge.site === 'inline-normal').large_text === false
      && textEdges.find((edge) => edge.site === 'inline-large').large_text === true
      && textEdges[0].threshold_key !== textEdges[1].threshold_key,
    textEdges.map(conciseEdge));
    const seriesEdges = graph.edges.filter((edge) => edge.kind === 'series_distinction');
    check('direct three-mark series yields all pairwise distinctions',
      seriesEdges.filter((edge) => edge.site === 'fixture-series').length === 3,
      seriesEdges.filter((edge) => edge.site === 'fixture-series').map(conciseEdge));
    check('series distinction is normal-vision OKLab diagnostic only', seriesEdges.length > 0
      && seriesEdges.every((edge) => edge.binding === false && edge.measure === 'oklab_distance'
        && edge.threshold_key === null
        && edge.reference_threshold_key === 'engineering.series_pairwise_oklab_normal_minimum'),
    seriesEdges.map(conciseEdge));
    check('series policy reserves CVD and redundant cues for separate evaluation',
      policy.kinds.series_distinction.note.includes('CVD') && policy.kinds.series_distinction.note.includes('separately'),
    policy.kinds.series_distinction.note);
    const rawSeries = graph.semantic_edges.filter((edge) => edge.kind === 'series_distinction');
    check('direct series annotation remains supported', rawSeries.some((edge) => edge.site === 'fixture-series'
      && edge.semantic_witness.annotation_sources.every((source) => source === 'direct')),
    rawSeries.filter((edge) => edge.site === 'fixture-series'));
    check('nearest-ancestor series annotation is inherited', rawSeries.some((edge) => edge.site === 'inherited-series'
      && edge.semantic_witness.annotation_sources.every((source) => source === 'nearest_ancestor')),
    rawSeries.filter((edge) => edge.site === 'inherited-series'));
    const textPairs = graph.edges.filter((edge) => edge.kind === 'text_pair');
    const unadorned = textPairs.find((edge) => edge.site === 'inline-colour-only');
    const adorned = textPairs.find((edge) => edge.site === 'decorated-colour-pair');
    check('unadorned inline text pair remains colour-only and binding', !!unadorned
      && unadorned.color_only === true && unadorned.binding === true
      && unadorned.non_colour_cue.present === false, unadorned || null);
    check('rendered non-colour text cue makes pair non-binding', !!adorned
      && adorned.color_only === false && adorned.binding === false
      && adorned.non_colour_cue.present === true
      && adorned.non_colour_cue.differences.includes('decoration_line'), adorned || null);
    check('alpha backdrop resolves from actual pixels', graph.edges.some((edge) => edge.site === 'alpha-text'
      && edge.kind === 'text' && edge.b.startsWith('composite:') && edge.pixel_witness),
    graph.edges.filter((edge) => edge.site === 'alpha-text').map(conciseEdge));
  } catch (error) {
    fatal = error.stack || String(error);
    check('derivation completed', false, fatal);
  }

  const failed = checks.filter((entry) => !entry.passed);
  const unexpected = checks.find((entry) => entry.name === 'unexpected binding edges are reported and absent');
  const attempt = {
    attempt: priorAttempts.length + 1,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
    passed: failed.length === 0,
    checks_total: checks.length,
    checks_passed: checks.length - failed.length,
    failed_checks: failed.map((entry) => ({ name: entry.name, detail: entry.detail })),
  };
  const attempts = [...priorAttempts, attempt];
  let consecutivePassRuns = 0;
  for (let index = attempts.length - 1; index >= 0 && attempts[index].passed; index -= 1) consecutivePassRuns += 1;
  const receipt = {
    schema_version: 1,
    command: 'node experiments/COLOR-05/run-conformance.js',
    status: failed.length === 0 ? 'pass' : 'fail',
    development_attempts: attempts,
    consecutive_pass_runs: consecutivePassRuns,
    test_counts: {
      checks_total: checks.length,
      checks_passed: checks.length - failed.length,
      checks_failed: failed.length,
      required_edges: manifest.required_edges.length,
      required_exclusions: manifest.required_exclusions.length,
      forbidden_edges: manifest.forbidden_edges.length,
      derived_edges: graph ? graph.edges.length : null,
      derived_binding_edges: graph ? graph.edges.filter((edge) => edge.binding).length : null,
      semantic_edges: graph ? graph.semantic_edges.length : null,
      dom_witnesses: graph ? graph.witnesses.dom.length : null,
      pixel_witnesses: graph ? graph.witnesses.pixel.length : null,
    },
    unexpected_binding_edges: unexpected ? unexpected.detail : null,
    runtime: graph ? graph.runtime : null,
    identity: graph ? {
      salt: graph.identity.salt,
      role_count: graph.identity.role_count,
      unique_verified: graph.identity.unique_verified,
      two_colour_alias_free_verified: graph.identity.two_colour_alias_free_verified,
      alpha_composite_alias_check: graph.identity.alpha_composite_alias_check,
      actual_exact_pixel_map_injective: graph.exact_pixel_map.injective_verified_on_actual_capture,
      observed_exact_roles: graph.exact_pixel_map.observed_role_count,
    } : null,
    requested_css: graph ? {
      sha256: graph.requested_css.sha256,
      byte_length: graph.requested_css.byte_length,
    } : null,
    capture_floor: graph ? graph.capture_repeat : null,
    inputs_sha256: {
      fixture_html: sha256(fs.readFileSync(fixturePath)),
      derive_lib_js: sha256(fs.readFileSync(path.join(here, 'derive-lib.js'))),
      conformance_policy_json: sha256(fs.readFileSync(policyPath)),
      threshold_source_json: graph ? graph.policy.threshold_source_sha256 : null,
      runner_js: sha256(fs.readFileSync(__filename)),
    },
    evidence_shape: graph ? {
      dom_and_pixel_witnesses_separate: true,
      semantic_edges_separate: true,
      aggregate_score: graph.aggregate_score,
    } : null,
    policy_semantics: graph ? {
      threshold_source: graph.policy.threshold_source,
      pixel_support: graph.policy.pixel_support,
      text_pair_binding: policy.kinds.text_pair.binding,
      series_distinction: policy.kinds.series_distinction,
    } : null,
    limitations: [
      'Text-node pairing covers consecutive differently coloured nodes on the same rendered line. Non-colour cue detection is limited to rendered text-decoration line/style and font-style differences; interaction-only and author-intent cues require separate evaluation.',
      'Series distinction requires direct or nearest-ancestor data-color-series grouping because visual proximity alone cannot establish shared data semantics.',
      'Series distinction reports normal-vision OKLab separation as a diagnostic; CVD simulation and redundant non-colour cues require separate evaluation.',
      'Pixel adjacency is exact-sentinel four-neighbour evidence; antialiased and composited boundary pixels remain unlabelled rather than guessed.',
      'Large-text classification uses rendered CSS font size and weight; variable-font optical characteristics are outside the WCAG CSS-pixel rule.',
      'The deriver handles local HTML and injected CSS at one declared viewport; responsive states require separate invocations.',
    ],
  };
  fs.writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);

  if (failed.length) {
    console.error(`COLOR-05 conformance failed: ${failed.length}/${checks.length} checks failed`);
    for (const failure of failed) console.error(`- ${failure.name}: ${JSON.stringify(failure.detail)}`);
    process.exitCode = 1;
  } else {
    console.log(`COLOR-05 conformance passed: ${checks.length}/${checks.length} checks; ${manifest.required_edges.length} required edges; ${manifest.required_exclusions.length} exclusions`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
