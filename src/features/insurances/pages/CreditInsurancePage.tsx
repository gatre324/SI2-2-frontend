import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
} from 'lucide-react';
import {
  insurancesApi,
} from '../services/insurancesApi';
import type { CreditInsuranceList, CreditInsuranceSummary } from '../types/insurance.types';
import { STATUS_LABELS } from '../types/insurance.types';

export function CreditInsurancePage() {
  const { creditId } = useParams<{ creditId: string }>();
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: insurances = [], isLoading } = useQuery({
    queryKey: ['credit-insurances', creditId],
    queryFn: () => insurancesApi.getCreditInsurances(Number(creditId)),
  });

  const { data: summary } = useQuery({
    queryKey: ['credit-insurance-summary', creditId],
    queryFn: () => insurancesApi.getCreditInsuranceSummary(Number(creditId)),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id }: { id: number }) =>
      insurancesApi.cancelCreditInsurance(Number(creditId), id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-insurances', creditId] });
      queryClient.invalidateQueries({ queryKey: ['credit-insurance-summary', creditId] });
    },
  });

  const suspendMutation = useMutation({
    mutationFn: ({ id }: { id: number }) =>
      insurancesApi.suspendCreditInsurance(Number(creditId), id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-insurances', creditId] });
      queryClient.invalidateQueries({ queryKey: ['credit-insurance-summary', creditId] });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'EXPIRING_SOON':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'EXPIRED':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'CANCELLED':
      case 'SUSPENDED':
        return <AlertTriangle className="w-5 h-5 text-slate-400" />;
      default:
        return <Shield className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';
      case 'EXPIRING_SOON':
        return 'bg-yellow-100 text-yellow-700';
      case 'EXPIRED':
        return 'bg-red-100 text-red-700';
      case 'CANCELLED':
      case 'SUSPENDED':
        return 'bg-slate-100 text-slate-600';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const handleCancel = (id: number) => {
    if (confirm('¿Está seguro de cancelar esta póliza?')) {
      cancelMutation.mutate({ id });
    }
  };

  const handleSuspend = (id: number) => {
    if (confirm('¿Está seguro de suspender esta póliza?')) {
      suspendMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return <div className="p-6">Cargando...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Seguros del Crédito</h1>
          <p className="text-slate-600">Gestión de pólizas asociadas a este crédito</p>
        </div>
        <Link
          to={`/active-credits/${creditId}/insurances/new`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Agregar Seguro
        </Link>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="text-2xl font-bold text-slate-900">
              {summary.total_insurances}
            </div>
            <div className="text-sm text-slate-600">Total de Seguros</div>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="text-2xl font-bold text-green-600">
              {summary.active_insurances}
            </div>
            <div className="text-sm text-slate-600">Activos</div>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="text-2xl font-bold text-yellow-600">
              {summary.expiring_soon}
            </div>
            <div className="text-sm text-slate-600">Por Vencer</div>
          </div>
          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="text-2xl font-bold text-red-600">
              {summary.expired}
            </div>
            <div className="text-sm text-slate-600">Vencidos</div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        {insurances.length === 0 ? (
          <div className="p-8 text-center">
            <Shield className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No hay seguros asociados
            </h3>
            <p className="text-slate-600 mb-4">
              Este crédito aún no tiene seguros asociados.
            </p>
            <Link
              to={`/active-credits/${creditId}/insurances/new`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Agregar Seguro
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {insurances.map((insurance) => (
              <div key={insurance.id} className="p-4 hover:bg-slate-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(insurance.status)}
                    <div>
                      <p className="font-medium text-slate-900">
                        {insurance.insurance_name}
                      </p>
                      <p className="text-sm text-slate-600">
                        Póliza: {insurance.policy_number}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium text-slate-900">
                        Bs {Number(insurance.total_premium).toLocaleString()}
                      </p>
                      <p className="text-sm text-slate-600">
                        Vence: {new Date(insurance.end_date).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                        insurance.status
                      )}`}
                    >
                      {STATUS_LABELS[insurance.status]}
                    </span>

                    {insurance.days_until_expiry > 0 && insurance.days_until_expiry <= 30 && (
                      <span className="text-sm text-yellow-600">
                        {insurance.days_until_expiry} días
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/active-credits/${creditId}/insurances/${insurance.id}`}
                        className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        Ver Detalle
                      </Link>
                      {insurance.status === 'ACTIVE' && (
                        <>
                          <button
                            onClick={() => handleSuspend(insurance.id)}
                            className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
                          >
                            Suspender
                          </button>
                          <button
                            onClick={() => handleCancel(insurance.id)}
                            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            Cancelar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
