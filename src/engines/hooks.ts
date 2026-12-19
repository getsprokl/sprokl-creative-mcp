import type { GenerateVideoHooksInput } from '../schemas.js';
import { cleanSentence, lowerFirst, platformDisplayName, sentenceCase } from './text-utils.js';

export interface VideoHookItem {
  id: string;
  archetype: string;
  spokenHook: string;
  visualHook: string;
  onScreenText: string;
  whyItStopsScroll: string;
}

export interface GenerateVideoHooksOutput {
  meta: {
    tool: 'generate_video_hooks';
    productName: string;
    platform: string;
    angleFocus: string;
    count: number;
  };
  hooks: VideoHookItem[];
  testingTip: string;
  recommendedNextTool: {
    tool: 'write_ad_script';
    reason: string;
  };
}

export function generateVideoHooks(input: GenerateVideoHooksInput): GenerateVideoHooksOutput {
  const benefit1 = cleanSentence(input.sellingPoints[0]);
  const benefit2 = cleanSentence(input.sellingPoints[1] ?? input.sellingPoints[0]);
  const audience = cleanSentence(input.targetAudience);
  const pain = input.painPoint
    ? cleanSentence(input.painPoint)
    : `wasting time on mediocre ${input.category} products`;
  const angleFocus = input.angleName
    ? cleanSentence(input.angleName)
    : `Solving ${lowerFirst(pain)} with ${lowerFirst(benefit1)}`;

  const pool: VideoHookItem[] = [
    {
      id: 'hook-pattern-interrupt',
      archetype: 'Pain Callout (Situation-Based)',
      spokenHook: `If ${lowerFirst(pain)} keeps ruining your routine, the issue is your setup—not you.`,
      visualHook: `0-2s close-up of the frustrating status-quo moment, hard-cutting straight to ${input.productName} in hand.`,
      onScreenText: `Still dealing with ${lowerFirst(pain)}?`,
      whyItStopsScroll: 'Names a concrete frustration without violating personal-attribute ad policies.',
    },
    {
      id: 'hook-visual-proof',
      archetype: 'Instant Visual Demo',
      spokenHook: `Watch ${input.productName} in one continuous take—built so ${lowerFirst(benefit1)}.`,
      visualHook: `Immediate macro action shot demonstrating ${lowerFirst(benefit1)}—no logo intro, motion in frame 1.`,
      onScreenText: `Wait for the 3-second test`,
      whyItStopsScroll: 'Creates visual curiosity and rewards sound-off viewers immediately.',
    },
    {
      id: 'hook-skeptic',
      archetype: 'Skeptic Confession',
      spokenHook: `Honestly, I thought ${input.productName} was just another overhyped ${input.category}—until I tested this.`,
      visualHook: `Handheld creator holding ${input.productName} in natural daylight, pointing directly to the key feature.`,
      onScreenText: `I was skeptical until I tried this`,
      whyItStopsScroll: 'Disarms ad resistance by mirroring the viewer’s own skepticism.',
    },
    {
      id: 'hook-side-by-side',
      archetype: 'Us vs. Standard Comparison',
      spokenHook: `Here is the exact difference between a standard ${input.category} and ${input.productName}.`,
      visualHook: `Split-frame or table-top side-by-side placing the ordinary option next to ${input.productName}.`,
      onScreenText: `Standard vs. ${input.productName}`,
      whyItStopsScroll: 'Gives viewers a fast visual anchor to compare value in under 2 seconds.',
    },
    {
      id: 'hook-contrarian',
      archetype: 'Contrarian Insight',
      spokenHook: `Stop buying ${input.category} based on looks—check whether it actually has ${lowerFirst(benefit1)}.`,
      visualHook: `Quick head-shake or hand-stop gesture transitioning to a tight close-up of ${input.productName}’s core detail.`,
      onScreenText: `Check this before you buy`,
      whyItStopsScroll: 'Positions the ad as helpful buyer advice rather than a hard pitch.',
    },
    {
      id: 'hook-three-reasons',
      archetype: 'Structured Listicle',
      spokenHook: `Three small details that made ${input.productName} a daily staple for ${lowerFirst(audience)}.`,
      visualHook: `Fast 3-clip montage (0.8s each) showing product reveal, ${lowerFirst(benefit1)}, and ${lowerFirst(benefit2)}.`,
      onScreenText: `3 reasons ${lowerFirst(audience)} switched`,
      whyItStopsScroll: 'Open loop ("three details") pulls viewers past the 3-second thumb-stop mark.',
    },
    {
      id: 'hook-micro-demo',
      archetype: 'Before/During Workflow Shift',
      spokenHook: `This 5-second swap took ${lowerFirst(pain)} completely out of my day.`,
      visualHook: `POV shot replacing the old item on a desk/counter with ${input.productName} in real time.`,
      onScreenText: `The 5-second upgrade`,
      whyItStopsScroll: 'POV framing blends naturally into organic TikTok and Reels feeds.',
    },
    {
      id: 'hook-mechanism',
      archetype: 'Hidden Detail Reveal',
      spokenHook: `Most people miss this detail on ${input.productName}, and it is why ${lowerFirst(benefit2)} actually holds up.`,
      visualHook: `Extreme close-up rotating the product to reveal the material/design detail.`,
      onScreenText: `Look closely at this detail`,
      whyItStopsScroll: 'Zoomed-in tactile shots trigger curiosity and feel authentic.',
    },
    {
      id: 'hook-value-anchor',
      archetype: 'Smart Buyer Value Hook',
      spokenHook: input.pricePoint
        ? `For ${input.pricePoint}, I did not expect ${input.productName} to nail ${lowerFirst(benefit1)} this cleanly.`
        : `I tested ${input.productName} against pricier ${input.category} picks—here is what stood out.`,
      visualHook: `Clean unboxing on a real table followed immediately by the first-use shot.`,
      onScreenText: input.pricePoint ? `Worth ${input.pricePoint}? Let's test` : `Honest test: ${input.productName}`,
      whyItStopsScroll: 'Anchors value early for price-sensitive ecommerce shoppers.',
    },
    {
      id: 'hook-question-demo',
      archetype: 'Direct Proof Question',
      spokenHook: `Can one ${input.category} really give you ${lowerFirst(benefit1)} and ${lowerFirst(benefit2)}? Let’s test it.`,
      visualHook: `Product centered in frame with immediate hands-on test starting on beat 1.`,
      onScreenText: `Does it actually work?`,
      whyItStopsScroll: 'Live test framing invites viewers to stay for the verdict.',
    },
  ];

  const hooks = pool.slice(0, input.count);

  return {
    meta: {
      tool: 'generate_video_hooks',
      productName: input.productName,
      platform: platformDisplayName(input.platform),
      angleFocus: sentenceCase(angleFocus),
      count: hooks.length,
    },
    hooks,
    testingTip:
      'Keep the middle body and CTA identical across 3 variants and swap only these 0-3s hooks to isolate thumb-stop rate (3-second video view rate).',
    recommendedNextTool: {
      tool: 'write_ad_script',
      reason: 'Lock your top hook into a timed beat-by-beat script ready for production.',
    },
  };
}
