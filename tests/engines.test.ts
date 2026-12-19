import { describe, expect, it } from 'vitest';
import {
  buildAdBriefInputSchema,
  exportToSproklInputSchema,
  generateMarketingAnglesInputSchema,
  generateVideoHooksInputSchema,
  planCreativeVariationsInputSchema,
  reviewAdComplianceInputSchema,
  writeAdScriptInputSchema,
} from '../src/schemas.js';
import { buildAdBrief } from '../src/engines/brief.js';
import { generateMarketingAngles } from '../src/engines/angles.js';
import { generateVideoHooks } from '../src/engines/hooks.js';
import { writeAdScript } from '../src/engines/script.js';
import { planCreativeVariations } from '../src/engines/variations.js';
import { reviewAdCompliance } from '../src/engines/compliance.js';
import { exportToSprokl } from '../src/engines/export.js';

const BASE_PRODUCT = {
  productName: 'HydraLoom 40oz Tumbler',
  productUrl: 'https://example.com/products/hydraloom-40oz',
  category: 'insulated drinkware',
  sellingPoints: [
    'Double-wall vacuum insulation keeps ice solid all workday',
    'Tapered base fits standard car cup holders',
    'Sweat-free exterior protects desk notebooks',
  ],
  targetAudience: 'commuters and desk workers tired of lukewarm water',
  painPoint: 'melting ice by 11 AM and tumblers tipping in car cup holders',
  proofPoints: ['Tapered base sliding cleanly into a car cup holder'],
  offer: 'Free shipping over $50',
  pricePoint: '$38',
  platform: 'tiktok' as const,
};

describe('sprokl-creative-mcp planning engines', () => {
  it('builds a structured 5-line ad brief with word budget and pacing', () => {
    const parsed = buildAdBriefInputSchema.parse({
      ...BASE_PRODUCT,
      durationSeconds: 24,
      aspectRatio: '9:16',
    });
    const brief = buildAdBrief(parsed);

    expect(brief.meta.tool).toBe('build_ad_brief');
    expect(brief.fiveLineBrief.promise).toContain('HydraLoom 40oz Tumbler');
    expect(brief.messagingPillars).toHaveLength(3);
    expect(brief.productionSpecs.wordBudget.targetWords).toBe(60);
    expect(brief.recommendedNextTool.tool).toBe('generate_marketing_angles');
  });

  it('generates requested number of distinct marketing angles respecting focusTypes', () => {
    const parsed = generateMarketingAnglesInputSchema.parse({
      ...BASE_PRODUCT,
      count: 3,
      focusTypes: ['comparison', 'social_proof'],
    });
    const result = generateMarketingAngles(parsed);

    expect(result.angles).toHaveLength(3);
    expect(result.angles[0].angleType).toBe('comparison');
    expect(result.angles[1].angleType).toBe('social_proof');
    expect(new Set(result.angles.map((a) => a.angleType)).size).toBe(3);
  });

  it('generates requested number of 0-3s video hooks with spoken, visual, and on-screen text', () => {
    const parsed = generateVideoHooksInputSchema.parse({
      ...BASE_PRODUCT,
      count: 7,
    });
    const result = generateVideoHooks(parsed);

    expect(result.hooks).toHaveLength(7);
    for (const hook of result.hooks) {
      expect(hook.spokenHook.length).toBeGreaterThan(10);
      expect(hook.visualHook.length).toBeGreaterThan(10);
      expect(hook.onScreenText.length).toBeGreaterThan(3);
    }
  });

  it('writes a timestamped 5-beat script honoring custom selectedHook and duration', () => {
    const parsed = writeAdScriptInputSchema.parse({
      ...BASE_PRODUCT,
      durationSeconds: 22,
      selectedHook: 'Your cup is the reason your ice melts before lunch.',
    });
    const result = writeAdScript(parsed);

    expect(result.beats).toHaveLength(5);
    expect(result.beats[0].spoken).toBe('Your cup is the reason your ice melts before lunch.');
    expect(result.beats[0].timeRange.startsWith('0-')).toBe(true);
    expect(result.beats[4].timeRange.endsWith('-22s')).toBe(true);
    expect(result.meta.estimatedSpokenWords).toBeGreaterThan(30);
  });

  it('builds a disciplined creative variation matrix with 1 control and N-1 challengers', () => {
    const parsed = planCreativeVariationsInputSchema.parse({
      ...BASE_PRODUCT,
      variantCount: 6,
      primaryVariable: 'hook',
    });
    const result = planCreativeVariations(parsed);

    expect(result.matrix).toHaveLength(6);
    expect(result.matrix[0].role).toBe('control');
    expect(result.matrix.slice(1).every((row) => row.role === 'challenger')).toBe(true);
    expect(result.matrix[1].changedVariable).toBe('0-3s Hook Only');
  });

  it('flags high-risk Meta/TikTok compliance violations and passes clean product scripts', () => {
    const risky = reviewAdCompliance(
      reviewAdComplianceInputSchema.parse({
        scriptText:
          'Are you tired of your acne? This clinically proven miracle serum cures breakouts with 100% guaranteed overnight results. Only 3 left!',
        platforms: ['meta', 'tiktok'],
        category: 'skincare',
        hasBeforeAfterVisual: true,
      }),
    );

    expect(risky.meta.riskLevel).toBe('high');
    expect(risky.findings.length).toBeGreaterThanOrEqual(4);
    expect(risky.findings.some((f) => f.ruleId === 'medical-cure-claim')).toBe(true);
    expect(risky.findings.some((f) => f.ruleId === 'personal-attributes-callout')).toBe(true);
    expect(risky.findings.some((f) => f.ruleId === 'visual-before-after-check')).toBe(true);

    const clean = reviewAdCompliance(
      reviewAdComplianceInputSchema.parse({
        scriptText:
          'The HydraLoom 40oz tumbler uses double-wall vacuum insulation and a tapered base that slides into standard car cup holders. Backed by a 30-day return window.',
        platforms: ['meta', 'tiktok'],
        category: 'drinkware',
        hasBeforeAfterVisual: false,
      }),
    );

    expect(clean.meta.riskLevel).toBe('low');
    expect(clean.findings).toHaveLength(0);
  });

  it('exports a Sprokl handoff payload with verified getsprokl.com links and UTM tags', () => {
    const parsed = exportToSproklInputSchema.parse({
      workflow: 'url_to_video',
      productName: BASE_PRODUCT.productName,
      productUrl: BASE_PRODUCT.productUrl,
      sellingPoints: BASE_PRODUCT.sellingPoints,
      targetAudience: BASE_PRODUCT.targetAudience,
      platform: 'tiktok',
      aspectRatio: '9:16',
      selectedAngle: 'Problem-Solution',
      selectedHook: 'If your ice water is lukewarm by 11 AM, check your cup.',
    });
    const result = exportToSprokl(parsed);

    expect(result.sproklLinks.primaryUrl).toContain('https://getsprokl.com/features/ai-video-ad-generator');
    expect(result.sproklLinks.primaryUrl).toContain('utm_source=sprokl_mcp');
    expect(result.sproklLinks.mcpDocsUrl).toContain('https://getsprokl.com/mcp');
    expect(result.readyToPasteBrief).toContain('HydraLoom 40oz Tumbler');
  });
});
