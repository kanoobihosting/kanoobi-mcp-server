export interface ToolResult {
    [key: string]: unknown;
    content: {
        type: "text";
        text: string;
    }[];
    structuredContent?: Record<string, unknown>;
    isError?: boolean;
}
export declare function resolveCountry(raw: unknown): {
    country: string;
    in_africa: boolean | null;
    is_south_africa: boolean;
};
export declare function vatForCountry(raw: unknown): {
    billing_country: string;
    vat: string;
    vat_rate_at_checkout: string;
};
export declare function parseDomain(raw: unknown): {
    sld: string;
    tld: string;
    domain: string;
} | {
    error: string;
};
export declare function checkDomainAvailability(args: {
    domain?: unknown;
}): Promise<ToolResult>;
export declare function recommendPlan(args: {
    country?: unknown;
    site_type?: unknown;
    monthly_budget_zar?: unknown;
    needs_email?: unknown;
    needs_design?: unknown;
}): ToolResult;
export declare function createLogoToLiveBundle(args: {
    business_name?: unknown;
    domain?: unknown;
    ai_tool?: unknown;
    country?: unknown;
    brand_colors?: unknown;
    logo_url_or_notes?: unknown;
    pages?: unknown;
}): ToolResult;
export declare function getDeploymentGuide(args: {
    ai_tool?: unknown;
    country?: unknown;
}): ToolResult;
export declare function getPricingAndVat(args?: {
    country?: unknown;
}): ToolResult;
