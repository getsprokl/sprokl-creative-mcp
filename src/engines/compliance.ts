import type { ReviewAdComplianceInput } from '../schemas.js';

export type ComplianceSeverity = 'high' | 'medium' | 'low';

export interface ComplianceFinding {
  ruleId: string;
  severity: ComplianceSeverity;
  platformsAffected: Array<'meta' | 'tiktok' | 'youtube'>;
  category: string;
  matchedText: string;
  whyFlagged: string;
  saferRewrite: string;
}

export interface ReviewAdComplianceOutput {
  meta: {
    tool: 'review_ad_compliance';
    platformsChecked: Array<'meta' | 'tiktok' | 'youtube'>;
    category: string;
    riskLevel: 'low' | 'medium' | 'high';
    issueCount: number;
  };
  disclaimer: string;
  findings: ComplianceFinding[];
  passedChecks: string[];
  recommendedNextTool: {
    tool: 'export_to_sprokl';
    reason: string;
  };
}

interface ComplianceRule {
  id: string;
  severity: ComplianceSeverity;
  platforms: Array<'meta' | 'tiktok' | 'youtube'>;
  category: string;
  pattern: RegExp;
  whyFlagged: string;
  saferRewrite: string;
}

const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: 'medical-cure-claim',
    severity: 'high',
    platforms: ['meta', 'tiktok', 'youtube'],
    category: 'Unverified Medical / Disease Claims',
    pattern:
      /\b(cures?|heals?|treats?|prevents?\s+(?:disease|cancer|diabetes|depression|anxiety|eczema|acne)|clinically\s+proven|doctor[- ]recommended|fda[- ]approved)\b/gi,
    whyFlagged:
      'Implies medical efficacy, clinical validation, or regulatory approval that triggers automated rejections on Meta and TikTok unless backed by formal certification.',
    saferRewrite:
      'Describe the observable cosmetic, comfort, or functional design benefit (e.g., "formulated to soothe dry skin" or "built to support daily comfort").',
  },
  {
    id: 'personal-attributes-callout',
    severity: 'high',
    platforms: ['meta', 'tiktok'],
    category: 'Personal Attributes Callout',
    pattern:
      /\b(are\s+you\s+(?:tired\s+of\s+your|embarrassed\s+by|struggling\s+with\s+your|overweight|bald|broke|depressed)|your\s+(?:acne|wrinkles|belly\s+fat|hair\s+loss|debt|bad\s+skin)|hate\s+your\s+body)\b/gi,
    whyFlagged:
      'Meta Personal Attributes policy prohibits directly asserting or implying a viewer’s negative physical, health, or financial condition.',
    saferRewrite:
      'Shift from "you/your" to a third-person story or product-focused problem (e.g., "When my afternoon routine felt cluttered..." or "Designed for sensitive skin").',
  },
  {
    id: 'unrealistic-guarantees',
    severity: 'high',
    platforms: ['meta', 'tiktok', 'youtube'],
    category: 'Exaggerated Results / Guarantees',
    pattern:
      /\b(100%\s+guaranteed|guaranteed\s+results?|overnight\s+results?|instant\s+(?:weight\s+loss|results?|transformation)|effortless(?:ly)?\s+lose|miracle|works\s+for\s+everyone|never\s+fail(?:s)?)\b/gi,
    whyFlagged:
      'Absolute performance guarantees and overnight transformation promises violate misleading-claims policies across paid social networks.',
    saferRewrite:
      'State realistic timelines, specific product mechanisms, or verified return policies (e.g., "backed by a 30-day return policy").',
  },
  {
    id: 'unsubstantiated-superlatives',
    severity: 'medium',
    platforms: ['meta', 'tiktok', 'youtube'],
    category: 'Unsubstantiated Superlatives',
    pattern:
      /\b(#1\s+in\s+the\s+world|world'?s\s+best|best\s+ever|number\s+one\s+rated|scientifically\s+proven)\b/gi,
    whyFlagged:
      'Absolute superlatives require verifiable third-party substantiation and often trigger ad review delays.',
    saferRewrite:
      'Replace with concrete specs, customer-cited traits, or observable demos (e.g., "double-wall stainless steel" instead of "world’s best").',
  },
  {
    id: 'fake-scarcity-urgency',
    severity: 'medium',
    platforms: ['meta', 'tiktok'],
    category: 'Deceptive Urgency / Scarcity',
    pattern:
      /\b(only\s+\d+\s+left|selling\s+out\s+in\s+minutes|last\s+chance\s+forever|act\s+now\s+or\s+miss\s+out\s+forever|today\s+only\s+90%\s+off)\b/gi,
    whyFlagged:
      'High-pressure or unverifiable scarcity claims are flagged as misleading commercial practices, especially on TikTok Shop and Meta.',
    saferRewrite:
      'Reference only real, verifiable promotions or stock dates that match your live landing page.',
  },
  {
    id: 'before-after-language',
    severity: 'medium',
    platforms: ['meta', 'tiktok'],
    category: 'Before & After Framing',
    pattern: /\b(before\s+and\s+after|before\s*\/\s*after|dramatic\s+transformation)\b/gi,
    whyFlagged:
      'Before-and-after framing in body/skin/health categories is heavily restricted on Meta and TikTok.',
    saferRewrite:
      'Show matched-condition product demos (e.g., texture, fit, workflow speed) rather than dramatic body or skin transformation claims.',
  },
];

