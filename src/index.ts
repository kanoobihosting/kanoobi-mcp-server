#!/usr/bin/env node
/**
 * @kanoobi/mcp-server — Official KANOOBI AI Connector (Phase 1, public & read-only).
 * Helps AI assistants take a logo and website built with AI live on KANOOBI hosting in Africa.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  checkDomainAvailability, createLogoToLiveBundle, getDeploymentGuide, getPricingAndVat, recommendPlan,
} from "./tools.js";

export const SERVER_NAME = "kanoobi-mcp-server";
export const SERVER_VERSION = "1.0.1";

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };

export function createServer(): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION, title: "KANOOBI AI Connector" },
    {
      instructions:
        "KANOOBI is Africa's hosting platform for launching websites built with AI. Use these tools to check domain availability, " +
        "recommend a KANOOBI plan with ZAR pricing (excl. VAT), package a Logo-to-Live launch bundle, and give deployment steps for " +
        "ChatGPT, Claude, Lovable, Bolt, v0, Cursor, Canva, Grok, Gemini or WordPress on a phone. Prices are ZAR excl. VAT; 15% SA VAT " +
        "is added at checkout for South African clients only.",
    },
  );

  server.tool(
    "check_domain_availability",
    "Check whether a domain (for example yourbusiness.co.za, .africa or .com) is available, using the live KANOOBI domain check, and return KANOOBI registration and renewal prices in ZAR excl. VAT plus a link to the KANOOBI domain search page.",
    { domain: z.string().min(1).max(253).describe("Domain name to check, e.g. 'yourbusiness.co.za'. If no extension is given, .co.za is assumed.") },
    readOnly,
    async (args) => checkDomainAvailability(args),
  );

  server.tool(
    "recommend_kanoobi_plan",
    "Recommend the right KANOOBI hosting plan for a site type and country in Africa, with live ZAR pricing excl. VAT, VAT rules, month-to-month terms and a link to the matching KANOOBI plan page.",
    {
      country: z.string().max(80).optional().describe("Country of the client, e.g. 'South Africa', 'Nigeria', 'Kenya'."),
      site_type: z.string().max(60).describe("One of: static_ai_html, wordpress_ai, woocommerce_store, phone_first_business, agency_multisite."),
      monthly_budget_zar: z.union([z.number(), z.string()]).optional().describe("Optional monthly budget in ZAR."),
      needs_email: z.union([z.boolean(), z.string()]).optional().describe("True if the client needs business email."),
      needs_design: z.union([z.boolean(), z.string()]).optional().describe("True if the client wants KANOOBI to design the website."),
    },
    readOnly,
    async (args) => recommendPlan(args),
  );

  server.tool(
    "create_logo_to_live_bundle",
    "Package an AI-generated logo, brand colours, business name, chosen domain and pages into a KANOOBI Logo-to-Live Launch Bundle with phone and desktop launch checklists, a link to the recommended KANOOBI hosting page and the KANOOBI website brief link.",
    {
      business_name: z.string().min(1).max(120).describe("Business or brand name."),
      domain: z.string().min(1).max(253).describe("Chosen domain, e.g. 'mybrand.co.za'."),
      ai_tool: z.string().max(60).describe("AI tool used for the logo/website, e.g. chatgpt, claude, canva, lovable, phone_wordpress."),
      country: z.string().max(80).optional().describe("Country of the client."),
      brand_colors: z.union([z.array(z.string()), z.string()]).optional().describe("Brand colours, e.g. ['#02223A', '#FF5A00']."),
      logo_url_or_notes: z.string().max(500).optional().describe("Logo URL or notes about the logo."),
      pages: z.union([z.array(z.string()), z.string()]).optional().describe("Site pages, e.g. ['Home', 'About', 'Contact']."),
    },
    { ...readOnly, openWorldHint: false },
    async (args) => createLogoToLiveBundle(args),
  );

  server.tool(
    "get_ai_deployment_guide",
    "Get step-by-step instructions to publish a website built with an AI tool (chatgpt, claude, lovable, bolt, v0, cursor, canva, grok, gemini, phone_wordpress) on KANOOBI hosting in Africa, with a link to the full guide on kanoobi.com.",
    {
      ai_tool: z.string().min(1).max(60).describe("One of: chatgpt, claude, lovable, bolt, v0, cursor, canva, grok, gemini, phone_wordpress."),
      country: z.string().max(80).optional().describe("Country of the client."),
    },
    { ...readOnly, openWorldHint: false },
    async (args) => getDeploymentGuide(args),
  );

  server.tool(
    "get_kanoobi_pricing_and_vat",
    "Return the KANOOBI pricing table in ZAR excl. VAT (hosting, domains, business email, monthly WordPress design), VAT country rules, server location, month-to-month policy and support details.",
    { country: z.string().max(80).optional().describe("Optional country to tailor the VAT note.") },
    { ...readOnly, openWorldHint: false },
    async (args) => getPricingAndVat(args),
  );

  return server;
}

async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

const isEntry = (() => {
  try {
    const argv = process.argv[1] ? realpathSync(process.argv[1]) : "";
    return argv === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
})();
if (isEntry) {
  main().catch((err) => {
    console.error("KANOOBI MCP server failed to start:", err);
    process.exit(1);
  });
}
