import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Edit,
  Shield,
  Building2,
  Calendar,
  Percent,
  Clock,
  FileText,
} from 'lucide-react';
import { insurancesApi } from '../services/insurancesApi';
import {
  INSURANCE_TYPE_LABELS,
  PREMIUM_TYPE_LABELS,
  COVERAGE_TYPE_LABELS,
} from '../types/insurance.types';

export function InsuranceDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: insurance, isLoading } = useQuery({
    queryKey: ['insurance', id],
    queryFn: () => insurancesApi.getInsurance(Number(id)),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <div className="p-6">Cargando...</div>;
  }

  if (!insurance) {
    return <div className="p-6">Seguro no encontrado</div>;
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link
          to="/insurances"
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Seguros
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{insurance.name}</h1>
                <p className="text-slate-600">Código: {insurance.code}</p>
              </div>
            </div>
            <Link
              to={`/insurances/${insurance.id}/edit`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Edit className="w-4 h-4" />
              Editar
            </Link>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-slate-900 mb-4">Información General</h2>
                <dl className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Tipo de Seguro</dt>
                    <dd className="font-medium text-slate-900">
                      {INSURANCE_TYPE_LABELS[insurance.insurance_type]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Aseguradora</dt>
                    <dd className="font-medium text-slate-900">{insurance.insurer_name}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Obligatorio</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.is_mandatory ? 'Sí' : 'No'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Estado</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.is_active ? 'Activo' : 'Inactivo'}
                    </dd>
                  </div>
                </dl>
              </div>

              {insurance.description && (
                <div>
                  <h2 className="text-lg font-medium text-slate-900 mb-4">Descripción</h2>
                  <p className="text-slate-600">{insurance.description}</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-medium text-slate-900 mb-4">Cobertura</h2>
                <dl className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Tipo de Cobertura</dt>
                    <dd className="font-medium text-slate-900">
                      {COVERAGE_TYPE_LABELS[insurance.coverage_type]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Valor de Cobertura</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.coverage_value}%
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Monto Máximo</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.max_coverage_amount
                        ? `Bs ${Number(insurance.max_coverage_amount).toLocaleString()}`
                        : 'Sin límite'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h2 className="text-lg font-medium text-slate-900 mb-4">Vigencia</h2>
                <dl className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Plazo Mínimo</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.min_term_months} meses
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Plazo Máximo</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.max_term_months} meses
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Período de Gracia</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.grace_period_days} días
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Renovable</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.is_renewable ? 'Sí' : 'No'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div>
              <h2 className="text-lg font-medium text-slate-900 mb-4">Prima</h2>
              <dl className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <dt className="text-slate-600">Tipo de Prima</dt>
                  <dd className="font-medium text-slate-900">
                    {PREMIUM_TYPE_LABELS[insurance.premium_type]}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <dt className="text-slate-600">Prima Base</dt>
                  <dd className="font-medium text-slate-900">{insurance.base_premium}%</dd>
                </div>
                {insurance.has_deductible && (
                  <div className="flex items-center justify-between py-2 border-b border-slate-100">
                    <dt className="text-slate-600">Deducible</dt>
                    <dd className="font-medium text-slate-900">
                      {insurance.deductible_percentage}%
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <h2 className="text-lg font-medium text-slate-900 mb-4">Requisitos</h2>
              <dl className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <dt className="text-slate-600">Examen Médico</dt>
                  <dd className="font-medium text-slate-900">
                    {insurance.requires_medical_exam ? 'Requerido' : 'No requerido'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <dt className="text-slate-600">Deducible</dt>
                  <dd className="font-medium text-slate-900">
                    {insurance.has_deductible ? 'Sí' : 'No'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {insurance.coverages && insurance.coverages.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-medium text-slate-900 mb-4">Coberturas Específicas</h2>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                        Cobertura
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                        Tipo
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                        Valor
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                        Valor Máximo
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {insurance.coverages.map((coverage) => (
                      <tr key={coverage.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {coverage.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {COVERAGE_TYPE_LABELS[coverage.coverage_type]}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {coverage.value}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {coverage.max_value ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
