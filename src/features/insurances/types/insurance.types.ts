export interface Insurer {
  id: number;
  name: string;
  code: string;
  nit: string;
  phone: string;
  email: string;
  address: string;
  is_active: boolean;
  insurance_count?: number;
  created_at: string;
  updated_at: string;
}

export interface InsuranceCoverage {
  id: number;
  insurance: number;
  name: string;
  coverage_type: CoverageType;
  value: number;
  max_value: number | null;
  conditions: string;
  exclusions: string;
  display_order: number;
}

export type CoverageType = 'MONTO_FIJO' | 'PORCENTAJE_SALDO' | 'PORCENTAJE_MONTO';

export type InsuranceType =
  | 'DESGRAVAMEN'
  | 'INCENDIO'
  | 'VEHICULAR'
  | 'HIPOTECARIO'
  | 'AGRICOLA'
  | 'VIDA'
  | 'OTRO';

export type PremiumType = 'MONTHLY' | 'LUMP_SUM' | 'ANNUAL' | 'BALANCE';

export interface Insurance {
  id: number;
  name: string;
  code: string;
  insurance_type: InsuranceType;
  insurance_type_display?: string;
  description: string;
  insurer: number;
  insurer_name: string;
  is_mandatory: boolean;
  is_active: boolean;
  coverage_type: CoverageType;
  coverage_value: number;
  max_coverage_amount: number | null;
  min_term_months: number;
  max_term_months: number;
  is_renewable: boolean;
  grace_period_days: number;
  premium_type: PremiumType;
  base_premium: number;
  requires_medical_exam: boolean;
  has_deductible: boolean;
  deductible_percentage: number | null;
  coverages?: InsuranceCoverage[];
  institution: number;
  created_at: string;
  updated_at: string;
}

export interface InsuranceList {
  id: number;
  name: string;
  code: string;
  insurance_type: InsuranceType;
  insurance_type_display: string;
  insurer_name: string;
  is_mandatory: boolean;
  is_active: boolean;
  base_premium: number;
}

export interface CreateInsuranceData {
  name: string;
  code: string;
  insurance_type: InsuranceType;
  description?: string;
  insurer: number;
  is_mandatory?: boolean;
  coverage_type?: CoverageType;
  coverage_value?: number;
  max_coverage_amount?: number | null;
  min_term_months?: number;
  max_term_months?: number;
  is_renewable?: boolean;
  grace_period_days?: number;
  premium_type?: PremiumType;
  base_premium?: number;
  requires_medical_exam?: boolean;
  has_deductible?: boolean;
  deductible_percentage?: number | null;
  coverages?: Omit<InsuranceCoverage, 'id' | 'insurance'>[];
}

export interface ProductInsurance {
  id: number;
  product: number;
  insurance: number;
  insurance_name: string;
  insurance_code: string;
  insurance_type: InsuranceType;
  is_required: boolean;
  is_required_display?: string;
  premium_type: PremiumType;
  premium_type_display: string;
  custom_premium: number | null;
  display_order: number;
}

export type CreditInsuranceStatus =
  | 'ACTIVE'
  | 'EXPIRING_SOON'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'SUSPENDED';

export interface CreditInsurance {
  id: number;
  active_credit: number;
  active_credit_code?: string;
  insurance: number;
  insurance_name: string;
  insurance_type: InsuranceType;
  insurer_name: string;
  policy_number: string;
  start_date: string;
  end_date: string;
  total_premium: number;
  premium_paid: number;
  status: CreditInsuranceStatus;
  status_display: string;
  beneficiary_name: string;
  beneficiary_nit: string;
  notes: string;
  is_expired: boolean;
  days_until_expiry: number;
  institution: number;
  created_at: string;
  updated_at: string;
}

export interface CreditInsuranceList {
  id: number;
  policy_number: string;
  insurance_name: string;
  status: CreditInsuranceStatus;
  status_display: string;
  start_date: string;
  end_date: string;
  total_premium: number;
  days_until_expiry: number;
}

export interface CreateCreditInsuranceData {
  insurance: number;
  policy_number: string;
  start_date: string;
  end_date: string;
  total_premium: number;
  beneficiary_name: string;
  beneficiary_nit?: string;
  notes?: string;
}

export interface PremiumCalculation {
  insurance_id: number;
  insurance_name: string;
  premium_type: PremiumType;
  base_premium: number;
  calculated_premium: number;
  premium_mode: string;
  monthly_premium?: number;
  lump_sum_premium?: number;
  annual_premium?: number;
}

export interface PremiumCalculationResult {
  details: PremiumCalculation[];
  totals: {
    monthly: number;
    lump_sum: number;
    annual: number;
  };
}

export interface CreditInsuranceSummary {
  total_insurances: number;
  active_insurances: number;
  expiring_soon: number;
  expired: number;
  total_premium: number;
  total_paid: number;
}

export const INSURANCE_TYPE_LABELS: Record<InsuranceType, string> = {
  DESGRAVAMEN: 'Seguro de Desgravamen',
  INCENDIO: 'Seguro de Incendio',
  VEHICULAR: 'Seguro Vehicular',
  HIPOTECARIO: 'Seguro Hipotecario',
  AGRICOLA: 'Seguro Agrícola',
  VIDA: 'Seguro de Vida',
  OTRO: 'Otro',
};

export const PREMIUM_TYPE_LABELS: Record<PremiumType, string> = {
  MONTHLY: 'Mensual (en cuota)',
  LUMP_SUM: 'Único al desembolso',
  ANNUAL: 'Anual',
  BALANCE: 'Porcentaje del saldo',
};

export const COVERAGE_TYPE_LABELS: Record<CoverageType, string> = {
  MONTO_FIJO: 'Monto Fijo',
  PORCENTAJE_SALDO: 'Porcentaje del Saldo',
  PORCENTAJE_MONTO: 'Porcentaje del Monto',
};

export const STATUS_LABELS: Record<CreditInsuranceStatus, string> = {
  ACTIVE: 'Activo',
  EXPIRING_SOON: 'Por Vencer',
  EXPIRED: 'Vencido',
  CANCELLED: 'Cancelado',
  SUSPENDED: 'Suspendido',
};
