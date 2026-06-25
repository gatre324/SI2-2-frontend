/**
 * API service para gestión de billing (Stripe)
 */

import { apiClient } from '@/utils/apiClient';

export interface Invoice {
  id: number;
  subscription: number;
  stripe_invoice_id: string;
  invoice_number: string;
  amount: string;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  status_display: string;
  invoice_pdf: string | null;
  hosted_invoice_url: string | null;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface Payment {
  id: number;
  subscription: number;
  invoice: number | null;
  stripe_payment_intent_id: string;
  amount: string;
  currency: string;
  status: 'succeeded' | 'failed' | 'pending' | 'canceled';
  status_display: string;
  payment_method_type: string | null;
  failure_reason: string | null;
  created_at: string;
}

export interface CheckoutSessionResponse {
  url: string | null;
  session_id: string | null;
  requires_payment: boolean;
  message?: string;
}

export interface CustomerPortalResponse {
  url: string;
}

export interface VerifyPaymentResponse {
  status: string;
  subscription?: {
    id: number;
    plan_name: string;
    status: string;
    payment_status: string;
  };
  message?: string;
}

export interface SyncPlanResponse {
  message: string;
  stripe_product_id: string | null;
  stripe_price_monthly_id: string | null;
  stripe_price_quarterly_id: string | null;
  stripe_price_annual_id: string | null;
}

export interface CancelResponse {
  message: string;
}

export interface ReactivateResponse {
  message: string;
}

/**
 * Crea una sesión de Stripe Checkout para contratar/actualizar un plan
 */
export const createCheckoutSession = async (
  planId: number,
  billingCycle: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' = 'MONTHLY'
): Promise<CheckoutSessionResponse> => {
  return apiClient.post<CheckoutSessionResponse>('/saas/billing/create-checkout-session/', {
    plan_id: planId,
    billing_cycle: billingCycle,
  });
};

/**
 * Crea una sesión del Stripe Customer Portal para gestionar método de pago
 */
export const createCustomerPortalSession = async (): Promise<CustomerPortalResponse> => {
  return apiClient.post<CustomerPortalResponse>('/saas/billing/create-customer-portal-session/');
};

/**
 * Programa la cancelación de la suscripción al final del período
 */
export const cancelSubscription = async (reason: string): Promise<CancelResponse> => {
  return apiClient.post<CancelResponse>('/saas/billing/cancel/', { reason });
};

/**
 * Reactiva una suscripción que estaba pendiente de cancelación
 */
export const reactivateSubscription = async (): Promise<ReactivateResponse> => {
  return apiClient.post<ReactivateResponse>('/saas/billing/reactivate/');
};

/**
 * Obtiene la lista de facturas de la suscripción actual
 */
export const getInvoices = async (): Promise<Invoice[]> => {
  const response = await apiClient.get<{ results?: Invoice[] } | Invoice[]>('/saas/billing/invoices/');
  return Array.isArray(response) ? response : (response.results || []);
};

/**
 * Obtiene el detalle de una factura
 */
export const getInvoice = async (id: number): Promise<Invoice> => {
  return apiClient.get<Invoice>(`/saas/billing/invoices/${id}/`);
};

/**
 * Obtiene la lista de pagos de la suscripción actual
 */
export const getPayments = async (): Promise<Payment[]> => {
  const response = await apiClient.get<{ results?: Payment[] } | Payment[]>('/saas/billing/payments/');
  return Array.isArray(response) ? response : (response.results || []);
};

/**
 * Obtiene el detalle de un pago
 */
export const getPayment = async (id: number): Promise<Payment> => {
  return apiClient.get<Payment>(`/saas/billing/payments/${id}/`);
};

/**
 * Verifica el estado de una sesión de checkout y actualiza la suscripción
 */
export const verifyPayment = async (sessionId: string): Promise<VerifyPaymentResponse> => {
  return apiClient.get<VerifyPaymentResponse>('/saas/billing/verify-payment/', {
    session_id: sessionId,
  });
};

/**
 * Sincroniza un plan con Stripe (crea/actualiza producto y precios)
 * Solo SaaS Admin
 */
export const syncPlanToStripe = async (planId: number): Promise<SyncPlanResponse> => {
  return apiClient.post<SyncPlanResponse>(`/saas/plans/${planId}/sync-to-stripe/`);
};
