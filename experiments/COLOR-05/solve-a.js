'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const armPath = path.join(here, 'arm-g.css');
const receiptPath = path.join(here, 'train-receipt.json');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const round = (value) => Number(value.toFixed(12));

const inputNames = {
  pre: 'experiments/COLOR-05/pre-run-lock.json',
  graph: 'experiments/COLOR-05/graph-a.json',
  system: 'experiments/COLOR-03/system.json',
  roles: 'experiments/COLOR-03/role-spec-v1-resolved.json',
  css: 'experiments/COLOR-03/arm-b.css',
  thresholds: 'experiments/COLOR-03/thresholds.json',
};
const accessed = [];
function input(name, json = true) {
  const relative = inputNames[name];
  if (!relative) throw new Error(`non-allowlisted solver input label: ${name}`);
  const absolute = path.join(root, relative);
  const bytes = fs.readFileSync(absolute);
  accessed.push({ file: relative, sha256: sha256(bytes) });
  return json ? JSON.parse(bytes) : bytes.toString('utf8');
}

function dotted(value, key) {
  let cursor = value;
  for (const part of key.split('.')) cursor = cursor[part];
  return cursor;
}

function parseColour(value) {
  const text = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(text)) {
    return { r: parseInt(text.slice(1, 3), 16), g: parseInt(text.slice(3, 5), 16), b: parseInt(text.slice(5, 7), 16), a: 1 };
  }
  const match = /^rgba?\(([^)]+)\)$/.exec(text);
  if (!match) throw new Error(`unsupported CSS colour: ${value}`);
  const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
}

