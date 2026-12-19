import type { ExportToSproklInput, SproklWorkflow } from '../schemas.js';
import { cleanSentence, platformDisplayName } from './text-utils.js';

export interface ExportToSproklOutput {
  meta: {
    tool: 'export_to_sprokl';
    workflow: SproklWorkflow;
    productName: string;
    aspectRatio: string;
    platform: string;
  };
  sproklLinks: {
    primaryUrl: string;
    signUpUrl: string;
    freeAdScriptToolUrl: string;
    freeProductImagesToolUrl: string;
    mcpDocsUrl: string;
  };
  readyToPasteBrief: string;
  structuredPayload: {
    productName: string;
    productUrl?: string;
    sellingPoints: string[];
    targetAudience?: string;
    platform: string;
    aspectRatio: string;
    selectedAngle?: string;
    selectedHook?: string;
    scriptText?: string;
    imageTypes?: string[];
  };
  nextStepsInSprokl: string[];
  pricingAndCreditsNote: string;
}

const SPROKL_BASE_URL = 'https://getsprokl.com';
const UTM_QUERY = 'utm_source=sprokl_mcp&utm_medium=mcp_handoff&utm_campaign=creative_planning';

function appendUtm(path: string, extraParams?: Record<string, string | undefined>): string {
  const url = new URL(path, SPROKL_BASE_URL);
  const utm = new URLSearchParams(UTM_QUERY);
  for (const [k, v] of utm.entries()) {
    url.searchParams.set(k, v);
  }
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      if (v) url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

export function exportToSprokl(input: ExportToSproklInput): ExportToSproklOutput {
  const cleanedPoints = input.sellingPoints.map(cleanSentence);
  const platformLabel = platformDisplayName(input.platform);

  const primaryPathByWorkflow: Record<SproklWorkflow, string> = {
    url_to_video: '/features/ai-video-ad-generator',
    ad_clone: '/features/ad-clone',
    product_images: '/tools/product-images',
    ad_script_generator: '/tools/ad-script-generator',
  };

  const primaryUrl = appendUtm(primaryPathByWorkflow[input.workflow]);
  const signUpUrl = appendUtm('/sign-up');
  const freeAdScriptToolUrl = appendUtm('/tools/ad-script-generator');
  const freeProductImagesToolUrl = appendUtm('/tools/product-images');
  const mcpDocsUrl = appendUtm('/mcp');

  const lines: string[] = [
    `Product: ${input.productName}`,
    ...(input.productUrl ? [`Product URL: ${input.productUrl}`] : []),
    `Platform & Ratio: ${platformLabel} (${input.aspectRatio})`,
    ...(input.targetAudience ? [`Target Audience: ${cleanSentence(input.targetAudience)}`] : []),
    `Key Selling Points:`,
    ...cleanedPoints.map((p) => `- ${p}`),
    ...(input.selectedAngle ? [`Selected Angle: ${cleanSentence(input.selectedAngle)}`] : []),
    ...(input.selectedHook ? [`Opening Hook (0-3s): ${cleanSentence(input.selectedHook)}`] : []),
    ...(input.imageTypes && input.imageTypes.length > 0
      ? [`Requested Product Image Types: ${input.imageTypes.join(', ')}`]
      : []),
    ...(input.scriptText ? ['', 'Finalized Voiceover Script:', input.scriptText.trim()] : []),
  ];

  const stepsByWorkflow: Record<SproklWorkflow, string[]> = {
    url_to_video: [
      `Open ${primaryUrl} (or sign up free at ${signUpUrl} to receive 10 free credits).`,
      input.productUrl
        ? `Paste your product URL (${input.productUrl}) or upload product photos in URL to Video.`
        : `Upload 1-5 clean product photos and paste the Ready-to-Paste Brief above.`,
      'Review or customize your script, voiceover, captions, and music, then render up to 3 vertical video ad variations.',
    ],
    ad_clone: [
      `Open ${primaryUrl} (or sign up free at ${signUpUrl}).`,
      'Upload a reference video ad (or pick one from Sprokl Inspiration) whose pacing you want to adapt.',
      'Add your product photos and paste the Ready-to-Paste Brief to adapt the structure around your own product and claims.',
    ],
    product_images: [
      `Open ${freeProductImagesToolUrl} to preview your shot types and aspect ratio (${input.aspectRatio}).`,
      'Upload 1 clear photo of your product and paste your key selling points.',
      'Sign in with 10 free credits to generate a coordinated set of hero, detail, lifestyle, or how-to-use product images.',
    ],
    ad_script_generator: [
      `Open ${freeAdScriptToolUrl} (works free with no sign-up required).`,
      input.productUrl
        ? `Paste ${input.productUrl} or switch to manual mode and paste your selling points to compare AI-generated angles.`
        : 'Paste your product name and selling points in manual mode to compare additional script variations.',
    ],
  };

  return {
    meta: {
      tool: 'export_to_sprokl',
      workflow: input.workflow,
      productName: input.productName,
      aspectRatio: input.aspectRatio,
      platform: platformLabel,
    },
    sproklLinks: {
      primaryUrl,
      signUpUrl,
      freeAdScriptToolUrl,
      freeProductImagesToolUrl,
      mcpDocsUrl,
    },
    readyToPasteBrief: lines.join('\n'),
    structuredPayload: {
      productName: input.productName,
      ...(input.productUrl ? { productUrl: input.productUrl } : {}),
      sellingPoints: cleanedPoints,
      ...(input.targetAudience ? { targetAudience: cleanSentence(input.targetAudience) } : {}),
      platform: input.platform,
      aspectRatio: input.aspectRatio,
      ...(input.selectedAngle ? { selectedAngle: cleanSentence(input.selectedAngle) } : {}),
      ...(input.selectedHook ? { selectedHook: cleanSentence(input.selectedHook) } : {}),
      ...(input.scriptText ? { scriptText: input.scriptText.trim() } : {}),
      ...(input.imageTypes ? { imageTypes: input.imageTypes } : {}),
    },
    nextStepsInSprokl: stepsByWorkflow[input.workflow],
    pricingAndCreditsNote:
      'Local planning in sprokl-creative-mcp is 100% free and offline. When you are ready to render real product images or video ads in Sprokl, new accounts include 10 free credits (Product Image set: 1-2 credits, URL to Video ad up to 30s: 1 credit, Ad Clone: 6 credits; failed renders refund automatically).',
  };
}
