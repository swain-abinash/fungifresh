/**
 * Business Division Feature Flags
 * Set NEXT_PUBLIC_ENABLE_FISHERIES="true" in .env to re-enable
 * the Freshwater Fish division without deleting any DB records or code.
 */
export const FEATURES = {
  fisheries: process.env.NEXT_PUBLIC_ENABLE_FISHERIES === "true",
  organicAgri: process.env.NEXT_PUBLIC_ENABLE_ORGANIC_AGRI !== "false",
} as const;
