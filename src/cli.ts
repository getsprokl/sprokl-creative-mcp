#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  buildAdBriefInputSchema,
  exportToSproklInputSchema,
  generateMarketingAnglesInputSchema,
  generateVideoHooksInputSchema,
  planCreativeVariationsInputSchema,
  reviewAdComplianceInputSchema,
  writeAdScriptInputSchema,
} from './schemas.js';
import { buildAdBrief } from './engines/brief.js';
import { generateMarketingAngles } from './engines/angles.js';
import { generateVideoHooks } from './engines/hooks.js';
import { writeAdScript } from './engines/script.js';
import { planCreativeVariations } from './engines/variations.js';
import { reviewAdCompliance } from './engines/compliance.js';
import { exportToSprokl } from './engines/export.js';
import { SERVER_VERSION } from './server.js';

function printHelp() {
  console.log(
    [
      `sprokl-creative v${SERVER_VERSION} — Ecommerce Video Ad Planning CLI (by Sprokl)`,
      '',
      'Usage:',
      '  sprokl-creative <command> --input <path-to-json> [options]',
      '',
      'Commands:',
      '  brief        Build a 5-line ad brief, word budget, and pacing plan',
      '  angles       Generate contrasting ecommerce marketing angles (--count 4)',
      '  hooks        Generate 0-3s short-form video hooks (--count 6)',
      '  script       Write a timestamped beat-by-beat ad script (--duration 22)',
      '  variations   Build a single-variable creative test matrix (--variants 6)',
      '  review       Audit a script for Meta/TikTok compliance risks (--script "..." or --input)',
      '  export       Export ready-to-paste brief and links for Sprokl (--workflow url_to_video)',
      '',
      'Examples:',
      '  sprokl-creative brief --input examples/product-input.json',
      '  sprokl-creative hooks --input examples/product-input.json --count 5',
      '  sprokl-creative review --script "Guaranteed overnight results to cure your acne!"',
      '',
      'MCP Server Mode:',
      '  npx -y sprokl-creative-mcp',
      '  Docs: https://getsprokl.com/mcp',
    ].join('\n'),
  );
}

function parseFlags(argv: string[]): Record<string, string | boolean> {
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      flags[key] = true;
    } else {
      flags[key] = next;
      i += 1;
    }
  }
  return flags;
}

function loadJsonInput(inputPath?: string | boolean): Record<string, unknown> {
  if (!inputPath || typeof inputPath !== 'string') {
    return {};
  }
  const resolved = path.resolve(process.cwd(), inputPath);
  const content = fs.readFileSync(resolved, 'utf8');
  return JSON.parse(content) as Record<string, unknown>;
}

function main() {
  const [command, ...rest] = process.argv.slice(2);

  if (!command || command === '--help' || command === '-h' || command === 'help') {
    printHelp();
    return;
  }

  if (command === '--version' || command === '-v') {
    console.log(SERVER_VERSION);
    return;
  }

  const flags = parseFlags(rest);
  const rawJson = loadJsonInput(flags.input);

  let result: unknown;

  switch (command) {
    case 'brief': {
      const parsed = buildAdBriefInputSchema.parse({
        ...rawJson,
        ...(flags.duration ? { durationSeconds: Number(flags.duration) } : {}),
        ...(flags.ratio ? { aspectRatio: flags.ratio } : {}),
      });
      result = buildAdBrief(parsed);
      break;
    }
    case 'angles': {
      const parsed = generateMarketingAnglesInputSchema.parse({
        ...rawJson,
        ...(flags.count ? { count: Number(flags.count) } : {}),
      });
      result = generateMarketingAngles(parsed);
      break;
    }
    case 'hooks': {
      const parsed = generateVideoHooksInputSchema.parse({
        ...rawJson,
        ...(flags.count ? { count: Number(flags.count) } : {}),
        ...(flags.angle ? { angleName: flags.angle } : {}),
      });
      result = generateVideoHooks(parsed);
      break;
    }
    case 'script': {
      const parsed = writeAdScriptInputSchema.parse({
        ...rawJson,
        ...(flags.duration ? { durationSeconds: Number(flags.duration) } : {}),
        ...(flags.angle ? { angleType: flags.angle } : {}),
        ...(flags.hook ? { selectedHook: flags.hook } : {}),
      });
      result = writeAdScript(parsed);
      break;
    }
    case 'variations': {
      const parsed = planCreativeVariationsInputSchema.parse({
        ...rawJson,
        ...(flags.variants ? { variantCount: Number(flags.variants) } : {}),
        ...(flags.variable ? { primaryVariable: flags.variable } : {}),
      });
      result = planCreativeVariations(parsed);
      break;
    }
    case 'review': {
      const parsed = reviewAdComplianceInputSchema.parse({
        ...rawJson,
        ...(typeof flags.script === 'string' ? { scriptText: flags.script } : {}),
        ...(typeof flags.category === 'string' ? { category: flags.category } : {}),
        ...(flags['before-after'] === true ? { hasBeforeAfterVisual: true } : {}),
      });
      result = reviewAdCompliance(parsed);
      break;
    }
    case 'export': {
      const parsed = exportToSproklInputSchema.parse({
        ...rawJson,
        ...(typeof flags.workflow === 'string' ? { workflow: flags.workflow } : {}),
        ...(typeof flags.ratio === 'string' ? { aspectRatio: flags.ratio } : {}),
      });
      result = exportToSprokl(parsed);
      break;
    }
    default: {
      console.error(`Unknown command: "${command}". Run "sprokl-creative --help" to see available commands.`);
      process.exit(1);
    }
  }

  console.log(JSON.stringify(result, null, 2));
}

try {
  main();
} catch (error) {
  console.error('Error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
}
