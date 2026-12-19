import type { BuildAdBriefInput } from '../schemas.js';
import {
  cleanSentence,
  estimateWordBudget,
  lowerFirst,
  platformDisplayName,
  platformPacingGuidance,
  sentenceCase,
} from './text-utils.js';

export interface AdBriefOutput {
  meta: {
    tool: 'build_ad_brief';
    platform: string;
    aspectRatio: string;
    durationSeconds: number;
    goal: string;
    tone: string;
  };
  oneLinePromise: string;
  fiveLineBrief: {
    audience: string;
    situation: string;
    promise: string;
    proof: string;
    nextAction: string;
  };
  messagingPillars: Array<{
    pillar: string;
    claim: string;
    visualProofIdea: string;
  }>;
  productionSpecs: {
    wordBudget: ReturnType<typeof estimateWordBudget>;
    pacing: ReturnType<typeof platformPacingGuidance>;
    requiredAssets: string[];
  };
  guardrails: string[];
  recommendedNextTool: {
    tool: 'generate_marketing_angles';
    reason: string;
  };
}

export function buildAdBrief(input: BuildAdBriefInput): AdBriefOutput {
  const primaryBenefit = cleanSentence(input.sellingPoints[0]);
  const secondaryBenefits = input.sellingPoints.slice(1).map(cleanSentence);
  const audience = cleanSentence(input.targetAudience);
  const painPoint = input.painPoint
    ? cleanSentence(input.painPoint)
    : `settling for ordinary ${input.category} options that underdeliver on ${lowerFirst(primaryBenefit)}`;

  const defaultProofs = [
    `Close-up visual demonstration of ${lowerFirst(primaryBenefit)} in real daily use`,
    secondaryBenefits[0]
      ? `Side-by-side detail shot showing ${lowerFirst(secondaryBenefits[0])}`
      : `Clear unedited product-in-hand demo highlighting build quality and ease of use`,
  ];
  const proofs =
    input.proofPoints && input.proofPoints.length > 0
      ? input.proofPoints.map(cleanSentence)
      : defaultProofs;

  const nextAction = input.offer
    ? `See full details and claim "${cleanSentence(input.offer)}" on the product page`
    : `Visit the ${input.productName} product page to check specs, options, and availability`;

  const messagingPillars = input.sellingPoints.slice(0, 4).map((point, index) => {
    const cleaned = cleanSentence(point);
    const matchingProof = proofs[index] ?? `Demonstrate ${lowerFirst(cleaned)} on camera within 3 seconds`;
    return {
      pillar: index === 0 ? 'Primary Value Mechanism' : `Supporting Benefit ${index}`,
      claim: sentenceCase(cleaned),
      visualProofIdea: sentenceCase(matchingProof),
    };
  });

  const guardrails = [
    'Keep every spoken claim verifiable from the product page or visible on screen.',
    'Show the real product clearly within the first 3-5 seconds; avoid abstract stock filler.',
    'Avoid medical/cure language, guaranteed timeframes, or calling out viewer insecurities directly.',
    ...(input.brandGuardrails ?? []).map(sentenceCase),
  ];

  const requiredAssets = [
    `1-3 clean product photos (front angle, detail close-up, in-use lifestyle shot) of ${input.productName}`,
    `Short demo clips or generated scenes illustrating ${lowerFirst(primaryBenefit)}`,
    'Verified product specs / offer copy for the closing end-card',
  ];

  return {
    meta: {
      tool: 'build_ad_brief',
      platform: platformDisplayName(input.platform),
      aspectRatio: input.aspectRatio,
      durationSeconds: input.durationSeconds,
      goal: input.goal,
      tone: input.tone,
    },
    oneLinePromise: `${input.productName} helps ${lowerFirst(audience)} get ${lowerFirst(primaryBenefit)} without ${lowerFirst(painPoint)}.`,
    fiveLineBrief: {
      audience: sentenceCase(audience),
      situation: `Currently dealing with ${lowerFirst(painPoint)}.`,
      promise: `${input.productName} delivers ${lowerFirst(primaryBenefit)}${input.pricePoint ? ` at ${input.pricePoint}` : ''}.`,
      proof: proofs.join('; ') + '.',
      nextAction: `${nextAction}.`,
    },
    messagingPillars,
    productionSpecs: {
      wordBudget: estimateWordBudget(input.durationSeconds),
      pacing: platformPacingGuidance(input.platform),
      requiredAssets,
    },
    guardrails,
    recommendedNextTool: {
      tool: 'generate_marketing_angles',
      reason: 'Turn this brief into 3-5 distinct creative angles before locking hooks and scripts.',
    },
  };
}
