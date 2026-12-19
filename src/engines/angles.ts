import type { AngleType, GenerateMarketingAnglesInput } from '../schemas.js';
import { cleanSentence, lowerFirst, platformDisplayName, sentenceCase } from './text-utils.js';

export interface MarketingAngleItem {
  id: string;
  angleType: AngleType;
  angleName: string;
  coreThesis: string;
  targetBuyerState: string;
  openingHookIdea: string;
  visualProofFocus: string;
  bestFor: string;
  riskWatchout: string;
}

export interface GenerateMarketingAnglesOutput {
  meta: {
    tool: 'generate_marketing_angles';
    productName: string;
    platform: string;
    count: number;
  };
  angles: MarketingAngleItem[];
  selectionGuidance: string;
  recommendedNextTool: {
    tool: 'generate_video_hooks';
    reason: string;
  };
}

const DEFAULT_ORDER: AngleType[] = [
  'problem_solution',
  'mechanism_demo',
  'comparison',
  'social_proof',
  'offer_urgency',
];

export function generateMarketingAngles(
  input: GenerateMarketingAnglesInput,
): GenerateMarketingAnglesOutput {
  const benefit1 = cleanSentence(input.sellingPoints[0]);
  const benefit2 = cleanSentence(input.sellingPoints[1] ?? input.sellingPoints[0]);
  const audience = cleanSentence(input.targetAudience);
  const pain = input.painPoint
    ? cleanSentence(input.painPoint)
    : `dealing with frustrating ${input.category} compromises`;
  const proof =
    input.proofPoints && input.proofPoints.length > 0
      ? cleanSentence(input.proofPoints[0])
      : `live close-up showing ${lowerFirst(benefit1)}`;

  const requestedTypes = input.focusTypes && input.focusTypes.length > 0 ? input.focusTypes : DEFAULT_ORDER;
  const uniqueTypes: AngleType[] = [];
  for (const t of [...requestedTypes, ...DEFAULT_ORDER]) {
    if (!uniqueTypes.includes(t)) uniqueTypes.push(t);
    if (uniqueTypes.length >= input.count) break;
  }

  const catalog: Record<AngleType, MarketingAngleItem> = {
    problem_solution: {
      id: 'angle-problem-solution',
      angleType: 'problem_solution',
      angleName: `Fix the Daily "${sentenceCase(pain)}" Friction`,
      coreThesis: `Anchor on a relatable everyday annoyance faced by ${lowerFirst(audience)}, then show ${input.productName} solving it directly via ${lowerFirst(benefit1)}.`,
      targetBuyerState: 'Problem-aware shoppers who recognize the frustration immediately.',
      openingHookIdea: `If you are still dealing with ${lowerFirst(pain)}, look at what happens when you switch one small detail.`,
      visualProofFocus: `Open on the messy/annoying status-quo moment (0-3s), then hard-cut to ${input.productName} performing cleanly.`,
      bestFor: 'Cold prospecting on TikTok and Meta Reels.',
      riskWatchout: 'Do not call out personal appearance or health conditions directly; focus on the situation or old product.',
    },
    mechanism_demo: {
      id: 'angle-mechanism-demo',
      angleType: 'mechanism_demo',
      angleName: `Why It Works: ${sentenceCase(benefit1)}`,
      coreThesis: `Lead with the tangible design or ingredient mechanism that makes ${input.productName} work rather than generic praise.`,
      targetBuyerState: 'Skeptical buyers who have tried similar products and want to see HOW this one differs.',
      openingHookIdea: `Most ${input.category} options skip this one detail—and it is the whole reason ${input.productName} feels different.`,
      visualProofFocus: `Macro close-up or cutaway demo highlighting ${lowerFirst(proof)} and ${lowerFirst(benefit2)}.`,
      bestFor: 'Higher-AOV products or crowded categories where shoppers compare specs.',
      riskWatchout: 'Show the real mechanism visibly instead of using buzzwords like "revolutionary" or "magic".',
    },
    comparison: {
      id: 'angle-comparison',
      angleType: 'comparison',
      angleName: `${input.productName} vs. Standard ${sentenceCase(input.category)}`,
      coreThesis: `Use a fair, side-by-side comparison against the typical category standard so buyers instantly grasp the upgrade value.`,
      targetBuyerState: 'Solution-aware shoppers actively comparing options before checkout.',
      openingHookIdea: `Standard ${input.category} on the left, ${input.productName} on the right—watch the difference in 10 seconds.`,
      visualProofFocus: `Split-screen or sequential side-by-side test under matched conditions demonstrating ${lowerFirst(benefit1)}.`,
      bestFor: 'Mid-funnel consideration and comparison-heavy feeds.',
      riskWatchout: 'Keep comparison conditions fair and avoid naming trademarked competitors unless legally verified.',
    },
    social_proof: {
      id: 'angle-social-proof',
      angleType: 'social_proof',
      angleName: `Skeptic-to-Daily-Staple Story`,
      coreThesis: `Frame the product through an honest first-person test from a buyer in the ${lowerFirst(audience)} segment who was initially hesitant.`,
      targetBuyerState: 'Browse-mode social users who ignore brand commercials but trust peer-style reviews.',
      openingHookIdea: `I almost scrolled past ${input.productName}, until I tested ${lowerFirst(benefit1)} myself.`,
      visualProofFocus: `Handheld natural-light UGC demo showing unbox/use + ${lowerFirst(proof)}.`,
      bestFor: 'UGC-style whitelisted ads and organic-feel TikTok feeds.',
      riskWatchout: 'Only cite real review counts or verified buyer feedback; never invent statistics.',
    },
    offer_urgency: {
      id: 'angle-offer-urgency',
      angleType: 'offer_urgency',
      angleName: input.offer
        ? `Value Breakdown + ${sentenceCase(input.offer)}`
        : `Clear Value Breakdown${input.pricePoint ? ` (${input.pricePoint})` : ''}`,
      coreThesis: `Stack the top two tangible benefits (${lowerFirst(benefit1)} + ${lowerFirst(benefit2)}) and close with a transparent offer or risk-reducer.`,
      targetBuyerState: 'Warm retargeting visitors and high-intent shoppers needing one clear reason to act now.',
      openingHookIdea: input.offer
        ? `Quick breakdown of why ${lowerFirst(audience)} are grabbing ${input.productName} while "${cleanSentence(input.offer)}" is live.`
        : `Here is everything you actually get with ${input.productName}—and why it replaces bulkier ${input.category} setups.`,
      visualProofFocus: `Fast visual checklist of what is included, key benefit demo, and clean offer end-card.`,
      bestFor: 'Retargeting, seasonal promos, and bottom-of-funnel conversions.',
      riskWatchout: 'Never fabricate fake countdown timers or artificial scarcity.',
    },
  };

  return {
    meta: {
      tool: 'generate_marketing_angles',
      productName: input.productName,
      platform: platformDisplayName(input.platform),
      count: uniqueTypes.length,
    },
    angles: uniqueTypes.map((type) => catalog[type]),
    selectionGuidance:
      'Pick 2-3 contrasting angles (for example, Problem-Solution + Mechanism Demo + Social Proof) rather than 3 minor rewrites of the same idea so your paid media test produces clear signal.',
    recommendedNextTool: {
      tool: 'generate_video_hooks',
      reason: 'Generate 5-8 distinct 3-second opening hooks for your chosen angle before drafting the full script.',
    },
  };
}
