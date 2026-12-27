/**
 * KANOOBI public catalogue data (Phase 1).
 * All prices are ZAR excl. VAT. Source: live kanoobi.com pricing, /llms.txt and the
 * kanoobi.com domain search (checked 27 Dec 2026).
 */

export const SITE = "https://kanoobi.com";
export const PORTAL = "https://my.kanoobi.com";
export const SUPPORT_EMAIL = "hello@kanoobi.com";
export const BRIEF_URL = "https://kanoobi.com/website-brief/";
export const MCP_ENDPOINT = "https://kanoobi.com/mcp";

export const VAT_NOTE =
  "All prices are in ZAR excl. VAT. 15% South African VAT is added at checkout for South African billing addresses only. " +
  "Qualifying clients in the rest of Africa are charged 0% SA VAT (zero-rated export, subject to non-resident verification).";

export const TERMS_NOTE =
  "Month-to-month, no lock-in contracts, cancel at any time. No setup fees on hosting plans or monthly WordPress design packages.";

export interface Plan {
  id: string;
  name: string;
  monthly_zar: number;
  annual_zar: number;
  price_label: string;
  annual_label: string;
  summary: string;
  includes: string[];
  order_url: string;
  page_url: string;
}

export const PLANS: Record<string, Plan> = {
  starter: {
    id: "starter",
    name: "Starter Hosting",
    monthly_zar: 75,
    annual_zar: 750,
    price_label: "R75/mo excl. VAT",
    annual_label: "R750/yr excl. VAT",
    summary: "Everyday business sites and AI-built static or custom sites (HTML/CSS/JS, Lovable, Bolt, v0, Cursor, ChatGPT exports).",
    includes: ["1 website", "5 GB SSD storage", "5 email accounts", "Free AutoSSL", "Safe AI-Connect: Git auto-deploy & scoped FTPS", "Guided AI bot onboarding"],
    order_url: PORTAL + "/cart.php?a=add&pid=1",
    page_url: SITE + "/hosting",
  },
  wordpress_ai_ready: {
    id: "wordpress_ai_ready",
    name: "WordPress AI-Ready",
    monthly_zar: 99,
    annual_zar: 990,
    price_label: "R99/mo excl. VAT",
    annual_label: "R990/yr excl. VAT",
    summary: "WordPress installed automatically; managed WordPress and AI-built WordPress designs.",
    includes: ["1 WordPress site", "15 GB SSD storage", "10 email accounts", "Free AutoSSL", "Daily backups", "WordPress Application Passwords for AI content & SEO tools"],
    order_url: PORTAL + "/cart.php?a=add&pid=2",
    page_url: SITE + "/wordpress-hosting",
  },
  business_woocommerce: {
    id: "business_woocommerce",
    name: "Business & WooCommerce",
    monthly_zar: 199,
    annual_zar: 1990,
    price_label: "R199/mo excl. VAT",
    annual_label: "R1,990/yr excl. VAT",
    summary: "Growing businesses and WooCommerce online stores.",
    includes: ["Up to 3 sites or 1 store", "30 GB SSD storage", "25 email accounts", "Free AutoSSL", "Staging + daily backups", "Safe AI-Connect with WordPress Application Passwords"],
    order_url: PORTAL + "/cart.php?a=add&pid=3",
    page_url: SITE + "/woocommerce-hosting",
  },
  agency_multisite: {
    id: "agency_multisite",
    name: "Agency / Multi-Site",
    monthly_zar: 499,
    annual_zar: 4990,
    price_label: "R499/mo excl. VAT",
    annual_label: "R4,990/yr excl. VAT",
    summary: "Agencies and AI builders hosting several client sites.",
    includes: ["Up to 10 sites", "60 GB SSD storage", "Free AutoSSL", "Daily backups", "Managed WordPress updates", "Safe AI-Connect with WordPress Application Passwords"],
    order_url: PORTAL + "/cart.php?a=add&pid=4",
    page_url: SITE + "/agency-multi-site-hosting",
  },
};