function rgbHex(colour) {
  return `#${[colour.r, colour.g, colour.b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
}

function linear(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(colour) {
  return 0.2126 * linear(colour.r) + 0.7152 * linear(colour.g) + 0.0722 * linear(colour.b);
}

function contrast(left, right) {
  const a = luminance(left);
  const b = luminance(right);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function oklab(colour) {
  const r = linear(colour.r);
  const g = linear(colour.g);
  const b = linear(colour.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function distance(left, right) {
  const a = oklab(left);
  const b = oklab(right);
  return Math.sqrt(a.reduce((sum, value, index) => sum + (value - b[index]) ** 2, 0));
}

function cssTokens(css) {
  const tokens = {};
  const pattern = /--color-([a-z0-9-]+):\s*([^;]+);/g;
  let match;
  while ((match = pattern.exec(css))) tokens[match[1]] = match[2].trim();
  return tokens;
}

function rgbaKey(value) {
  const colour = parseColour(value);
  return `${Math.round(colour.r)},${Math.round(colour.g)},${Math.round(colour.b)},${round(colour.a)}`;
}

function equivalenceClasses(tokens) {
  const groups = new Map();
  for (const [role, value] of Object.entries(tokens)) {
    const key = rgbaKey(value);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(role);
  }
  return Array.from(groups.entries())
    .map(([rgba, roles]) => ({ rgba, roles: roles.sort() }))
    .sort((left, right) => left.rgba.localeCompare(right.rgba));
}

function collisions(tokens, pairs) {
  return pairs.filter(([left, right]) => rgbaKey(tokens[left]) === rgbaKey(tokens[right]));
}

function normalizedConstraints(graph, roleNames, mutable) {
  const kinds = new Set(['text', 'text_pair', 'graphic_fill', 'graphic_stroke', 'border', 'outline']);
  const names = new Set(roleNames);
  const grouped = new Map();
  for (const edge of graph.edges) {
    if (!edge.binding || !kinds.has(edge.kind) || !names.has(edge.a) || !names.has(edge.b)) continue;
    let endpoint = edge.a;
    if (edge.kind === 'text_pair' && (edge.a === 'link' || edge.b === 'link')) endpoint = 'link';
    if (!mutable.has(endpoint)) continue;
    const against = endpoint === edge.a ? edge.b : edge.a;
    const pair = [edge.a, edge.b].sort();
    const key = `${edge.kind}|${pair[0]}|${pair[1]}`;
    const current = grouped.get(key);
    if (!current || edge.threshold_value > current.threshold) {
      grouped.set(key, {
        key,
        kind: edge.kind,
        endpoint,
        against,
        threshold_key: edge.threshold_key,
        threshold: edge.threshold_value,
      });
    }
  }
  return Array.from(grouped.values()).sort((left, right) => left.key.localeCompare(right.key));
}

function compareScore(left, right) {
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] < right[index]) return -1;
    if (left[index] > right[index]) return 1;
  }
  return 0;
}

function replaceTokens(css, choices) {
  let output = css.replace(/--color-([a-z0-9-]+):\s*([^;]+);/g, (whole, role) => (
    choices[role] ? `--color-${role}: ${choices[role]};` : whole
  ));
  if (choices['text-primary']) {
    const colour = parseColour(choices['text-primary']);
    output = output.replace(/--rgb-text-primary:\s*[^;]+;/, `--rgb-text-primary: ${colour.r}, ${colour.g}, ${colour.b};`);
  }
  return `/* COLOR-05 arm G: deterministic graph-A solver over COLOR-03 ramp steps. */\n${output}`;
}

function graphEdgeCollisions(graph, tokens) {
  const names = new Set(Object.keys(tokens));
  const found = new Map();
  for (const edge of graph.edges) {
    if (!edge.binding || !names.has(edge.a) || !names.has(edge.b)) continue;
    if (rgbaKey(tokens[edge.a]) !== rgbaKey(tokens[edge.b])) continue;
    const pair = [edge.a, edge.b].sort();
    found.set(`${edge.kind}|${pair.join('|')}`, { kind: edge.kind, roles: pair });
  }
  return Array.from(found.values());
}

function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze-inputs.js'), '--check'], { stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(here, 'freeze-run.js'), '--check'], { stdio: 'inherit' });
  if (fs.existsSync(armPath) || fs.existsSync(receiptPath)) throw new Error('training outputs already exist; solver is one-shot');

  const pre = input('pre');
  const graph = input('graph');
  const system = input('system');
  const roleSpec = input('roles');
  const baselineCss = input('css', false);
  const thresholds = input('thresholds');
  const source = fs.readFileSync(__filename);

  if (pre.phase !== 'pre-training-lock') throw new Error('invalid pre-training lock');
  for (const item of accessed.filter((entry) => pre.frozen_files_sha256[entry.file])) {
    if (pre.frozen_files_sha256[item.file] !== item.sha256) throw new Error(`frozen input drift: ${item.file}`);
  }
  if (graph.requested_css.sha256 !== sha256(Buffer.from(baselineCss))) throw new Error('graph A was not derived with baseline CSS');
  if (!graph.capture_repeat.screenshots_byte_identical || graph.page_errors.length) throw new Error('graph A capture is not valid');
  if (system.role_count !== system.roles.length || graph.identity.role_count !== system.role_count) throw new Error('role count mismatch');
  for (const edge of graph.edges.filter((item) => item.threshold_key)) {
    if (edge.threshold_value !== dotted(thresholds, edge.threshold_key)) throw new Error(`threshold mismatch: ${edge.threshold_key}`);
  }

  const mutableRoles = [
    'text-primary', 'text-secondary', 'text-on-action', 'success-text', 'warning-text',
    'danger-text', 'link', 'border-subtle', 'border-strong', 'focus', 'success-solid',
    'warning-solid', 'danger-solid', 'tab-active-indicator', 'series-1', 'series-2', 'series-3',
  ];
  const mutable = new Set(mutableRoles);
  const familyByRole = Object.fromEntries(roleSpec.roles.map((entry) => [entry.role, entry.family]));
  const requiredPairs = roleSpec.required_distinct_pairs;
  const baselineTokens = cssTokens(baselineCss);
  const constraints = normalizedConstraints(graph, system.roles, mutable);
  const byRole = new Map(mutableRoles.map((role) => [role, []]));
  for (const constraint of constraints) byRole.get(constraint.endpoint).push(constraint);

  const selected = {};
  const roleResults = [];
  for (const role of mutableRoles) {
    const family = familyByRole[role];
    const ramp = system.ramps[family];
    if (!family || !ramp) throw new Error(`missing ramp family for ${role}`);
    const baseline = parseColour(baselineTokens[role]);
    const candidateResults = ramp.map((candidate) => {
      const colour = parseColour(candidate.hex);
      const checks = byRole.get(role).map((constraint) => {
        const value = contrast(colour, parseColour(baselineTokens[constraint.against]));
        return {
          ...constraint,
          against_hex: rgbHex(parseColour(baselineTokens[constraint.against])),
          value,
          passed: value >= constraint.threshold,
          normalized_deficit: Math.max(0, constraint.threshold - value) / constraint.threshold,
        };
      });
      const trial = { ...baselineTokens, [role]: candidate.hex };
      const score = [
        checks.filter((check) => !check.passed).length,
        checks.reduce((sum, check) => sum + check.normalized_deficit, 0),
        collisions(trial, requiredPairs).length,
        distance(colour, baseline),
        candidate.step,
      ];
      return { step: candidate.step, hex: candidate.hex, score, checks };
    });
    candidateResults.sort((left, right) => compareScore(left.score, right.score));
    const best = candidateResults[0];
    selected[role] = best.hex;
    roleResults.push({
      role,
      family,
      baseline: baselineTokens[role],
      selected_step: best.step,
      selected_hex: best.hex,
      constraint_count: best.checks.length,
      unsolved: best.score[0] > 0,
      objective: {
        failed_constraints: best.score[0],
        summed_normalized_deficit: round(best.score[1]),
        required_distinct_collisions: best.score[2],
        oklab_distance_from_baseline: round(best.score[3]),
        ramp_step: best.score[4],
      },
      constraints: best.checks.map((check) => ({
        ...check,
        value: round(check.value),
        normalized_deficit: round(check.normalized_deficit),
      })),
    });
  }

  const finalTokens = { ...baselineTokens, ...selected };
  const armCss = replaceTokens(baselineCss, selected);
  fs.writeFileSync(armPath, armCss);

  const baselineClasses = equivalenceClasses(baselineTokens);
  const finalClasses = equivalenceClasses(finalTokens);
  const baselineRequired = collisions(baselineTokens, requiredPairs);
  const finalRequired = collisions(finalTokens, requiredPairs);
  const receipt = {
    schema_version: 1,
    phase: 'arm-g-frozen-before-holdout',
    command: 'node experiments/COLOR-05/solve-a.js',
    solver_sha256: sha256(source),
    inputs: accessed,
    graph_a_sha256: sha256(fs.readFileSync(path.join(here, 'graph-a.json'))),
    arm_g_sha256: sha256(Buffer.from(armCss)),
    solver_accessed_only_allowlisted_inputs: true,
    normalized_training_constraints: constraints.length,
    roles: roleResults,
    unsolved_roles: roleResults.filter((role) => role.unsolved).map((role) => role.role),
    capacity: {
      baseline: {
        role_count: Object.keys(baselineTokens).length,
        distinct_rgba_declarations: baselineClasses.length,
        equivalence_classes: baselineClasses,
        required_distinct_collisions: baselineRequired,
        graph_edge_collisions: graphEdgeCollisions(graph, baselineTokens),
      },
      g: {
        role_count: Object.keys(finalTokens).length,
        distinct_rgba_declarations: finalClasses.length,
        equivalence_classes: finalClasses,
        required_distinct_collisions: finalRequired,
        graph_edge_collisions: graphEdgeCollisions(graph, finalTokens),
      },
      guards: {
        role_count_identical: Object.keys(finalTokens).length === Object.keys(baselineTokens).length,
        required_distinct_collisions_not_increased: finalRequired.length <= baselineRequired.length,
        distinct_rgba_declarations_not_decreased: finalClasses.length >= baselineClasses.length,
      },
    },
    aggregate_score: null,
    note: 'All edge backdrops use baseline arm B tokens, including roles mutable at another endpoint.',
  };
  fs.writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);
  console.log(`COLOR-05 arm G frozen: ${roleResults.filter((role) => role.unsolved).length} unsolved roles, ${constraints.length} normalized constraints`);
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
