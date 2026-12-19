import type { WriteAdScriptInput } from '../schemas.js';
import {
  cleanSentence,
  countWords,
  estimateWordBudget,
  lowerFirst,
  platformDisplayName,
  sentenceCase,
} from './text-utils.js';

export interface ScriptBeat {
  beatNumber: number;
  timeRange: string;
  label: 'Hook' | 'Problem & Context' | 'Proof & Mechanism' | 'Secondary Benefit' | 'CTA';
  spoken: string;
  onScreenText: string;
  visualDirection: string;
  productionNote: string;
}

export interface WriteAdScriptOutput {
  meta: {
    tool: 'write_ad_script';
    productName: string;
    platform: string;
    angleType: string;
    targetDurationSeconds: number;
    estimatedSpokenWords: number;
    wordBudget: ReturnType<typeof estimateWordBudget>;
  };
  fullVoiceover: string;
  beats: ScriptBeat[];
  qaChecklist: string[];
  recommendedNextTool: {
    tool: 'review_ad_compliance';
    reason: string;
  };
}

function formatTimeRange(startSec: number, endSec: number): string {
  return `${Math.round(startSec)}-${Math.round(endSec)}s`;
}

export function writeAdScript(input: WriteAdScriptInput): WriteAdScriptOutput {
  const duration = input.durationSeconds;
  const benefit1 = cleanSentence(input.sellingPoints[0]);
  const benefit2 = cleanSentence(input.sellingPoints[1] ?? input.sellingPoints[0]);
  const benefit3 = input.sellingPoints[2] ? cleanSentence(input.sellingPoints[2]) : undefined;
  const audience = cleanSentence(input.targetAudience);
  const pain = input.painPoint
    ? cleanSentence(input.painPoint)
    : `dealing with ordinary ${input.category} options that fall short`;
  const proof =
    input.proofPoints && input.proofPoints.length > 0
      ? cleanSentence(input.proofPoints[0])
      : `seeing ${lowerFirst(benefit1)} work right out of the box`;

  const t1 = Math.min(3, Math.max(2, Math.round(duration * 0.14)));
  const t2 = Math.round(duration * 0.38);
  const t3 = Math.round(duration * 0.68);
  const t4 = Math.round(duration * 0.86);

  const defaultHookByAngle: Record<WriteAdScriptInput['angleType'], string> = {
    problem_solution: `If ${lowerFirst(pain)} is still part of your day, look at this simple switch.`,
    mechanism_demo: `Here is the exact detail that makes ${input.productName} work so differently from standard ${input.category}.`,
    comparison: `Standard ${input.category} on the left, ${input.productName} on the right—watch what happens in seconds.`,
    social_proof: `I almost scrolled past ${input.productName}, until I saw ${lowerFirst(benefit1)} in real life.`,
    offer_urgency: input.offer
      ? `Before "${cleanSentence(input.offer)}" wraps up, here is why ${lowerFirst(audience)} keep switching to ${input.productName}.`
      : `Here is a quick look at why ${lowerFirst(audience)} keep switching to ${input.productName}.`,
  };

  const trimmedSelectedHook = input.selectedHook?.trim();
  const hookEnding = trimmedSelectedHook?.match(/[.!?]$/)?.[0] ?? '.';
  const hookLine = trimmedSelectedHook
    ? `${sentenceCase(trimmedSelectedHook)}${hookEnding}`
    : defaultHookByAngle[input.angleType];

  const problemLine =
    input.angleType === 'comparison'
      ? `Most ${input.category} picks force you to put up with ${lowerFirst(pain)} while skipping ${lowerFirst(benefit1)}.`
      : `Every day, ${lowerFirst(audience)} end up stuck with ${lowerFirst(pain)} because typical ${input.category} options miss the details that matter.`;

  const proofLine = `With ${input.productName}, you get ${lowerFirst(benefit1)}—and you can see it right here with ${lowerFirst(proof)}.`;

  const secondaryLine = benefit3
    ? `Plus, it pairs ${lowerFirst(benefit2)} with ${lowerFirst(benefit3)} so it fits smoothly into your daily routine.`
    : `You also get ${lowerFirst(benefit2)}, designed for real everyday use without extra hassle.`;

  const ctaLine = input.ctaText
    ? sentenceCase(input.ctaText) + '.'
    : input.offer
      ? `Tap below to check out ${input.productName} and see "${cleanSentence(input.offer)}" on our site.`
      : `Tap below to see full specs and pick your ${input.productName} option today.`;

  const beats: ScriptBeat[] = [
    {
      beatNumber: 1,
      timeRange: formatTimeRange(0, t1),
      label: 'Hook',
      spoken: hookLine,
      onScreenText:
        input.angleType === 'comparison'
          ? `Standard vs. ${input.productName}`
          : `Watch this 3-second test`,
      visualDirection: `Immediate motion in frame 1: close-up of ${input.productName} or the exact "${lowerFirst(pain)}" frustration cutting cleanly to the product.`,
      productionNote: 'Zero dead air at 0.0s; start voiceover and physical movement simultaneously.',
    },
    {
      beatNumber: 2,
      timeRange: formatTimeRange(t1, t2),
      label: 'Problem & Context',
      spoken: problemLine,
      onScreenText: sentenceCase(pain),
      visualDirection: `Relatable everyday environment for ${lowerFirst(audience)}, showing why ordinary ${input.category} options create friction.`,
      productionNote: 'Keep shot handheld or natural-light; avoid sterile stock clips.',
    },
    {
      beatNumber: 3,
      timeRange: formatTimeRange(t2, t3),
      label: 'Proof & Mechanism',
      spoken: proofLine,
      onScreenText: sentenceCase(benefit1),
      visualDirection: `Tight single-take demo showing ${input.productName} in action with clear visibility of ${lowerFirst(proof)}.`,
      productionNote: 'Keep packaging/label crisp and unobstructed; let the visual proof carry the claim.',
    },
    {
      beatNumber: 4,
      timeRange: formatTimeRange(t3, t4),
      label: 'Secondary Benefit',
      spoken: secondaryLine,
      onScreenText: sentenceCase(benefit2),
      visualDirection: `Lifestyle use-case cut highlighting ${lowerFirst(benefit2)} in natural context.`,
      productionNote: 'Cut on action to maintain 2-3s visual pacing.',
    },
    {
      beatNumber: 5,
      timeRange: formatTimeRange(t4, duration),
      label: 'CTA',
      spoken: ctaLine,
      onScreenText: input.offer ? sentenceCase(input.offer) : `Explore ${input.productName}`,
      visualDirection: `Clean hero product closing shot with subtle branding and readable safe-zone CTA caption.`,
      productionNote: 'Match the landing page offer and product variant shown in the ad.',
    },
  ];

  const fullVoiceover = beats.map((b) => b.spoken).join(' ');

  return {
    meta: {
      tool: 'write_ad_script',
      productName: input.productName,
      platform: platformDisplayName(input.platform),
      angleType: input.angleType,
      targetDurationSeconds: duration,
      estimatedSpokenWords: countWords(fullVoiceover),
      wordBudget: estimateWordBudget(duration),
    },
    fullVoiceover,
    beats,
    qaChecklist: [
      'Read the full voiceover aloud with a timer to confirm it fits comfortably within the target duration.',
      'Verify every stated feature, spec, and offer matches your live product page.',
      'Run review_ad_compliance before recording or rendering to catch platform policy triggers.',
    ],
    recommendedNextTool: {
      tool: 'review_ad_compliance',
      reason: 'Audit this script for Meta and TikTok policy risks before testing or rendering.',
    },
  };
}
