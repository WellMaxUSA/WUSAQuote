/**
 * Centralized runtime configuration and SEO/GEO keyword metadata for WUSAQuote.
 */

export const EEA_COUNTRIES = new Set([
  "GB", "UK", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT",
  "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "CH"
]);

export const TRADES = [
  {id:"painting",label:"Residential painting",avgJob:0},
  { id: "hvac", label: "HVAC & Heating/Cooling", avgJob: 1850 },
  { id: "roofing", label: "Roofing & Exterior", avgJob: 6400 },
  { id: "plumbing", label: "Plumbing & Drain", avgJob: 950 },
  { id: "electrical", label: "Electrical & Panel/EV", avgJob: 1400 },
  { id: "landscaping", label: "Landscaping & Hardscape", avgJob: 2600 },
  { id: "dental", label: "Dental & MedSpa Clinics", avgJob: 1650 },
  { id: "auto", label: "Auto Detailing & Body Shop", avgJob: 850 },
  { id: "general", label: "General Contracting & Remodel", avgJob: 4200 }
];

export function getRuntimeConfig(env) {
  return {
    appName: env.APP_NAME || "WUSAQuote",
    legalName: env.COMPANY_LEGAL_NAME || "WellMaxUSA LLC",
    legalAddress: env.COMPANY_ADDRESS || "Registered US Business Address on File",
    supportEmail: env.SUPPORT_EMAIL || "quote@wellmaxusa.com",
    baseUrl: (env.PUBLIC_BASE_URL || "https://quote.wellmaxusa.com").replace(/\/+$/, ""),
    descriptor: env.BILLING_DESCRIPTOR || "WUSAQUOTE",
    coreCents: Number(env.PRICE_CORE_CENTS || 0),
    gscToken: env.GSC_VERIFICATION_TOKEN || "",
    bingIndexNowKey: env.BING_INDEXNOW_KEY || "wusawusaquote2026indexnowkey",
    googleAdsId: env.GOOGLE_ADS_ID || "",
    googleAdsLabel: env.GOOGLE_ADS_CONVERSION_LABEL || ""
  };
}
