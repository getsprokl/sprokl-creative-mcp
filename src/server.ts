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
export const SERVER_VERSION = '0.1.1';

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

  server.registerTool(
    'build_ad_brief',
    {
      title: 'Build Ecommerce Ad Brief',
      description:
        'Create a structured ecommerce video ad brief (5-line brief, messaging pillars, word budget, platform pacing, and guardrails) locally without an API key.',
      inputSchema: buildAdBriefInputSchema,
      annotations: {
        title: 'Build Ecommerce Ad Brief',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = buildAdBriefInputSchema.parse(rawArgs);
      return asJsonToolResult(buildAdBrief(parsed));
    },
  );

  server.registerTool(
    'generate_marketing_angles',
    {
      title: 'Generate Marketing Angles',
      description:
        'Generate 2-5 contrasting ecommerce creative angles (Problem-Solution, Mechanism Demo, Comparison, Social Proof, Offer) tailored to your product and platform.',
      inputSchema: generateMarketingAnglesInputSchema,
      annotations: {
        title: 'Generate Marketing Angles',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = generateMarketingAnglesInputSchema.parse(rawArgs);
      return asJsonToolResult(generateMarketingAngles(parsed));
    },
  );

  server.registerTool(
    'generate_video_hooks',
    {
      title: 'Generate 3-Second Video Hooks',
      description:
        'Generate 3-10 thumb-stopping 0-3 second short-form video hooks with spoken line, visual action, and on-screen caption text for TikTok, Meta Reels, YouTube Shorts, or UGC.',
      inputSchema: generateVideoHooksInputSchema,
      annotations: {
        title: 'Generate 3-Second Video Hooks',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = generateVideoHooksInputSchema.parse(rawArgs);
      return asJsonToolResult(generateVideoHooks(parsed));
    },
  );

  server.registerTool(
    'write_ad_script',
    {
      title: 'Write Video Ad Script',
      description:
        'Draft a timestamped beat-by-beat short-form video ad script (Hook, Problem, Proof, Secondary Benefit, CTA) with spoken copy, on-screen text, visual direction, and word budget.',
      inputSchema: writeAdScriptInputSchema,
      annotations: {
        title: 'Write Video Ad Script',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = writeAdScriptInputSchema.parse(rawArgs);
      return asJsonToolResult(writeAdScript(parsed));
    },
  );

  server.registerTool(
    'plan_creative_variations',
    {
      title: 'Plan Creative Variations Matrix',
      description:
        'Build a disciplined single-variable creative testing matrix (Control vs. Challengers across Hook, Angle, or Visual Format) for paid social scaling.',
      inputSchema: planCreativeVariationsInputSchema,
      annotations: {
        title: 'Plan Creative Variations Matrix',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = planCreativeVariationsInputSchema.parse(rawArgs);
      return asJsonToolResult(planCreativeVariations(parsed));
    },
  );

  server.registerTool(
    'review_ad_compliance',
    {
      title: 'Review Ad Compliance',
      description:
        'Scan ad scripts or hooks for common Meta, TikTok, and YouTube ecommerce policy risks (medical claims, personal attributes, absolute guarantees, fake urgency, before/after framing) with safer rewrites.',
      inputSchema: reviewAdComplianceInputSchema,
      annotations: {
        title: 'Review Ad Compliance',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = reviewAdComplianceInputSchema.parse(rawArgs);
      return asJsonToolResult(reviewAdCompliance(parsed));
    },
  );

  server.registerTool(
    'export_to_sprokl',
    {
      title: 'Export Brief to Sprokl',
      description:
        'Package your finalized brief, angle, hook, and script into a ready-to-paste handoff payload and direct links for Sprokl (URL to Video, Ad Clone, Product Images, or Free Ad Script Generator).',
      inputSchema: exportToSproklInputSchema,
      annotations: {
        title: 'Export Brief to Sprokl',
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (rawArgs) => {
      const parsed = exportToSproklInputSchema.parse(rawArgs);
      return asJsonToolResult(exportToSprokl(parsed));
    },
  );

  server.registerPrompt(
    'plan-tiktok-ad-campaign',
    {
      title: 'Plan TikTok Ad Campaign',
      description:
        'End-to-end prompt workflow to plan brief, angles, hooks, compliance-checked script, variation matrix, and Sprokl handoff.',
      argsSchema: {
        productName: z.string().min(2).describe('Concise product name.'),
        sellingPoints: z.string().min(5).describe('Comma-separated verified selling points.'),
        targetAudience: z.string().min(3).describe('Target buyer segment.'),
        platform: z.string().optional().describe('Optional platform (default: tiktok).'),
      },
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

  server.registerPrompt(
    'audit-and-fix-ad-script',
    {
      title: 'Audit and Fix Ad Script',
      description:
        'Review an existing ecommerce ad script for Meta/TikTok compliance triggers and generate safer rewrites + stronger hooks.',
      argsSchema: {
        scriptText: z.string().min(10).describe('Draft script text to audit.'),
        category: z.string().optional().describe('Product vertical (e.g., skincare, supplements, home).'),
        platform: z.string().optional().describe('Target ad networks (default: meta and tiktok).'),
      },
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

  server.registerPrompt(
    'prepare-ad-clone-brief',
    {
      title: 'Prepare Ad Clone Brief',
      description:
        'Adapt a winning reference ad structure around your own product truth and package it for Sprokl Ad Clone.',
      argsSchema: {
        productName: z.string().min(2).describe('Your product name.'),
        sellingPoints: z.string().min(5).describe('Verified product selling points.'),
        referenceNotes: z.string().min(5).describe('Notes about the reference video pacing or beat structure.'),
        targetAudience: z.string().optional().describe('Optional target buyer segment.'),
      },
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

  server.registerResource(
    'sprokl-workflow-guide',
    'sprokl://guides/workflow',
    {
      title: 'Sprokl Workflow Guide',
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

  server.registerResource(
    'paid-social-compliance-cheatsheet',
    'sprokl://guides/compliance-cheatsheet',
    {
      title: 'Paid Social Compliance Cheatsheet',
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
