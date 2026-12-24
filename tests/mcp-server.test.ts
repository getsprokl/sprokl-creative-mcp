import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createSproklMcpServer } from '../src/server.js';

describe('sprokl-creative-mcp protocol end-to-end', () => {
  let client: Client;
  let closeAll: () => Promise<void>;

  beforeAll(async () => {
    const server = createSproklMcpServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'test-client', version: '0.1.0' });

    await server.connect(serverTransport);
    await client.connect(clientTransport);

    closeAll = async () => {
      await client.close();
      await server.close();
    };
  });

  afterAll(async () => {
    await closeAll();
  });

  it('lists all 7 tools, 3 prompts, and 2 resources', async () => {
    const [toolsRes, promptsRes, resourcesRes] = await Promise.all([
      client.listTools(),
      client.listPrompts(),
      client.listResources(),
    ]);

    expect(toolsRes.tools.map((t) => t.name).sort()).toEqual([
      'build_ad_brief',
      'export_to_sprokl',
      'generate_marketing_angles',
      'generate_video_hooks',
      'plan_creative_variations',
      'review_ad_compliance',
      'write_ad_script',
    ]);
    for (const tool of toolsRes.tools) {
      expect(tool.description?.length).toBeGreaterThan(20);
      expect(tool.inputSchema.type).toBe('object');
      expect(Object.keys(tool.inputSchema.properties ?? {}).length).toBeGreaterThan(0);
      expect(tool.annotations).toMatchObject({
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
    }
    expect(promptsRes.prompts.map((p) => p.name).sort()).toEqual([
      'audit-and-fix-ad-script',
      'plan-tiktok-ad-campaign',
      'prepare-ad-clone-brief',
    ]);
    expect(resourcesRes.resources.map((r) => r.uri).sort()).toEqual([
      'sprokl://guides/compliance-cheatsheet',
      'sprokl://guides/workflow',
    ]);
  });

  it('executes every tool over MCP JSON-RPC and returns valid JSON payloads', async () => {
    const productArgs = {
      productName: 'Lumira Peptide Lip Gloss',
      category: 'lip care',
      sellingPoints: [
        'Cushiony non-sticky peptide formula',
        'Pocket-sized squeeze applicator for quick touch-ups',
      ],
      targetAudience: 'everyday beauty shoppers who dislike sticky lip gloss',
      platform: 'tiktok',
    };

    const briefCall = await client.callTool({ name: 'build_ad_brief', arguments: productArgs });
    const briefJson = JSON.parse((briefCall.content as Array<{ text: string }>)[0].text);
    expect(briefJson.meta.tool).toBe('build_ad_brief');

    const anglesCall = await client.callTool({
      name: 'generate_marketing_angles',
      arguments: { ...productArgs, count: 3 },
    });
    const anglesJson = JSON.parse((anglesCall.content as Array<{ text: string }>)[0].text);
    expect(anglesJson.angles).toHaveLength(3);

    const hooksCall = await client.callTool({
      name: 'generate_video_hooks',
      arguments: { ...productArgs, count: 4 },
    });
    const hooksJson = JSON.parse((hooksCall.content as Array<{ text: string }>)[0].text);
    expect(hooksJson.hooks).toHaveLength(4);

    const scriptCall = await client.callTool({
      name: 'write_ad_script',
      arguments: {
        ...productArgs,
        durationSeconds: 20,
        selectedHook: hooksJson.hooks[0].spokenHook,
      },
    });
    const scriptJson = JSON.parse((scriptCall.content as Array<{ text: string }>)[0].text);
    expect(scriptJson.beats).toHaveLength(5);

    const complianceCall = await client.callTool({
      name: 'review_ad_compliance',
      arguments: {
        scriptText: scriptJson.fullVoiceover,
        platforms: ['meta', 'tiktok'],
        category: 'beauty',
      },
    });
    const complianceJson = JSON.parse((complianceCall.content as Array<{ text: string }>)[0].text);
    expect(complianceJson.meta.riskLevel).toBe('low');

    const variationsCall = await client.callTool({
      name: 'plan_creative_variations',
      arguments: { ...productArgs, variantCount: 4 },
    });
    const variationsJson = JSON.parse((variationsCall.content as Array<{ text: string }>)[0].text);
    expect(variationsJson.matrix).toHaveLength(4);

    const exportCall = await client.callTool({
      name: 'export_to_sprokl',
      arguments: {
        workflow: 'product_images',
        productName: productArgs.productName,
        sellingPoints: productArgs.sellingPoints,
        platform: 'tiktok',
        aspectRatio: '9:16',
        imageTypes: ['hero', 'detail', 'lifestyle'],
      },
    });
    const exportJson = JSON.parse((exportCall.content as Array<{ text: string }>)[0].text);
    expect(exportJson.sproklLinks.primaryUrl).toContain('https://getsprokl.com/tools/product-images');
  });

  it('serves prompts and markdown resources cleanly', async () => {
    const prompt = await client.getPrompt({
      name: 'plan-tiktok-ad-campaign',
      arguments: {
        productName: 'HydraLoom Tumbler',
        sellingPoints: 'Fits car cup holders, keeps ice solid all day',
        targetAudience: 'commuters',
      },
    });
    expect(prompt.messages[0].content).toMatchObject({ type: 'text' });

    const resource = await client.readResource({ uri: 'sprokl://guides/workflow' });
    expect((resource.contents[0] as { text: string }).text).toContain('https://getsprokl.com');
  });

  it('rejects invalid tool inputs via inputSchema validation', async () => {
    const res = await client.callTool({
      name: 'review_ad_compliance',
      arguments: {
        scriptText: 'too short',
      },
    });
    expect(res.isError).toBe(true);
  });
});
