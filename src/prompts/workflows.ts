export const SPROKL_WORKFLOW_GUIDE_RESOURCE = `# Sprokl Creative Planning to Production Guide

\`sprokl-creative-mcp\` is the **local-first pre-production layer** for ecommerce video ads.
It runs completely offline via stdio—no API key, no account sign-in, and zero credit spend.

## Recommended Planning Sequence
1. \`build_ad_brief\` — Align audience, pain point, verifiable proof, word budget, and platform pacing.
2. \`generate_marketing_angles\` — Compare 3-5 contrasting messaging angles (Problem-Solution, Mechanism Demo, Comparison, Social Proof, Offer).
3. \`generate_video_hooks\` — Draft 5-10 thumb-stopping 0-3s visual + spoken hooks for your winning angle.
4. \`write_ad_script\` — Build a timestamped beat-by-beat voiceover and visual direction table.
5. \`plan_creative_variations\` — Design a single-variable test matrix (Hook vs. Angle vs. Format).
6. \`review_ad_compliance\` — Catch common Meta, TikTok, and YouTube claim or framing risks before production.
7. \`export_to_sprokl\` — Package the finalized brief, script, and links for Sprokl production.

## Where Production Happens in Sprokl (https://getsprokl.com)
- **Free AI Ad Script Generator** (https://getsprokl.com/tools/ad-script-generator): Free browser tool (no sign-up needed).
- **AI Product Image Generator** (https://getsprokl.com/tools/product-images): Turn 1 product photo into hero, close-up, lifestyle, material, and how-to-use images (1-2 credits/set).
- **URL to Video** (https://getsprokl.com/features/ai-video-ad-generator): Turn product assets into vertical video ad variations with voiceover, captions, and music (1 credit per video up to 30s).
- **Ad Clone** (https://getsprokl.com/features/ad-clone): Adapt the structure and pacing of a reference video ad to your own product (6 credits per ~20s ad).
- New Sprokl accounts include **10 free credits**, and failed renders refund automatically.
`;

export const PLATFORM_COMPLIANCE_CHEATSHEET_RESOURCE = `# Paid Social Ecommerce Ad Compliance Cheat Sheet

Use this quick checklist alongside \`review_ad_compliance\` before filming or rendering:

1. **Avoid Personal Attribute Callouts (Meta & TikTok)**
   - Risky: "Are you embarrassed by your acne / belly fat / hair loss?"
   - Safer: "How I simplified my sensitive-skin morning routine in 2 minutes."
2. **Avoid Unverified Medical / Cure Claims**
   - Risky: "Cures joint pain", "FDA-approved miracle", "clinically proven overnight".
   - Safer: State verifiable materials, ingredients, specs, or observable daily comfort benefits.
3. **Avoid Absolute Guarantees & Fake Urgency**
   - Risky: "100% guaranteed results", "Only 3 left forever", "Works for everyone".
   - Safer: Mention real return windows ("30-day return policy") and live landing-page offers only.
4. **Handle Before & After Framing Carefully**
   - Avoid side-by-side body or skin transformation photos in restricted health/beauty verticals.
   - Show matched-condition product demos, texture close-ups, or workflow speed improvements instead.
5. **Keep Visuals and Landing Page Aligned**
   - Every price, offer, and product variant shown in the video must match the destination product page.
`;

export function buildCampaignPromptText(args: {
  productName: string;
  sellingPoints: string;
  targetAudience: string;
  platform?: string;
}): string {
  const platform = args.platform || 'tiktok';
  return [
    `Plan a complete ecommerce video ad test batch for "${args.productName}" targeting ${args.targetAudience} on ${platform}.`,
    `Verified selling points: ${args.sellingPoints}.`,
    '',
    'Follow this exact sequence using the sprokl-creative-mcp tools:',
    '1. Call build_ad_brief to establish the 5-line brief, word budget, and pacing.',
    '2. Call generate_marketing_angles (count: 3) to create 3 contrasting angles.',
    '3. Call generate_video_hooks (count: 6) for the strongest angle.',
    '4. Call write_ad_script using the top hook and a 22-second runtime.',
    '5. Call review_ad_compliance on the drafted script and fix any flagged lines.',
    '6. Call plan_creative_variations (variantCount: 6, primaryVariable: "hook") to build the test matrix.',
    '7. Call export_to_sprokl (workflow: "url_to_video") so the user gets a ready-to-paste brief and Sprokl link.',
    '',
    'Keep every claim strictly grounded in the provided selling points—do not invent clinical stats or fake offers.',
  ].join('\n');
}

export function buildAuditScriptPromptText(args: {
  scriptText: string;
  category?: string;
  platform?: string;
}): string {
  const category = args.category || 'ecommerce';
  const platform = args.platform || 'meta and tiktok';
  return [
    `Audit the following ${category} ad script for ${platform} compliance and hook strength:`,
    '',
    '```text',
    args.scriptText,
    '```',
    '',
    'Steps:',
    '1. Call review_ad_compliance on the script above.',
    '2. Rewrite any medium/high-risk claims so they remain persuasive without triggering policy rejections.',
    '3. Suggest 3 stronger 0-3s opening hooks (Visual + Spoken + On-screen Text) while keeping the core product truth intact.',
  ].join('\n');
}

export function buildAdClonePrepPromptText(args: {
  productName: string;
  sellingPoints: string;
  referenceNotes: string;
  targetAudience?: string;
}): string {
  return [
    `Prepare an Ad Clone creative adaptation brief for "${args.productName}".`,
    `Product selling points: ${args.sellingPoints}.`,
    `Target audience: ${args.targetAudience || 'cold ecommerce shoppers'}.`,
    `Reference ad structure / pacing notes: ${args.referenceNotes}.`,
    '',
    'Steps:',
    '1. Call build_ad_brief for this product.',
    '2. Call write_ad_script to adapt the narrative pacing to our product without copying competitor claims.',
    '3. Call review_ad_compliance to verify all adapted lines are policy-safe.',
    '4. Call export_to_sprokl with workflow: "ad_clone" so the user can move directly into Sprokl Ad Clone.',
  ].join('\n');
}
