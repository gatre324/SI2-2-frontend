import { apiClient } from '@/utils/apiClient';
import type {
  Insurer,
  Insurance,
  InsuranceList,
  CreateInsuranceData,
  ProductInsurance,
  CreditInsurance,
  CreditInsuranceList,
  CreateCreditInsuranceData,
  PremiumCalculation,
  PremiumCalculationResult,
  CreditInsuranceSummary,
} from '../types/insurance.types';

export const insurancesApi = {
  listInsurers: async (): Promise<Insurer[]> => {
    return apiClient.get<Insurer[]>('/insurances/insurers/');
  },

  getInsurer: async (id: number): Promise<Insurer> => {
    return apiClient.get<Insurer>(`/insurances/insurers/${id}/`);
  },

  createInsurer: async (data: Partial<Insurer>): Promise<Insurer> => {
    return apiClient.post<Insurer>('/insurances/insurers/', data);
  },

  updateInsurer: async (id: number, data: Partial<Insurer>): Promise<Insurer> => {
    return apiClient.patch<Insurer>(`/insurances/insurers/${id}/`, data);
  },

  deleteInsurer: async (id: number): Promise<void> => {
    await apiClient.delete(`/insurances/insurers/${id}/`);
  },

  listInsurances: async (): Promise<InsuranceList[]> => {
    return apiClient.get<InsuranceList[]>('/insurances/insurances/');
  },

  getInsurance: async (id: number): Promise<Insurance> => {
    return apiClient.get<Insurance>(`/insurances/insurances/${id}/`);
  },

  createInsurance: async (data: CreateInsuranceData): Promise<Insurance> => {
    return apiClient.post<Insurance>('/insurances/insurances/', data);
  },

  updateInsurance: async (id: number, data: Partial<CreateInsuranceData>): Promise<Insurance> => {
    return apiClient.patch<Insurance>(`/insurances/insurances/${id}/`, data);
  },

  deleteInsurance: async (id: number): Promise<void> => {
    await apiClient.delete(`/insurances/insurances/${id}/`);
  },

  calculatePremium: async (data: {
    insurance_id: number;
    loan_amount: number;
    loan_term_months: number;
    balance?: number;
  }): Promise<PremiumCalculation> => {
    return apiClient.post<PremiumCalculation>(
      '/insurances/insurances/calculate-premium/',
      data
    );
  },

  getProductInsurances: async (productId: number): Promise<ProductInsurance[]> => {
    return apiClient.get<ProductInsurance[]>(
      `/insurances/products/${productId}/insurances/`
    );
  },

  associateInsuranceToProduct: async (
    productId: number,
    data: {
      insurance: number;
      is_required?: boolean;
      premium_type?: string;
      custom_premium?: number;
      display_order?: number;
    }
  ): Promise<ProductInsurance> => {
    return apiClient.post<ProductInsurance>(
      `/insurances/products/${productId}/insurances/`,
      data
    );
  },

  removeInsuranceFromProduct: async (
    productId: number,
    insuranceId: number
  ): Promise<void> => {
    await apiClient.delete(`/insurances/products/${productId}/insurances/${insuranceId}/`);
  },

  calculateProductPremiums: async (
    productId: number,
    params: {
      loan_amount: number;
      loan_term_months: number;
      balance?: number;
    }
  ): Promise<PremiumCalculationResult> => {
    const query: Record<string, string | number | boolean> = {
      loan_amount: params.loan_amount,
      loan_term_months: params.loan_term_months,
    };
    if (params.balance != null) query.balance = params.balance;
    return apiClient.get<PremiumCalculationResult>(
      `/insurances/products/${productId}/insurances/calculate/`,
      query
    );
  },

  getCreditInsurances: async (creditId: number): Promise<CreditInsuranceList[]> => {
    return apiClient.get<CreditInsuranceList[]>(
      `/insurances/active-credits/${creditId}/insurances/`
    );
  },

  getCreditInsurance: async (creditId: number, id: number): Promise<CreditInsurance> => {
    return apiClient.get<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/${id}/`
    );
  },

  registerCreditInsurance: async (
    creditId: number,
    data: CreateCreditInsuranceData
  ): Promise<CreditInsurance> => {
    return apiClient.post<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/`,
      data
    );
  },

  updateCreditInsurance: async (
    creditId: number,
    id: number,
    data: Partial<CreateCreditInsuranceData>
  ): Promise<CreditInsurance> => {
    return apiClient.patch<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/${id}/`,
      data
    );
  },

  deleteCreditInsurance: async (creditId: number, id: number): Promise<void> => {
    await apiClient.delete(`/insurances/active-credits/${creditId}/insurances/${id}/`);
  },

  markInsuranceExpiring: async (creditId: number, id: number): Promise<CreditInsurance> => {
    return apiClient.post<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/${id}/mark-expiring/`
    );
  },

  suspendCreditInsurance: async (creditId: number, id: number): Promise<CreditInsurance> => {
    return apiClient.post<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/${id}/suspend/`
    );
  },

  cancelCreditInsurance: async (creditId: number, id: number): Promise<CreditInsurance> => {
    return apiClient.post<CreditInsurance>(
      `/insurances/active-credits/${creditId}/insurances/${id}/cancel/`
    );
  },

  getCreditInsuranceSummary: async (creditId: number): Promise<CreditInsuranceSummary> => {
    return apiClient.get<CreditInsuranceSummary>(
      `/insurances/active-credits/${creditId}/insurances/summary/`
    );
  },
};
