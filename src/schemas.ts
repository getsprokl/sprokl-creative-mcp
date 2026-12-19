import { z } from 'zod';

export const platformSchema = z.enum(['tiktok', 'meta_reels', 'youtube_shorts', 'ugc']);
export type Platform = z.infer<typeof platformSchema>;

export const aspectRatioSchema = z.enum(['9:16', '1:1', '4:5', '16:9']);
export type AspectRatio = z.infer<typeof aspectRatioSchema>;

export const goalSchema = z.enum([
  'conversions',
  'product_launch',
  'creative_testing',
  'retargeting',
]);
export type CampaignGoal = z.infer<typeof goalSchema>;

export const toneSchema = z.enum([
  'ugc_casual',
  'direct_response',
  'founder_story',
  'editorial_clean',
  'skeptic_to_believer',
]);
export type AdTone = z.infer<typeof toneSchema>;

export const angleTypeSchema = z.enum([
  'problem_solution',
  'comparison',
  'mechanism_demo',
  'social_proof',
  'offer_urgency',
]);
export type AngleType = z.infer<typeof angleTypeSchema>;

export const sproklWorkflowSchema = z.enum([
  'url_to_video',
  'ad_clone',
  'product_images',
  'ad_script_generator',
]);
export type SproklWorkflow = z.infer<typeof sproklWorkflowSchema>;

export const productContextInputSchema = z.object({
  productName: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .describe('Concise product name as spoken in an ad (e.g., "HydraLoom 40oz Tumbler").'),
  productUrl: z
    .string()
    .trim()
    .url()
    .max(2048)
    .optional()
    .describe('Optional public product URL used for reference and Sprokl handoff.'),
  category: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .default('ecommerce product')
    .describe('Product category (e.g., "skincare", "drinkware", "pet supplements", "kitchenware").'),
  sellingPoints: z
    .array(z.string().trim().min(3).max(240))
    .min(1)
    .max(8)
    .describe('1 to 8 concrete, verifiable product features or buyer benefits.'),
  targetAudience: z
    .string()
    .trim()
    .min(3)
    .max(240)
    .describe('Specific buyer segment and context (e.g., "commuters and desk workers tired of lukewarm water").'),
  painPoint: z
    .string()
    .trim()
    .min(3)
    .max(280)
    .optional()
    .describe('Main frustration or status-quo alternative the buyer currently deals with.'),
  proofPoints: z
    .array(z.string().trim().min(3).max(240))
    .max(6)
    .optional()
    .describe('Verifiable proof elements you can actually film or cite (demos, specs, materials, ratings).'),
  offer: z
    .string()
    .trim()
    .max(180)
    .optional()
    .describe('Optional verified offer (e.g., "Free shipping over $50", "30-day return window").'),
  pricePoint: z
    .string()
    .trim()
    .max(60)
    .optional()
    .describe('Optional price display (e.g., "$38", "$29/mo").'),
  platform: platformSchema.default('tiktok').describe('Primary ad placement platform.'),
  goal: goalSchema.default('conversions').describe('Campaign objective.'),
  tone: toneSchema.default('ugc_casual').describe('Creative tone and delivery style.'),
  brandGuardrails: z
    .array(z.string().trim().min(2).max(200))
    .max(6)
    .optional()
    .describe('Optional claims or visual elements to avoid.'),
});

export type ProductContextInput = z.infer<typeof productContextInputSchema>;

export const buildAdBriefInputSchema = productContextInputSchema.extend({
  aspectRatio: aspectRatioSchema.default('9:16').describe('Target video or image aspect ratio.'),
  durationSeconds: z
    .number()
    .int()
    .min(10)
    .max(60)
    .default(22)
    .describe('Target ad runtime in seconds (15-30s recommended for cold social traffic).'),
});

export type BuildAdBriefInput = z.infer<typeof buildAdBriefInputSchema>;

export const generateMarketingAnglesInputSchema = productContextInputSchema.extend({
  count: z
    .number()
    .int()
    .min(2)
    .max(5)
    .default(4)
    .describe('Number of distinct marketing angles to generate (2 to 5).'),
  focusTypes: z
    .array(angleTypeSchema)
    .min(1)
    .max(5)
    .optional()
    .describe('Optional subset of angle archetypes to prioritize.'),
});