export const ADDONS = {
  business_email: {
    id: "business_email",
    name: "Business Email",
    price_label: "from R49/mo excl. VAT",
    summary: "Professional email on your own domain, works with or without a hosting plan.",
    order_url: PORTAL + "/cart.php?a=add&pid=5",
    page_url: SITE + "/email",
  },
  monthly_wordpress_design: {
    id: "monthly_wordpress_design",
    name: "Basic WordPress Website Design (monthly)",
    price_label: "R299/mo excl. VAT",
    summary: "KANOOBI designs your WordPress website for you, month-to-month, no setup fees.",
    order_url: PORTAL + "/cart.php?a=add&pid=6",
    page_url: SITE + "/web-design",
  },
};

export interface TldInfo {
  tld: string;
  registration: string;
  renewal: string;
  rdap: string;
}

export const TLDS: TldInfo[] = [
  { tld: "co.za", registration: "R97 once-off", renewal: "R121/yr", rdap: "" },
  { tld: "org.za", registration: "R97 once-off", renewal: "R121/yr", rdap: "" },
  { tld: "net.za", registration: "R97 once-off", renewal: "R121/yr", rdap: "" },
  { tld: "web.za", registration: "R97 once-off", renewal: "R121/yr", rdap: "" },
  { tld: "africa", registration: "R230 once-off", renewal: "R315/yr", rdap: "https://rdap.nic.africa/rdap/domain/" },
  { tld: "africa.com", registration: "R242 once-off", renewal: "R267/yr", rdap: "" },
  { tld: "com", registration: "R308 once-off", renewal: "R330/yr", rdap: "https://rdap.verisign.com/com/v1/domain/" },
  { tld: "net", registration: "R330 once-off", renewal: "R374/yr", rdap: "https://rdap.verisign.com/net/v1/domain/" },
  { tld: "org", registration: "R330 once-off", renewal: "R352/yr", rdap: "https://rdap.publicinterestregistry.org/rdap/domain/" },
  { tld: "capetown", registration: "R364 once-off", renewal: "R401/yr", rdap: "https://rdap.nic.capetown/rdap/domain/" },
  { tld: "joburg", registration: "R364 once-off", renewal: "R401/yr", rdap: "https://rdap.nic.joburg/rdap/domain/" },
  { tld: "durban", registration: "R364 once-off", renewal: "R401/yr", rdap: "https://rdap.nic.durban/rdap/domain/" },
  { tld: "ai", registration: "R4,096 (2 yrs)", renewal: "R4,449 (2 yrs)", rdap: "https://rdap.identitydigital.services/rdap/domain/" },
];

export const AFRICAN_COUNTRIES = [
  "Algeria", "Angola", "Benin", "Botswana", "Burkina Faso", "Burundi", "Cabo Verde", "Cameroon",
  "Central African Republic", "Chad", "Comoros", "Congo", "Democratic Republic of the Congo", "Djibouti",
  "Egypt", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea",
  "Guinea-Bissau", "Cote d'Ivoire", "Kenya", "Lesotho", "Liberia", "Libya", "Madagascar", "Malawi", "Mali",
  "Mauritania", "Mauritius", "Morocco", "Mozambique", "Namibia", "Niger", "Nigeria", "Rwanda",
  "Sao Tome and Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan",
  "Sudan", "Tanzania", "Togo", "Tunisia", "Uganda", "Zambia", "Zimbabwe",
];

export interface Guide {
  key: string;
  tool: string;
  guide_url: string;
  recommended_plan: string;
  steps: string[];
}

const STATIC_UPLOAD = [
  "Log in to your KANOOBI ClientZone at https://my.kanoobi.com and open cPanel for your hosting plan.",
  "Open File Manager, go to public_html, and upload your ZIP file (or the individual files).",
  "Right-click the ZIP and choose Extract so that index.html sits directly inside public_html.",
  "Make sure image paths in the code match the uploaded file names (for example images/logo.png).",
];

