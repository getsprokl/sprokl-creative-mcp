import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  buildAdBriefInputSchema,
  exportToSproklInputSchema,
  generateMarketingAnglesInputSchema,
  generateVideoHooksInputSchema,
  planCreativeVariationsInputSchema,
  reviewAdComplianceInputSchema,
  writeAdScriptInputSchema,
} from './schemas.js';
import { buildAdBrief } from './engines/brief.js';
import { generateMarketingAngles } from './engines/angles.js';
import { generateVideoHooks } from './engines/hooks.js';
import { writeAdScript } from './engines/script.js';
import { planCreativeVariations } from './engines/variations.js';
import { reviewAdCompliance } from './engines/compliance.js';
import { exportToSprokl } from './engines/export.js';
import {
  buildAdClonePrepPromptText,
  buildAuditScriptPromptText,
  buildCampaignPromptText,
  PLATFORM_COMPLIANCE_CHEATSHEET_RESOURCE,
  SPROKL_WORKFLOW_GUIDE_RESOURCE,
} from './prompts/workflows.js';

export const SERVER_NAME = 'sprokl-creative-mcp';
export const SERVER_VERSION = '0.1.0';

function asJsonToolResult<T>(data: T) {
  return {
    content: [
      {
        type: 'text' as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function createSproklMcpServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  server.tool(
    'build_ad_brief',
    'Create a structured ecommerce video ad brief (5-line brief, messaging pillars, word budget, platform pacing, and guardrails) locally without an API key.',
    buildAdBriefInputSchema.shape,
    async (rawArgs) => {
      const parsed = buildAdBriefInputSchema.parse(rawArgs);
      return asJsonToolResult(buildAdBrief(parsed));
    },
  );

  server.tool(
    'generate_marketing_angles',
    'Generate 2-5 contrasting ecommerce creative angles (Problem-Solution, Mechanism Demo, Comparison, Social Proof, Offer) tailored to your product and platform.',
    generateMarketingAnglesInputSchema.shape,
    async (rawArgs) => {
      const parsed = generateMarketingAnglesInputSchema.parse(rawArgs);
      return asJsonToolResult(generateMarketingAngles(parsed));
    },
  );

  server.tool(
    'generate_video_hooks',
    'Generate 3-10 thumb-stopping 0-3 second short-form video hooks with spoken line, visual action, and on-screen caption text for TikTok, Meta Reels, YouTube Shorts, or UGC.',
    generateVideoHooksInputSchema.shape,
    async (rawArgs) => {
      const parsed = generateVideoHooksInputSchema.parse(rawArgs);
      return asJsonToolResult(generateVideoHooks(parsed));
    },
  );

  server.tool(
    'write_ad_script',
    'Draft a timestamped beat-by-beat short-form video ad script (Hook, Problem, Proof, Secondary Benefit, CTA) with spoken copy, on-screen text, visual direction, and word budget.',
    writeAdScriptInputSchema.shape,
    async (rawArgs) => {
      const parsed = writeAdScriptInputSchema.parse(rawArgs);
      return asJsonToolResult(writeAdScript(parsed));
    },
  );

  server.tool(
    'plan_creative_variations',
    'Build a disciplined single-variable creative testing matrix (Control vs. Challengers across Hook, Angle, or Visual Format) for paid social scaling.',
    planCreativeVariationsInputSchema.shape,
    async (rawArgs) => {
      const parsed = planCreativeVariationsInputSchema.parse(rawArgs);
      return asJsonToolResult(planCreativeVariations(parsed));
    },
  );

  server.tool(
    'review_ad_compliance',
    'Scan ad scripts or hooks for common Meta, TikTok, and YouTube ecommerce policy risks (medical claims, personal attributes, absolute guarantees, fake urgency, before/after framing) with safer rewrites.',
    reviewAdComplianceInputSchema.shape,
    async (rawArgs) => {
      const parsed = reviewAdComplianceInputSchema.parse(rawArgs);
      return asJsonToolResult(reviewAdCompliance(parsed));
    },
  );

  server.tool(
    'export_to_sprokl',
    'Package your finalized brief, angle, hook, and script into a ready-to-paste handoff payload and direct links for Sprokl (URL to Video, Ad Clone, Product Images, or Free Ad Script Generator).',
    exportToSproklInputSchema.shape,
    async (rawArgs) => {
      const parsed = exportToSproklInputSchema.parse(rawArgs);
      return asJsonToolResult(exportToSprokl(parsed));
    },
  );

  server.prompt(
    'plan-tiktok-ad-campaign',
    'End-to-end prompt workflow to plan brief, angles, hooks, compliance-checked script, variation matrix, and Sprokl handoff.',
    {
      productName: z.string().min(2).describe('Concise product name.'),
      sellingPoints: z.string().min(5).describe('Comma-separated verified selling points.'),
      targetAudience: z.string().min(3).describe('Target buyer segment.'),
      platform: z.string().optional().describe('Optional platform (default: tiktok).'),
    },
    async (args) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: buildCampaignPromptText(args),
          },
        },
      ],
    }),
  );

  server.prompt(
    'audit-and-fix-ad-script',
    'Review an existing ecommerce ad script for Meta/TikTok compliance triggers and generate safer rewrites + stronger hooks.',
    {
      scriptText: z.string().min(10).describe('Draft script text to audit.'),
      category: z.string().optional().describe('Product vertical (e.g., skincare, supplements, home).'),
      platform: z.string().optional().describe('Target ad networks (default: meta and tiktok).'),
    },
    async (args) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: buildAuditScriptPromptText(args),
          },
        },
      ],
    }),
  );

  server.prompt(
    'prepare-ad-clone-brief',
    'Adapt a winning reference ad structure around your own product truth and package it for Sprokl Ad Clone.',
    {
      productName: z.string().min(2).describe('Your product name.'),
      sellingPoints: z.string().min(5).describe('Verified product selling points.'),
      referenceNotes: z.string().min(5).describe('Notes about the reference video pacing or beat structure.'),
      targetAudience: z.string().optional().describe('Optional target buyer segment.'),
    },
    async (args) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: buildAdClonePrepPromptText(args),
          },
        },
      ],
    }),
  );

  server.resource(
    'sprokl-workflow-guide',
    'sprokl://guides/workflow',
    {
      description: 'How Sprokl Creative MCP connects local ad planning to Sprokl video and product image production.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: SPROKL_WORKFLOW_GUIDE_RESOURCE,
        },
      ],
    }),
  );

  server.resource(
    'paid-social-compliance-cheatsheet',
    'sprokl://guides/compliance-cheatsheet',
    {
      description: 'Quick pre-flight checklist for Meta, TikTok, and YouTube ecommerce ad copy compliance.',
      mimeType: 'text/markdown',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: PLATFORM_COMPLIANCE_CHEATSHEET_RESOURCE,
        },
      ],
    }),
  );

  return server;
}
