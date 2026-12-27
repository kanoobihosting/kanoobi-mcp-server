/**
 * KANOOBI public catalogue data (Phase 1).
 * All prices are ZAR excl. VAT. Source: live kanoobi.com pricing, /llms.txt and the
 * kanoobi.com domain search (checked 27 Dec 2026).
 */
export declare const SITE = "https://kanoobi.com";
export declare const PORTAL = "https://my.kanoobi.com";
export declare const SUPPORT_EMAIL = "hello@kanoobi.com";
export declare const BRIEF_URL = "https://kanoobi.com/website-brief/";
export declare const MCP_ENDPOINT = "https://kanoobi.com/mcp";
export declare const VAT_NOTE: string;
export declare const TERMS_NOTE = "Month-to-month, no lock-in contracts, cancel at any time. No setup fees on hosting plans or monthly WordPress design packages.";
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
export declare const PLANS: Record<string, Plan>;
export declare const ADDONS: {
    business_email: {
        id: string;
        name: string;
        price_label: string;
        summary: string;
        order_url: string;
        page_url: string;
    };
    monthly_wordpress_design: {
        id: string;
        name: string;
        price_label: string;
        summary: string;
        order_url: string;
        page_url: string;
    };
};
export interface TldInfo {
    tld: string;
    registration: string;
    renewal: string;
    rdap: string;
}
export declare const TLDS: TldInfo[];
export declare const AFRICAN_COUNTRIES: string[];
export interface Guide {
    key: string;
    tool: string;
    guide_url: string;
    recommended_plan: string;
    steps: string[];
}
export declare const GUIDES: Guide[];
export declare const GUIDE_ALIASES: Record<string, string>;