export const GUIDES: Guide[] = [
  {
    key: "chatgpt",
    tool: "ChatGPT",
    guide_url: SITE + "/how-to-publish-a-website-built-with-chatgpt-live-on-your-own-domain-in-africa",
    recommended_plan: "starter",
    steps: [
      "Ask ChatGPT for the complete final code of each file separately: index.html, styles.css and script.js, plus any extra pages.",
      "Save each file with its exact name in a plain text or code editor (a code editor app works on a phone). Keep the home page named index.html.",
      "Download images into an images folder and open index.html on your device to check the layout.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) for a static site, or WordPress AI-Ready (R99/mo excl. VAT) if ChatGPT built you a WordPress site.",
      "Register a .co.za, .africa or .com domain with KANOOBI, or point a domain you already own to KANOOBI.",
      ...STATIC_UPLOAD,
      "Turn on the free SSL certificate (AutoSSL), then check the site on a phone and a desktop.",
    ],
  },
  {
    key: "claude",
    tool: "Claude / Claude Code",
    guide_url: SITE + "/how-to-publish-a-website-built-with-claude-or-claude-code-live-in-africa",
    recommended_plan: "starter",
    steps: [
      "Ask Claude for the final production files, or run the production build in Claude Code (for example npm run build) to create a dist or build folder.",
      "If the project is a framework app (React, Next.js, Vite), export it as static files so it can run on standard hosting.",
      "ZIP the finished files with index.html at the top level.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) for static sites, or WordPress AI-Ready (R99/mo excl. VAT) for WordPress.",
      "Register or connect your domain (.co.za, .africa, .com or your local African domain).",
      ...STATIC_UPLOAD,
      "Developers can also deploy with Git auto-deploy or a scoped FTPS deploy account through Safe AI-Connect.",
      "Turn on free AutoSSL and test the live site on mobile and desktop.",
    ],
  },
  {
    key: "lovable",
    tool: "Lovable",
    guide_url: SITE + "/how-to-host-a-lovable-ai-website-on-your-own-domain-in-africa",
    recommended_plan: "starter",
    steps: [
      "In Lovable, connect your project to GitHub and export or download the project code.",
      "Run the production build (npm install, then npm run build) to generate the static dist folder. Lovable apps are usually React + Vite static sites.",
      "ZIP the contents of the dist folder so index.html is at the top level.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) and register or connect your domain.",
      ...STATIC_UPLOAD,
      "If your app uses client-side routes, add an .htaccess rewrite that sends unknown paths to index.html.",
      "Turn on free AutoSSL and check the site on a phone.",
    ],
  },
  {
    key: "bolt",
    tool: "Bolt.new",
    guide_url: SITE + "/how-to-publish-a-bolt-new-ai-website-live-on-your-own-domain-in-africa",
    recommended_plan: "starter",
    steps: [
      "In Bolt, download the project (Export / Download) or push it to GitHub.",
      "Build the production version (npm run build) and use the generated static output folder (dist or build).",
      "ZIP the output with index.html at the top level.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) and register or connect your domain.",
      ...STATIC_UPLOAD,
      "Turn on free AutoSSL and test on mobile and desktop.",
    ],
  },
  {
    key: "v0",
    tool: "v0",
    guide_url: SITE + "/how-to-publish-a-v0-by-vercel-ai-website-live-on-your-own-domain-in-africa",
    recommended_plan: "starter",
    steps: [
      "In v0, download the code or push it to GitHub.",
      "For a Next.js project, set output: 'export' in next.config and run npm run build to create a static out folder. Plain HTML/React exports can be built normally.",
      "ZIP the static output with index.html at the top level.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) and register or connect your domain.",
      ...STATIC_UPLOAD,
      "Turn on free AutoSSL and check every page loads on its own URL.",
    ],
  },
  {
    key: "cursor",
    tool: "Cursor",
    guide_url: SITE + "/how-to-host-a-cursor-ai-built-website-on-your-own-domain-in-africa",
    recommended_plan: "starter",
    steps: [
      "In Cursor, finish the site and create the production build (static files, or a WordPress theme/site).",
      "ZIP the static output with index.html at the top level, or export the WordPress content.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) for static sites or WordPress AI-Ready (R99/mo excl. VAT) for WordPress.",
      "Register or connect your domain.",
      ...STATIC_UPLOAD,
      "Developers can use Git auto-deploy or a scoped FTPS deploy account through Safe AI-Connect for repeat deploys.",
      "Turn on free AutoSSL and test the live site.",
    ],
  },
  {
    key: "canva",
    tool: "Canva",
    guide_url: SITE + "/design-free-logo-canva-ai-launch-wordpress-kanoobi",
    recommended_plan: "wordpress_ai_ready",
    steps: [
      "Design your logo in Canva (Canva AI can help) and download it as a PNG with a transparent background.",
      "If you built a Canva website, note that Canva sites are hosted by Canva; for full control on your own domain, rebuild the pages in WordPress on KANOOBI using the same text, images and colours.",
      "Choose KANOOBI WordPress AI-Ready (R99/mo excl. VAT), which installs WordPress automatically.",
      "Register a .co.za, .africa or .com domain with KANOOBI.",
      "In WordPress, upload your logo under Appearance, set your brand colours, and add your pages (Home, About, Services, Contact).",
      "Turn on free AutoSSL, check the site on your phone, and publish.",
    ],
  },
  {
    key: "grok",
    tool: "Grok",
    guide_url: SITE + "/build-logo-wordpress-website-phone-grok-ai-kanoobi-hosting",
    recommended_plan: "wordpress_ai_ready",
    steps: [
      "Ask Grok to plan your logo idea, page structure and page text for your business.",
      "Create the logo (Grok or another logo tool) and download it as a PNG.",
      "If Grok wrote HTML code, save it as index.html, styles.css and script.js; if you prefer WordPress, use Grok's page text in WordPress.",
      "Choose KANOOBI Starter Hosting (R75/mo excl. VAT) for HTML sites or WordPress AI-Ready (R99/mo excl. VAT) for WordPress.",
      "Register or connect your domain, then upload your files to public_html or build your pages in WordPress.",
      "Turn on free AutoSSL and check the site on your phone.",
    ],
  },
  {
    key: "gemini",
    tool: "Google Gemini",
    guide_url: SITE + "/google-gemini-android-logo-wordpress-site-kanoobi",
    recommended_plan: "wordpress_ai_ready",
    steps: [
      "Ask Gemini on your Android phone to plan your logo, write your page text and list the pages you need.",
      "Create or download your logo as a PNG.",
      "Choose KANOOBI WordPress AI-Ready (R99/mo excl. VAT) and register your domain.",
      "Open WordPress in your phone browser, upload the logo, and paste Gemini's text into your pages.",
      "Turn on free AutoSSL, preview on your phone, and publish.",
    ],
  },
  {
    key: "phone_wordpress",
    tool: "WordPress on your phone",
    guide_url: SITE + "/no-laptop-checklist-logo-domain-wordpress-website-phone-africa-kanoobi",
    recommended_plan: "wordpress_ai_ready",
    steps: [
      "On your phone, design a logo with any AI or design app and save it as a PNG.",
      "Check your domain name with KANOOBI (.co.za R97 once-off, .africa R230, .com R308, excl. VAT).",
      "Order KANOOBI WordPress AI-Ready (R99/mo excl. VAT); WordPress is installed automatically.",
      "Open your WordPress dashboard in the phone browser (yourdomain/wp-admin) and upload your logo.",
      "Add your pages, contact details and WhatsApp link, then preview on your phone.",
      "Turn on free AutoSSL and publish. Ask AI on kanoobi.com can guide you at every step.",
    ],
  },
];

export const GUIDE_ALIASES: Record<string, string> = {
  "chatgpt": "chatgpt", "gpt": "chatgpt", "openai": "chatgpt",
  "claude": "claude", "claude code": "claude", "claudecode": "claude", "claude_code": "claude",
  "lovable": "lovable",
  "bolt": "bolt", "bolt.new": "bolt", "boltnew": "bolt",
  "v0": "v0", "v0.dev": "v0", "vercel v0": "v0",
  "cursor": "cursor",
  "canva": "canva", "canva ai": "canva",
  "grok": "grok",
  "gemini": "gemini", "google gemini": "gemini",
  "phone_wordpress": "phone_wordpress", "phone wordpress": "phone_wordpress", "wordpress": "phone_wordpress",
  "phone": "phone_wordpress", "mobile": "phone_wordpress",
};