export function reviewAdCompliance(input: ReviewAdComplianceInput): ReviewAdComplianceOutput {
  const findings: ComplianceFinding[] = [];
  const passedChecks: string[] = [];
  const selectedPlatforms = new Set(input.platforms);

  for (const rule of COMPLIANCE_RULES) {
    const applicablePlatforms = rule.platforms.filter((p) => selectedPlatforms.has(p));
    if (applicablePlatforms.length === 0) continue;

    const matches = input.scriptText.match(rule.pattern);
    if (matches && matches.length > 0) {
      const uniqueMatches = [...new Set(matches.map((m) => m.trim()))];
      findings.push({
        ruleId: rule.id,
        severity: rule.severity,
        platformsAffected: applicablePlatforms,
        category: rule.category,
        matchedText: uniqueMatches.join(' | '),
        whyFlagged: rule.whyFlagged,
        saferRewrite: rule.saferRewrite,
      });
    } else {
      passedChecks.push(`No triggers detected for: ${rule.category}`);
    }
  }

  if (input.hasBeforeAfterVisual) {
    const sensitiveCategory = /(skin|beauty|health|wellness|supplement|weight|fitness|hair|dental|cosmetic)/i.test(
      input.category,
    );
    findings.push({
      ruleId: 'visual-before-after-check',
      severity: sensitiveCategory ? 'high' : 'medium',
      platformsAffected: input.platforms.filter((p) => p === 'meta' || p === 'tiktok'),
      category: 'Before & After Visual Compliance',
      matchedText: 'hasBeforeAfterVisual=true',
      whyFlagged: sensitiveCategory
        ? `Side-by-side before/after imagery in "${input.category}" is frequently rejected on Meta and TikTok.`
        : 'Before/after visuals must use matched lighting, angles, and realistic unedited results to pass ad review.',
      saferRewrite: sensitiveCategory
        ? 'Replace side-by-side body/skin before-after shots with real-time application, texture close-ups, or ingredient/mechanism visuals.'
        : 'Use identical lighting, framing, and real-time demos showing the product mechanism clearly.',
    });
  } else {
    passedChecks.push('Visual flag check: no restricted before/after imagery declared.');
  }

  const hasHigh = findings.some((f) => f.severity === 'high');
  const hasMedium = findings.some((f) => f.severity === 'medium');
  const riskLevel = hasHigh ? 'high' : hasMedium ? 'medium' : 'low';

  return {
    meta: {
      tool: 'review_ad_compliance',
      platformsChecked: input.platforms,
      category: input.category,
      riskLevel,
      issueCount: findings.length,
    },
    disclaimer:
      'Automated pre-flight creative check based on common Meta, TikTok, and YouTube ad guardrails. It is not legal advice; always verify final claims against current platform policies.',
    findings,
    passedChecks,
    recommendedNextTool: {
      tool: 'export_to_sprokl',
      reason:
        findings.length > 0
          ? 'Revise the flagged lines first, then export your clean script to Sprokl for video or image production.'
          : 'Script passed pre-flight checks—export your brief and script to Sprokl to produce real creatives.',
    },
  };
}
