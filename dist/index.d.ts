#!/usr/bin/env node
/**
 * @kanoobi/mcp-server — Official KANOOBI AI Connector (Phase 1, public & read-only).
 * Helps AI assistants take a logo and website built with AI live on KANOOBI hosting in Africa.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
export declare const SERVER_NAME = "kanoobi-mcp-server";
export declare const SERVER_VERSION = "1.0.1";
export declare function createServer(): McpServer;
