export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8010/api/v1";
export const MEDIA_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8010/api/v1").replace(/\/api\/v1$/, "");

// Multi-tenant SaaS features (super admin tenant management, public org
// registration). Hidden by default — set NEXT_PUBLIC_SAAS=1 to enable.
export const SAAS_ENABLED = process.env.NEXT_PUBLIC_SAAS === "1";