export type GenerateMarketingAnglesInput = z.infer<typeof generateMarketingAnglesInputSchema>;

export const generateVideoHooksInputSchema = productContextInputSchema.extend({
  angleName: z
    .string()
    .trim()
    .max(160)
    .optional()
    .describe('Optional marketing angle to anchor the hooks around.'),
  count: z
    .number()
    .int()
    .min(3)
    .max(10)
    .default(6)
    .describe('Number of 3-second hooks to generate (3 to 10).'),
});

export type GenerateVideoHooksInput = z.infer<typeof generateVideoHooksInputSchema>;

export const writeAdScriptInputSchema = productContextInputSchema.extend({
  angleType: angleTypeSchema.default('problem_solution').describe('Angle framework to structure the script.'),
  selectedHook: z
    .string()
    .trim()
    .max(280)
    .optional()
    .describe('Optional pre-chosen opening hook line to lock into Beat 1.'),
  durationSeconds: z
    .number()
    .int()
    .min(12)
    .max(45)
    .default(22)
    .describe('Target script length in seconds (calculates exact beat timing and word budget).'),
  ctaText: z
    .string()
    .trim()
    .max(160)
    .optional()
    .describe('Optional custom call to action for the closing beat.'),
});

export type WriteAdScriptInput = z.infer<typeof writeAdScriptInputSchema>;

export const planCreativeVariationsInputSchema = productContextInputSchema.extend({
  variantCount: z
    .number()
    .int()
    .min(3)
    .max(12)
    .default(6)
    .describe('Number of testable ad variations to map in the matrix (3 to 12).'),
  primaryVariable: z
    .enum(['hook', 'angle', 'format'])
    .default('hook')
    .describe('Primary variable to isolate first for clean creative testing.'),
  aspectRatios: z
    .array(aspectRatioSchema)
    .min(1)
    .max(3)
    .default(['9:16'])
    .describe('Target aspect ratios for test variants.'),
});

export type PlanCreativeVariationsInput = z.infer<typeof planCreativeVariationsInputSchema>;

export const reviewAdComplianceInputSchema = z.object({
  scriptText: z
    .string()
    .trim()
    .min(10)
    .max(6000)
    .describe('Full ad script, hook lines, or ad copy to audit for Meta and TikTok policy risks.'),
  platforms: z
    .array(z.enum(['meta', 'tiktok', 'youtube']))
    .min(1)
    .max(3)
    .default(['meta', 'tiktok'])
    .describe('Ad networks whose policies should be checked.'),
  category: z
    .string()
    .trim()
    .max(80)
    .default('ecommerce')
    .describe('Product vertical (skincare, wellness, supplements, apparel, etc.) for stricter checks.'),
  hasBeforeAfterVisual: z
    .boolean()
    .default(false)
    .describe('Set true if the planned visuals include side-by-side before/after imagery.'),
});

export type ReviewAdComplianceInput = z.infer<typeof reviewAdComplianceInputSchema>;

export const exportToSproklInputSchema = z.object({
  workflow: sproklWorkflowSchema
    .default('url_to_video')
    .describe('Target Sprokl workflow: url_to_video, ad_clone, product_images, or ad_script_generator.'),
  productName: z.string().trim().min(2).max(160).describe('Product name.'),
  productUrl: z.string().trim().url().max(2048).optional().describe('Optional public product page URL.'),
  sellingPoints: z.array(z.string().trim().min(2).max(240)).min(1).max(8).describe('Core selling points.'),
  targetAudience: z.string().trim().min(2).max(240).optional().describe('Target buyer segment.'),
  platform: platformSchema.default('tiktok').describe('Primary ad placement platform.'),
  aspectRatio: aspectRatioSchema.default('9:16').describe('Target output ratio.'),
  selectedAngle: z.string().trim().max(160).optional().describe('Chosen angle label.'),
  selectedHook: z.string().trim().max(320).optional().describe('Chosen 3-second hook.'),
  scriptText: z.string().trim().max(4000).optional().describe('Optional finalized voiceover script.'),
  imageTypes: z
    .array(z.enum(['hero', 'detail', 'lifestyle', 'material', 'how_to_use', 'brand_closing']))
    .max(6)
    .optional()
    .describe('Optional shot types when targeting product_images workflow.'),
});

export type ExportToSproklInput = z.infer<typeof exportToSproklInputSchema>;
