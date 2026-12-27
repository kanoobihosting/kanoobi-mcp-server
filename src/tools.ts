import {
  ADDONS, AFRICAN_COUNTRIES, BRIEF_URL, GUIDES, GUIDE_ALIASES, PLANS, PORTAL, SITE, SUPPORT_EMAIL,
  TERMS_NOTE, TLDS, VAT_NOTE,
} from "./data.js";

export interface ToolResult {
  [key: string]: unknown;
  content: { type: "text"; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

function ok(data: Record<string, unknown>, summary: string): ToolResult {
  return {
    content: [{ type: "text", text: summary + "\n\n" + JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function fail(message: string): ToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

function clean(v: unknown, max = 200): string {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function normCountry(c: string): string {
  return c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
}

const COUNTRY_ALIASES: Record<string, string> = {
  "za": "South Africa", "rsa": "South Africa", "south africa": "South Africa", "suid afrika": "South Africa",
  "ivory coast": "Cote d'Ivoire", "cote d ivoire": "Cote d'Ivoire",
  "cape verde": "Cabo Verde", "drc": "Democratic Republic of the Congo", "dr congo": "Democratic Republic of the Congo",
  "congo kinshasa": "Democratic Republic of the Congo", "republic of the congo": "Congo", "congo brazzaville": "Congo",
  "swaziland": "Eswatini", "the gambia": "Gambia",
};

export function resolveCountry(raw: unknown): { country: string; in_africa: boolean | null; is_south_africa: boolean } {
  const c = clean(raw, 80);
  if (!c) return { country: "", in_africa: null, is_south_africa: false };
  const n = normCountry(c);
  let match = COUNTRY_ALIASES[n];
  if (!match) match = AFRICAN_COUNTRIES.find((x) => normCountry(x) === n) ?? "";
  if (match) return { country: match, in_africa: true, is_south_africa: match === "South Africa" };
  return { country: c, in_africa: false, is_south_africa: false };
}

export function vatForCountry(raw: unknown) {
  const r = resolveCountry(raw);
  if (r.is_south_africa) {
    return { billing_country: r.country, vat: "15% South African VAT is added at checkout for South African billing addresses.", vat_rate_at_checkout: "15%" };
  }
  if (r.in_africa === true) {
    return { billing_country: r.country, vat: "No SA VAT is added for qualifying clients in the rest of Africa (0% SA VAT, zero-rated export, subject to non-resident verification). Prices are shown in ZAR excl. VAT.", vat_rate_at_checkout: "0%" };
  }
  return { billing_country: r.country || "not specified", vat: VAT_NOTE, vat_rate_at_checkout: "15% only if the billing address is in South Africa" };
}

/* ---------------- Domain availability ---------------- */

interface DomainRow {
  domain: string; tld: string; status: string; available: boolean;
  register_price: string; renew_price: string; register_url: string; transfer_url: string;
}

async function fetchJson(url: string, timeoutMs: number, headers: Record<string, string> = {}): Promise<{ code: number; json: any }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "KANOOBI-MCP/1.0 (+https://kanoobi.com)", ...headers }, redirect: "follow" });
    let json: any = null;
    try { json = await res.json(); } catch { json = null; }
    return { code: res.status, json };
  } catch {
    return { code: 0, json: null };
  } finally {
    clearTimeout(t);
  }
}

export function parseDomain(raw: unknown): { sld: string; tld: string; domain: string } | { error: string } {
  let q = clean(raw, 300).toLowerCase();
  q = q.replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/[/?#].*$/, "").replace(/\s+/g, "").replace(/^www\./, "").replace(/^\.+|\.+$/g, "");
  if (!q) return { error: "Please provide a domain name, for example yourbusiness.co.za." };
  if (q.length > 253 || !/^[a-z0-9.-]+$/.test(q) || q.includes("..")) return { error: "Please use only letters, numbers, hyphens and dots in the domain name." };
  const tlds = TLDS.map((t) => t.tld).sort((a, b) => b.length - a.length);
  let tld = "";
  let sld = q;
  for (const t of tlds) {
    if (q.endsWith("." + t)) { tld = t; sld = q.slice(0, -(t.length + 1)); break; }
  }
  if (!tld) {
    if (q.includes(".")) {
      const parts = q.split(".");
      sld = parts[0];
      tld = parts.slice(1).join(".");
    } else {
      tld = "co.za";
    }
  }
  if (sld.includes(".")) sld = sld.split(".")[0];
  if (!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(sld)) return { error: "Please use only letters, numbers and hyphens in the domain name." };
  return { sld, tld, domain: sld + "." + tld };
}

async function fallbackLookup(domain: string, tld: string): Promise<string> {
  const info = TLDS.find((t) => t.tld === tld);
  if (info?.rdap) {
    const r = await fetchJson(info.rdap + encodeURIComponent(domain), 6000, { Accept: "application/rdap+json, application/json" });
    if (r.code === 200) return "taken";
    if (r.code === 404) return "available";
  }
  const d = await fetchJson("https://cloudflare-dns.com/dns-query?name=" + encodeURIComponent(domain) + "&type=NS", 6000, { accept: "application/dns-json" });
  if (d.json && typeof d.json.Status === "number") {
    if (d.json.Status === 3) return "available";
    if (d.json.Status === 0 && Array.isArray(d.json.Answer) && d.json.Answer.length) return "taken";
  }
  return "unknown";
}

function priceFor(tld: string) {
  const info = TLDS.find((t) => t.tld === tld);
  return info
    ? { registration: info.registration + " excl. VAT", renewal: info.renewal + " excl. VAT", offered_by_kanoobi: true }
    : { registration: "Not offered for registration by KANOOBI", renewal: "", offered_by_kanoobi: false };
}

export async function checkDomainAvailability(args: { domain?: unknown }) {
  const p = parseDomain(args?.domain);
  if ("error" in p) return fail(p.error);

  let primary: DomainRow | null = null;
  let alternatives: DomainRow[] = [];
  let source = "kanoobi.com live domain check";
  const live = await fetchJson(SITE + "/wp-json/kanoobi/v1/domain-check?q=" + encodeURIComponent(p.domain), 15000);
  if (live.code === 200 && live.json && live.json.primary) {
    primary = live.json.primary;
    alternatives = Array.isArray(live.json.alternatives) ? live.json.alternatives : [];
  } else {
    source = "direct RDAP / DNS lookup (kanoobi.com live check unavailable)";
    const status = await fallbackLookup(p.domain, p.tld);
    const q = encodeURIComponent(p.domain);
    const pr = priceFor(p.tld);
    primary = {
      domain: p.domain, tld: "." + p.tld, status, available: status === "available",
      register_price: pr.registration, renew_price: pr.renewal,
      register_url: SITE + "/domains?domain=" + q,
      transfer_url: SITE + "/domains?domain=" + q,
    };
  }
  const pr = priceFor(p.tld);
  const statusText = primary!.status === "available" ? "appears to be AVAILABLE" : primary!.status === "taken" ? "is already REGISTERED (taken)" : "could not be confirmed right now";
  const data = {
    domain: primary!.domain,
    status: primary!.status,
    available: primary!.status === "available",
    pricing: { registration: pr.registration, renewal: pr.renewal, offered_by_kanoobi: pr.offered_by_kanoobi, currency: "ZAR", vat: VAT_NOTE },
    register_url: pr.offered_by_kanoobi ? SITE + "/domains?domain=" + encodeURIComponent(primary!.domain) : SITE + "/domains",
    transfer_url: SITE + "/domains?domain=" + encodeURIComponent(primary!.domain),
    domain_search_url: SITE + "/domains?domain=" + encodeURIComponent(primary!.domain),
    alternatives: alternatives.map((a) => ({
      domain: a.domain, status: a.status, available: a.status === "available",
      registration: a.register_price + " excl. VAT", renewal: a.renew_price + " excl. VAT", register_url: SITE + "/domains?domain=" + encodeURIComponent(a.domain),
    })),
    note_if_taken: primary!.status === "taken" ? "If you already own this domain, you can transfer it to KANOOBI or point its DNS to KANOOBI hosting." : undefined,
    checked_via: source,
    disclaimer: "Availability is a live indication. Final availability is confirmed at checkout.",
  };
  return ok(data, primary!.domain + " " + statusText + "." + (pr.offered_by_kanoobi ? " Registration " + pr.registration + ", renewal " + pr.renewal + " excl. VAT." : ""));
}

/* ---------------- Plan recommendation ---------------- */

const SITE_TYPES: Record<string, { plan: string; label: string }> = {
  static_ai_html: { plan: "starter", label: "Static or custom AI-built HTML/CSS/JS site" },
  wordpress_ai: { plan: "wordpress_ai_ready", label: "WordPress site, including AI-built WordPress designs" },
  woocommerce_store: { plan: "business_woocommerce", label: "WooCommerce online store" },
  phone_first_business: { plan: "wordpress_ai_ready", label: "Phone-first business website on WordPress" },
  agency_multisite: { plan: "agency_multisite", label: "Agency or multi-site hosting" },
};

const SITE_TYPE_ALIASES: Record<string, string> = {
  static: "static_ai_html", html: "static_ai_html", ai_html: "static_ai_html", landing_page: "static_ai_html", portfolio: "static_ai_html",
  wordpress: "wordpress_ai", wp: "wordpress_ai", blog: "wordpress_ai",
  store: "woocommerce_store", shop: "woocommerce_store", ecommerce: "woocommerce_store", woocommerce: "woocommerce_store", online_store: "woocommerce_store",
  phone: "phone_first_business", mobile: "phone_first_business", business: "phone_first_business", small_business: "phone_first_business",
  agency: "agency_multisite", multisite: "agency_multisite", multi_site: "agency_multisite",
};

function asBool(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return ["true", "yes", "y", "1"].includes(v.toLowerCase().trim());
  return false;
}

export function recommendPlan(args: { country?: unknown; site_type?: unknown; monthly_budget_zar?: unknown; needs_email?: unknown; needs_design?: unknown }) {
  const rawType = clean(args?.site_type, 60).toLowerCase().replace(/[\s-]+/g, "_");
  const typeKey = SITE_TYPES[rawType] ? rawType : SITE_TYPE_ALIASES[rawType] ?? "";
  if (!typeKey) {
    return fail("Please provide site_type as one of: " + Object.keys(SITE_TYPES).join(", ") + ".");
  }
  const st = SITE_TYPES[typeKey];
  const plan = PLANS[st.plan];
  const vat = vatForCountry(args?.country);
  const needsEmail = asBool(args?.needs_email);
  const needsDesign = asBool(args?.needs_design);
  const budgetRaw = args?.monthly_budget_zar;
  const budget = typeof budgetRaw === "number" ? budgetRaw : typeof budgetRaw === "string" && budgetRaw.trim() !== "" ? Number(budgetRaw.replace(/[^0-9.]/g, "")) : NaN;

  const addons: Record<string, unknown>[] = [];
  if (needsEmail) {
    addons.push({ ...ADDONS.business_email, note: plan.id === "agency_multisite" ? "Agency / Multi-Site does not list email accounts, so Business Email can be added." : plan.name + " already includes email accounts on your domain; Business Email is optional if you want a standalone email plan." });
  }
  if (needsDesign) addons.push({ ...ADDONS.monthly_wordpress_design, brief_url: BRIEF_URL });

  let budget_note: string | undefined;
  if (!Number.isNaN(budget) && budget > 0) {
    budget_note = budget >= plan.monthly_zar
      ? "Your monthly budget of R" + budget + " covers " + plan.name + " at " + plan.price_label + "."
      : "Your monthly budget of R" + budget + " is below " + plan.name + " at " + plan.price_label + ". " +
        (plan.monthly_zar > 75 ? "If your site can be a static AI-built site, Starter Hosting at R75/mo excl. VAT is the lowest-cost option." : "Starter Hosting at R75/mo excl. VAT is the lowest-cost KANOOBI hosting plan.");
  }

  const data = {
    site_type: typeKey,
    site_type_label: st.label,
    country: vat.billing_country,
    recommended_plan: {
      name: plan.name,
      monthly_price: plan.price_label,
      annual_price: plan.annual_label + " (2 months free, includes a free .co.za domain for the first year)",
      summary: plan.summary,
      includes: plan.includes,
      order_url: plan.order_url,
      plan_page: plan.page_url,
    },
    add_ons: addons,
    budget_note,
    vat: vat.vat,
    vat_rules: VAT_NOTE,
    terms: TERMS_NOTE,
    servers: "Hosted on servers in South Africa, serving South Africa and all 54 African countries.",
    help: { ask_ai: SITE + " (click Ask AI)", email: SUPPORT_EMAIL, pricing_page: SITE + "/pricing" },
  };
  return ok(data, "Recommended: " + plan.name + " at " + plan.price_label + " for " + st.label.toLowerCase() + ". Order: " + plan.order_url);
}

/* ---------------- Logo-to-Live bundle ---------------- */

function listOfStrings(v: unknown, max = 20): string[] {
  if (Array.isArray(v)) return v.map((x) => clean(x, 120)).filter(Boolean).slice(0, max);
  if (typeof v === "string" && v.trim()) return v.split(/[,;\n]/).map((x) => clean(x, 120)).filter(Boolean).slice(0, max);
  return [];
}

export function createLogoToLiveBundle(args: {
  business_name?: unknown; domain?: unknown; ai_tool?: unknown; country?: unknown;
  brand_colors?: unknown; logo_url_or_notes?: unknown; pages?: unknown;
}) {
  const business = clean(args?.business_name, 120);
  if (!business) return fail("Please provide business_name.");
  const pd = parseDomain(args?.domain);
  if ("error" in pd) return fail(pd.error);
  const toolRaw = clean(args?.ai_tool, 60);
  const guideKey = GUIDE_ALIASES[toolRaw.toLowerCase()] ?? "";
  const guide = GUIDES.find((g) => g.key === guideKey);
  const colors = listOfStrings(args?.brand_colors, 10);
  const logo = clean(args?.logo_url_or_notes, 500);
  const pages = listOfStrings(args?.pages, 20);
  const pageList = pages.length ? pages : ["Home", "About", "Services", "Contact"];
  const vat = vatForCountry(args?.country);
  const isWp = guide ? guide.recommended_plan === "wordpress_ai_ready" : false;
  const plan = PLANS[isWp ? "wordpress_ai_ready" : "starter"];
  const pr = priceFor(pd.tld);
  const q = encodeURIComponent(pd.domain);

  const bundle = {
    bundle_type: "KANOOBI Logo-to-Live Launch Bundle",
    created_at: new Date().toISOString(),
    business_name: business,
    domain: pd.domain,
    domain_pricing: { registration: pr.registration, renewal: pr.renewal },
    domain_check_url: SITE + "/domains?domain=" + q,
    domain_register_url: pr.offered_by_kanoobi ? SITE + "/domains?domain=" + q : SITE + "/domains",
    ai_tool: guide ? guide.tool : toolRaw || "not specified",
    country: vat.billing_country,
    brand: {
      logo: logo || "Not provided yet. Upload your logo as a PNG (transparent background preferred) plus a square icon for the browser tab.",
      colors: colors.length ? colors : ["Not provided yet. List your main brand colours as HEX codes, for example #02223A."],
    },
    pages: pageList,
    recommended_hosting: { name: plan.name, price: plan.price_label, order_url: plan.order_url },
    checkout_url: plan.order_url,
    website_brief_url: BRIEF_URL,
    deployment_guide_url: guide ? guide.guide_url : SITE + "/ai-website-hosting",
  };

  const checklist_phone = [
    "Save this bundle (copy the JSON) so your logo, colours, domain and pages stay together.",
    "Check " + pd.domain + " with check_domain_availability or at " + bundle.domain_check_url + ".",
    "Order " + plan.name + " (" + plan.price_label + ") on your phone: " + plan.order_url,
    "Register " + pd.domain + " or connect a domain you already own.",
    isWp
      ? "Open WordPress in your phone browser (yourdomain/wp-admin), upload your logo, set brand colours, and add these pages: " + pageList.join(", ") + "."
      : "Download your AI-built site files to your phone, ZIP them, and upload the ZIP to public_html with the cPanel File Manager in your phone browser, then Extract.",
    "Add your logo to the header and use your brand colours across the site.",
    "Turn on free AutoSSL (https), preview on your phone, and publish.",
    "Want KANOOBI to design it for you? Send your brief at " + BRIEF_URL + ".",
  ];
  const checklist_desktop = [
    "Keep this bundle JSON next to your logo and website files.",
    "Confirm " + pd.domain + " is available and register it with KANOOBI, or point your existing domain to KANOOBI.",
    "Order " + plan.name + " (" + plan.price_label + "): " + plan.order_url,
    isWp
      ? "Log in to WordPress, upload the logo under Appearance, set brand colours, and build these pages: " + pageList.join(", ") + "."
      : "Export the production files from " + (guide ? guide.tool : "your AI tool") + ", ZIP them with index.html at the top level, upload to public_html via cPanel File Manager (or Git auto-deploy / scoped FTPS via Safe AI-Connect), and Extract.",
    "Place the logo in the header, apply brand colours, and check every page: " + pageList.join(", ") + ".",
    "Turn on free AutoSSL, test on desktop and mobile, and publish.",
    "Optional: hand the design to KANOOBI via " + BRIEF_URL + ".",
  ];

  const data = { bundle, checklist_phone, checklist_desktop, vat: vat.vat, terms: TERMS_NOTE, support: { email: SUPPORT_EMAIL, ask_ai: SITE } };
  return ok(data, "Logo-to-Live Launch Bundle for " + business + " (" + pd.domain + "). Recommended hosting: " + plan.name + " at " + plan.price_label + ". Checkout: " + plan.order_url);
}

/* ---------------- Deployment guides ---------------- */

export function getDeploymentGuide(args: { ai_tool?: unknown; country?: unknown }) {
  const raw = clean(args?.ai_tool, 60).toLowerCase();
  const key = GUIDE_ALIASES[raw] ?? GUIDE_ALIASES[raw.replace(/[\s-]+/g, "_")] ?? "";
  const guide = GUIDES.find((g) => g.key === key);
  if (!guide) {
    return fail("Please provide ai_tool as one of: chatgpt, claude, lovable, bolt, v0, cursor, canva, grok, gemini, phone_wordpress.");
  }
  const plan = PLANS[guide.recommended_plan];
  const vat = vatForCountry(args?.country);
  const data = {
    ai_tool: guide.tool,
    answer: "To put a website built with " + guide.tool + " live on your own domain in Africa, export the finished site, host it on KANOOBI (" + plan.name + ", " + plan.price_label + "), connect your .co.za, .africa, .com or local African domain, upload the files or build in WordPress, and turn on free SSL.",
    steps: guide.steps.map((s, i) => (i + 1) + ". " + s),
    recommended_plan: { name: plan.name, price: plan.price_label, order_url: plan.order_url },
    full_guide_url: guide.guide_url,
    ai_website_hosting_url: SITE + "/ai-website-hosting",
    country: vat.billing_country,
    vat: vat.vat,
    help: "Ask AI on " + SITE + " or email " + SUPPORT_EMAIL + ".",
  };
  return ok(data, data.answer + " Full guide: " + guide.guide_url);
}

/* ---------------- Pricing ---------------- */

export function getPricingAndVat(args: { country?: unknown } = {}) {
  const vat = vatForCountry(args?.country);
  const data = {
    currency: "ZAR",
    prices_shown: "excl. VAT",
    hosting_plans: Object.values(PLANS).map((p) => ({
      name: p.name, monthly: p.price_label, annual: p.annual_label, summary: p.summary, includes: p.includes, order_url: p.order_url, page_url: p.page_url,
    })),
    annual_note: "Annual hosting plans cost 10 x the monthly price (2 months free) and include a free .co.za domain for the first year.",
    domains: TLDS.map((t) => ({ tld: "." + t.tld, registration: t.registration + " excl. VAT", renewal: t.renewal + " excl. VAT" })),
    domain_notes: [".co.za transfers to KANOOBI: R0.", "If your local African domain extension is not offered for registration, keep it with your current registrar and point its DNS to KANOOBI hosting."],
    domain_search_url: SITE + "/domains",
    add_ons: Object.values(ADDONS),
    vat_rules: VAT_NOTE,
    vat_for_country: vat,
    servers: "KANOOBI runs on servers in South Africa and serves South Africa and all 54 African countries.",
    terms: TERMS_NOTE,
    refunds: "Once a billing period is paid, that paid time frame is purchased. You can cancel at any time to stop the next renewal and keep service until the end of the period already paid for.",
    support: { email: SUPPORT_EMAIL, website: SITE, ask_ai: "Click Ask AI on " + SITE + " for help any time.", client_portal: PORTAL },
    pricing_page: SITE + "/pricing",
  };
  return ok(data, "KANOOBI pricing in ZAR excl. VAT: Starter Hosting R75/mo, WordPress AI-Ready R99/mo, Business & WooCommerce R199/mo, Agency / Multi-Site R499/mo, Business Email from R49/mo, Monthly WordPress Design R299/mo. " + VAT_NOTE);
}
