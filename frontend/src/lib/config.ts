/**
 * Dashboard Configuration
 * Centralized configuration for dashboard metrics, defaults, and display settings
 */

export const DASHBOARD_CONFIG = {
  // Collection Rate Target
  collectionRateTarget: 0.75, // 75%
  collectionRateTargetLabel: "Target: 75% by EOM",

  // Default Metrics (fallback values when API data is unavailable)
  defaultMetrics: {
    totalOutstanding: 1240500,
    totalOriginal: 1824264,
    activeCases: 342,
    totalCases: 342,
  },

  // Mock Chart Data
  revenueData: [
    { date: "Aug 01", collected: 28000 },
    { date: "Aug 08", collected: 32000 },
    { date: "Aug 15", collected: 42000 },
    { date: "Aug 22", collected: 38000 },
    { date: "Aug 30", collected: 45000 },
  ],

  caseStatusData: [
    { name: "New", value: 40, color: "#3b82f6" },
    { name: "Dunning", value: 30, color: "#f59e0b" },
    { name: "Legal", value: 10, color: "#ef4444" },
    { name: "Success", value: 20, color: "#22c55e" },
  ],

  // Formatting
  currency: {
    locale: "en-US",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },

  // Date formatting using browser locale
  dateFormat: {
    locale: "en-US",
    options: {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    } as Intl.DateTimeFormatOptions,
  },
} as const;

/**
 * Format currency using configured settings
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(
    DASHBOARD_CONFIG.currency.locale,
    {
      style: "currency",
      currency: DASHBOARD_CONFIG.currency.currency,
      minimumFractionDigits: DASHBOARD_CONFIG.currency.minimumFractionDigits,
      maximumFractionDigits: DASHBOARD_CONFIG.currency.maximumFractionDigits,
    }
  ).format(amount);
};

/**
 * Format date using configured settings
 */
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat(
    DASHBOARD_CONFIG.dateFormat.locale,
    DASHBOARD_CONFIG.dateFormat.options
  ).format(date);
};
