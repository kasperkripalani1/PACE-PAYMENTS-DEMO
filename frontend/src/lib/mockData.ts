/**
 * Mock Data for Demo/Offline Mode
 * Centralized mock data used as fallback when API is unavailable
 * Set VITE_USE_MOCK_DATA=true in .env to always use mock data
 */

import type { DebtStatus } from "@/types";

/**
 * Mock debtor data with German locale examples
 */
export const mockDebtorData = [
  {
    id: "d1",
    first_name: "Maximilian",
    last_name: "Berger",
    email: "m.berger@email.de",
    phone: "+49 176 1234567",
    risk_score: 72,
    status: "in_progress" as DebtStatus,
    totalAmount: 5420.50,
    creditorReference: "Sparkasse München",
  },
  {
    id: "d2",
    first_name: "Elena",
    last_name: "Petrova",
    email: "e.petrova@mail.com",
    phone: "+49 151 9876543",
    risk_score: 45,
    status: "payment_plan_active" as DebtStatus,
    totalAmount: 3200.00,
    creditorReference: "Vodafone GmbH",
  },
  {
    id: "d3",
    first_name: "Thomas",
    last_name: "Weber",
    email: "t.weber@web.de",
    phone: "+49 170 5551234",
    risk_score: 85,
    status: "disputed" as DebtStatus,
    totalAmount: 8750.00,
    creditorReference: "Deutsche Bank AG",
  },
  {
    id: "d4",
    first_name: "Anna",
    last_name: "Schmidt",
    email: "anna.schmidt@gmail.com",
    phone: "+49 172 3334455",
    risk_score: 28,
    status: "new" as DebtStatus,
    totalAmount: 1102.00,
    creditorReference: "1&1 Internet AG",
  },
  {
    id: "d5",
    first_name: "Michael",
    last_name: "Hoffmann",
    email: "m.hoffmann@outlook.de",
    phone: "+49 160 7778899",
    risk_score: 55,
    status: "partially_paid" as DebtStatus,
    totalAmount: 2890.75,
    creditorReference: "Sparkasse München",
  },
];

/**
 * Check if mock data should be used
 * Returns true if VITE_USE_MOCK_DATA env var is set to 'true'
 */
export const shouldUseMockData = (): boolean => {
  return import.meta.env.VITE_USE_MOCK_DATA === 'true';
};
