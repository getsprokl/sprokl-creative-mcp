import type { PlanCreativeVariationsInput } from '../schemas.js';
import { cleanSentence, lowerFirst, platformDisplayName, sentenceCase } from './text-utils.js';

export interface CreativeVariantRow {
  variantId: string;
  role: 'control' | 'challenger';
  changedVariable: string;
  angle: string;
  hookConcept: string;
  visualFormat: string;
  aspectRatio: string;
  hypothesis: string;
  primaryMetricToWatch: string;
}

export interface PlanCreativeVariationsOutput {
  meta: {
    tool: 'plan_creative_variations';
    productName: string;
    platform: string;
    primaryVariable: string;
    variantCount: number;
  };
  testingMethodology: string[];
  matrix: CreativeVariantRow[];
  recommendedNextTool: {
    tool: 'export_to_sprokl';
    reason: string;
  };
}

export function planCreativeVariations(
  input: PlanCreativeVariationsInput,
): PlanCreativeVariationsOutput {
  const benefit1 = cleanSentence(input.sellingPoints[0]);
  const benefit2 = cleanSentence(input.sellingPoints[1] ?? input.sellingPoints[0]);
  const pain = input.painPoint
    ? cleanSentence(input.painPoint)
    : `ordinary ${input.category} friction`;

  const angles = [
    `Problem-Solution (${sentenceCase(pain)})`,
    `Mechanism Demo (${sentenceCase(benefit1)})`,
    `Side-by-Side Comparison (Standard vs. ${input.productName})`,
    `Skeptic-to-Believer UGC Review`,
  ];

  const hooks = [
    `Situation Callout: "Still dealing with ${lowerFirst(pain)}?"`,
    `Instant Visual Demo: Close-up of ${lowerFirst(benefit1)} in frame 1`,
    `Skeptic Confession: "I almost skipped ${input.productName} until I tested this"`,
    `Contrarian Tip: "Check for ${lowerFirst(benefit1)} before buying any ${input.category}"`,
    `3-Detail Listicle: "3 details that make ${input.productName} stand out"`,
    `Value Anchor: "What you actually get with ${input.productName}"`,
  ];

  const formats = [
    'Handheld UGC Voiceover + Product B-roll',
    'Clean Studio Macro Demo + Kinetic Captions',
    'Split-Screen Comparison + Text Callouts',
    'Creator Talking Head + Cutaway Product Proof',
  ];

  const matrix: CreativeVariantRow[] = [];

  for (let i = 0; i < input.variantCount; i += 1) {
    const ratio = input.aspectRatios[i % input.aspectRatios.length];
    const isControl = i === 0;

    let angle = angles[0];
    let hookConcept = hooks[0];
    let visualFormat = formats[0];
    let changedVariable = 'Baseline Control';
    let primaryMetricToWatch = 'CTR + CPA (baseline)';
    let hypothesis = `Establishes baseline performance for ${input.productName} using the primary ${lowerFirst(benefit1)} message.`;

    if (!isControl) {
      if (input.primaryVariable === 'hook') {
        hookConcept = hooks[i % hooks.length];
        angle = i >= hooks.length ? angles[Math.floor(i / hooks.length) % angles.length] : angles[0];
        visualFormat = formats[0];
        changedVariable = '0-3s Hook Only';
        primaryMetricToWatch = '3-Second Thumb-Stop Rate (Hook Rate)';
        hypothesis = `Swapping only the 0-3s opening hook isolates whether "${hookConcept.split(':')[0]}" captures more initial attention while keeping body proof identical.`;
      } else if (input.primaryVariable === 'angle') {
        angle = angles[i % angles.length];
        hookConcept = hooks[i % hooks.length];
        visualFormat = formats[0];
        changedVariable = 'Core Messaging Angle';
        primaryMetricToWatch = 'Hold Rate (15s/ThruPlay) + Click-Through Rate';
        hypothesis = `Tests whether positioning around "${angle}" resonates stronger than the control angle for ${lowerFirst(input.targetAudience)}.`;
      } else {
        visualFormat = formats[i % formats.length];
        angle = angles[0];
        hookConcept = hooks[0];
        changedVariable = 'Visual Execution Format';
        primaryMetricToWatch = 'Average Watch Time + Conversion Rate';
        hypothesis = `Tests whether "${visualFormat}" communicates ${lowerFirst(benefit2)} more credibly than the baseline visual style.`;
      }
    }

    matrix.push({
      variantId: `V${String(i + 1).padStart(2, '0')}`,
      role: isControl ? 'control' : 'challenger',
      changedVariable,
      angle,
      hookConcept,
      visualFormat,
      aspectRatio: ratio,
      hypothesis,
      primaryMetricToWatch,
    });
  }

  return {
    meta: {
      tool: 'plan_creative_variations',
      productName: input.productName,
      platform: platformDisplayName(input.platform),
      primaryVariable: input.primaryVariable,
      variantCount: matrix.length,
    },
    testingMethodology: [
      'Isolate one primary variable per test batch so winning signals are unambiguous.',
      'Judge hook tests primarily on 3-second view rate (thumb-stop) before optimizing deeper funnel metrics.',
      'Promote the winning angle + hook into fresh visual executions rather than endlessly tweaking weak concepts.',
      'In Sprokl URL to Video, you can generate up to 3 vertical video variations per task to ship your first batch quickly.',
    ],
    matrix,
    recommendedNextTool: {
      tool: 'export_to_sprokl',
      reason: 'Package your top control and challenger scripts for production in Sprokl.',
    },
  };
}
