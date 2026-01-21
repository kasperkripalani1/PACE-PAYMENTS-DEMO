// API Types matching backend models

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'agent' | 'viewer';
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface Debtor {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country: string;
  date_of_birth?: string;
  national_id?: string;
  ai_profile?: Record<string, unknown>;
  risk_score?: number;
  preferred_contact: 'email' | 'phone' | 'sms' | 'letter';
  notes?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Debt {
  id: string;
  debtor_id: string;
  creditor_reference: string;
  original_amount: number;
  current_amount: number;
  currency: string;
  status: DebtStatus;
  debt_date: string;
  due_date?: string;
  description?: string;
  interest_rate?: number;
  fees: number;
  assigned_agent_id?: string;
  created_at: string;
  updated_at: string;
}

export type DebtStatus =
  | 'new'
  | 'in_progress'
  | 'payment_plan_active'
  | 'partially_paid'
  | 'paid_in_full'
  | 'disputed'
  | 'written_off'
  | 'legal_action';

export interface PaymentPlan {
  id: string;
  debt_id: string;
  debtor_id: string;
  total_amount: number;
  installments: number;
  installment_amount: number;
  frequency: 'monthly' | 'bi_weekly' | 'weekly' | 'quarterly';
  start_date: string;
  next_payment_date?: string;
  status: 'proposed' | 'active' | 'completed' | 'defaulted' | 'cancelled';
  amount_paid: number;
  installments_completed: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Communication {
  id: string;
  debtor_id: string;
  debt_id?: string;
  channel: 'email' | 'sms' | 'letter' | 'phone' | 'portal';
  direction: 'outbound' | 'inbound';
  subject?: string;
  content: string;
  status: 'draft' | 'queued' | 'sent' | 'delivered' | 'failed' | 'bounced';
  ai_generated: boolean;
  ai_agent_id?: string;
  sent_by_user_id?: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  created_at: string;
}

export interface DebtorAnalysis {
  debtor_id: string;
  risk_score: number;
  payment_likelihood: number;
  recommended_approach: string;
  key_insights: string[];
  suggested_payment_plans: SuggestedPaymentPlan[];
}

export interface SuggestedPaymentPlan {
  installments: number;
  installment_amount: number;
  frequency: 'monthly' | 'bi_weekly' | 'weekly' | 'quarterly';
  reasoning: string;
  estimated_completion_date: string;
}

export interface GeneratedMessage {
  subject?: string;
  content: string;
  suggested_send_time?: string;
  reasoning: string;
}

// Request types
export interface CreateDebtorRequest {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country: string;
  date_of_birth?: string;
  national_id?: string;
  preferred_contact?: 'email' | 'phone' | 'sms' | 'letter';
  notes?: string;
}

export interface CreateDebtRequest {
  debtor_id: string;
  creditor_reference: string;
  original_amount: number;
  currency: string;
  debt_date: string;
  due_date?: string;
  description?: string;
  interest_rate?: number;
  fees?: number;
  assigned_agent_id?: string;
}

export interface GenerateOutreachRequest {
  channel: 'email' | 'sms' | 'letter' | 'phone' | 'portal';
  tone?: 'professional' | 'friendly' | 'urgent' | 'final';
  include_payment_plan: boolean;
}

// Client types
export interface Client {
  id: string;
  company_name: string;
  display_name?: string;
  registration_number?: string;
  tax_id?: string;
  contact_person?: string;
  email: string;
  phone?: string;
  website?: string;
  street?: string;
  postal_code?: string;
  city?: string;
  country: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  email_footer?: string;
  letter_header?: string;
  portal_enabled: boolean;
  portal_user_id?: string;
  status: 'active' | 'suspended' | 'terminated';
  onboarding_completed: boolean;
  onboarded_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ClientWithStats {
  id: string;
  company_name: string;
  display_name?: string;
  registration_number?: string;
  tax_id?: string;
  contact_person?: string;
  email: string;
  phone?: string;
  website?: string;
  street?: string;
  postal_code?: string;
  city?: string;
  country: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  email_footer?: string;
  letter_header?: string;
  portal_enabled: boolean;
  portal_user_id?: string;
  status: string;
  onboarding_completed: boolean;
  onboarded_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  active_cases: number;
  total_outstanding: number;
  collected_this_month: number;
  sla_compliance_rate: number;
}

export interface CreateClientRequest {
  company_name: string;
  display_name?: string;
  registration_number?: string;
  tax_id?: string;
  contact_person?: string;
  email: string;
  phone?: string;
  website?: string;
  street?: string;
  postal_code?: string;
  city?: string;
  country?: string;
}

// Dunning types
export interface DunningRun {
  id: string;
  name: string;
  status: 'scheduled' | 'running' | 'completed' | 'failed';
  scheduled_at?: string;
  started_at?: string;
  completed_at?: string;
  total_debts: number;
  processed_debts: number;
  successful_sends: number;
  failed_sends: number;
  created_at: string;
  created_by?: string;
}

export interface StartDunningRunRequest {
  name: string;
  dunning_level: number;
  debt_ids?: string[];
  client_id?: string;
  schedule_for?: string;
}

export interface DunningLevel {
  level: number;
  name: string;
  days_after_due: number;
  channel: 'email' | 'sms' | 'letter';
  template_id?: string;
  fees_amount?: number;
  is_final: boolean;
}

