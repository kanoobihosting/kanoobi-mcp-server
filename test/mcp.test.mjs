// Automated stdio test: initialize, tools/list, and all 5 tools/call responses.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const child = spawn(process.execPath, [path.join(here, "..", "dist", "index.js")], { stdio: ["pipe", "pipe", "inherit"] });

let buf = "";
const pending = new Map();
child.stdout.on("data", (d) => {
  buf += d.toString();
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  }
});
let nextId = 1;
function rpc(method, params) {
  const id = nextId++;
  child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  return new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error("timeout " + method)), 40000);
    pending.set(id, (m) => { clearTimeout(timer); res(m); });
  });
}
function notify(method, params) { child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n"); }

let failures = 0;
function check(name, cond, detail = "") {
  console.log((cond ? "PASS" : "FAIL") + " " + name + (cond ? "" : " :: " + detail));
  if (!cond) failures++;
}
const FORBIDDEN = [/pan[- ]?african/i, /domains\.co\.za/i, /vermeulen/i, /2017\/359289\/07/, /4950316069/, /kanoobimedia/i, /\+27\s?\d/];
function scan(name, obj) {
  const s = JSON.stringify(obj);
  for (const re of FORBIDDEN) check(name + " free of " + re, !re.test(s));
}

const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "kanoobi-test", version: "1.0.0" } });
check("initialize", init.result && init.result.serverInfo && init.result.serverInfo.name === "kanoobi-mcp-server", JSON.stringify(init));
console.log("  serverInfo:", JSON.stringify(init.result?.serverInfo), "protocol:", init.result?.protocolVersion);
notify("notifications/initialized", {});

const list = await rpc("tools/list", {});
const names = (list.result?.tools ?? []).map((t) => t.name).sort();
const expected = ["check_domain_availability", "create_logo_to_live_bundle", "get_ai_deployment_guide", "get_kanoobi_pricing_and_vat", "recommend_kanoobi_plan"];
check("tools/list has 5 tools", JSON.stringify(names) === JSON.stringify(expected), JSON.stringify(names));
console.log("  tools:", names.join(", "));

async function call(name, args) {
  const r = await rpc("tools/call", { name, arguments: args });
  scan("tools/call " + name, r);
  return r;
}

let r = await call("check_domain_availability", { domain: "kanoobi-mcp-test-zz91.co.za" });
let sc = r.result?.structuredContent;
check("check_domain_availability available", sc && sc.status === "available" && sc.pricing.registration.startsWith("R97"), JSON.stringify(r).slice(0, 600));
console.log("  ->", sc?.domain, sc?.status, sc?.pricing?.registration, sc?.register_url, "via", sc?.checked_via);
r = await call("check_domain_availability", { domain: "https://www.google.com/" });
sc = r.result?.structuredContent;
check("check_domain_availability taken", sc && sc.status === "taken", JSON.stringify(r).slice(0, 400));
console.log("  ->", sc?.domain, sc?.status);
r = await call("check_domain_availability", { domain: "bad domain!" });
check("check_domain_availability invalid -> isError", r.result?.isError === true || r.error, JSON.stringify(r).slice(0, 300));

for (const [type, plan] of [["static_ai_html", "Starter Hosting"], ["wordpress_ai", "WordPress AI-Ready"], ["woocommerce_store", "Business & WooCommerce"], ["phone_first_business", "WordPress AI-Ready"], ["agency_multisite", "Agency / Multi-Site"]]) {
  r = await call("recommend_kanoobi_plan", { country: "Nigeria", site_type: type, needs_email: true, needs_design: type === "phone_first_business", monthly_budget_zar: 150 });
  sc = r.result?.structuredContent;
  check("recommend_kanoobi_plan " + type + " -> " + plan, sc && sc.recommended_plan.name === plan, JSON.stringify(r).slice(0, 400));
}
r = await call("recommend_kanoobi_plan", { country: "South Africa", site_type: "wordpress_ai" });
sc = r.result?.structuredContent;
check("recommend SA VAT note", sc && /15%/.test(sc.vat), JSON.stringify(sc?.vat));
console.log("  -> SA:", sc?.vat);
r = await call("recommend_kanoobi_plan", { country: "Kenya", site_type: "static_ai_html" });
sc = r.result?.structuredContent;
check("recommend Kenya VAT note", sc && /0%/.test(sc.vat), JSON.stringify(sc?.vat));
console.log("  -> Kenya:", sc?.recommended_plan?.name, sc?.recommended_plan?.monthly_price, "|", sc?.vat);
r = await call("recommend_kanoobi_plan", { site_type: "spaceship" });
check("recommend invalid site_type -> isError", r.result?.isError === true, JSON.stringify(r).slice(0, 300));

r = await call("create_logo_to_live_bundle", { business_name: "Sunrise Bakery", domain: "sunrisebakery.co.za", ai_tool: "canva", country: "Ghana", brand_colors: ["#02223A", "#FF5A00"], logo_url_or_notes: "Round sun logo, PNG", pages: ["Home", "Menu", "Contact"] });
sc = r.result?.structuredContent;
check("create_logo_to_live_bundle", sc && sc.bundle && sc.bundle.business_name === "Sunrise Bakery" && sc.bundle.website_brief_url === "https://kanoobi.com/website-brief/" && sc.checklist_phone.length > 3 && sc.bundle.recommended_hosting.name === "WordPress AI-Ready", JSON.stringify(r).slice(0, 600));
console.log("  ->", sc?.bundle?.bundle_type, sc?.bundle?.domain, sc?.bundle?.recommended_hosting?.name, sc?.bundle?.checkout_url);

for (const tool of ["chatgpt", "claude", "lovable", "bolt", "v0", "cursor", "canva", "grok", "gemini", "phone_wordpress"]) {
  r = await call("get_ai_deployment_guide", { ai_tool: tool, country: "South Africa" });
  sc = r.result?.structuredContent;
  check("get_ai_deployment_guide " + tool, sc && Array.isArray(sc.steps) && sc.steps.length >= 5 && /^https:\/\/kanoobi\.com\//.test(sc.full_guide_url), JSON.stringify(r).slice(0, 300));
}
r = await call("get_ai_deployment_guide", { ai_tool: "unknown-tool" });
check("guide invalid tool -> isError", r.result?.isError === true, JSON.stringify(r).slice(0, 300));

r = await call("get_kanoobi_pricing_and_vat", {});
sc = r.result?.structuredContent;
check("get_kanoobi_pricing_and_vat", sc && sc.hosting_plans.length === 4 && sc.domains.length >= 10 && sc.support.email === "hello@kanoobi.com", JSON.stringify(r).slice(0, 400));
console.log("  ->", sc?.hosting_plans?.map((p) => p.name + " " + p.monthly).join(" | "));

child.kill();
console.log(failures ? "\n" + failures + " FAILED" : "\nALL TESTS PASSED");
process.exit(failures ? 1 : 0);
