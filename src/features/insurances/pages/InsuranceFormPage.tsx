import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { insurancesApi } from '../services/insurancesApi';
import type {
  Insurance,
  CreateInsuranceData,
  Insurer,
  InsuranceCoverage,
} from '../types/insurance.types';
import {
  INSURANCE_TYPE_LABELS,
  PREMIUM_TYPE_LABELS,
  COVERAGE_TYPE_LABELS,
} from '../types/insurance.types';

export function InsuranceFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<CreateInsuranceData>({
    name: '',
    code: '',
    insurance_type: 'DESGRAVAMEN',
    description: '',
    insurer: 0,
    is_mandatory: false,
    coverage_type: 'PORCENTAJE_SALDO',
    coverage_value: 0,
    max_coverage_amount: null,
    min_term_months: 1,
    max_term_months: 360,
    is_renewable: true,
    grace_period_days: 0,
    premium_type: 'BALANCE',
    base_premium: 0,
    requires_medical_exam: false,
    has_deductible: false,
    deductible_percentage: null,
    coverages: [],
  });

  const [coverages, setCoverages] = useState<Omit<InsuranceCoverage, 'id' | 'insurance'>[]>([]);

  const { data: insurers = [], isLoading: insurersLoading } = useQuery({
    queryKey: ['insurers'],
    queryFn: insurancesApi.listInsurers,
  });

  const { data: insurance, isLoading: insuranceLoading } = useQuery({
    queryKey: ['insurance', id],
    queryFn: () => insurancesApi.getInsurance(Number(id)),
    enabled: isEditing,
  });

  useEffect(() => {
    if (insurance) {
      setFormData({
        name: insurance.name,
        code: insurance.code,
        insurance_type: insurance.insurance_type,
        description: insurance.description,
        insurer: insurance.insurer,
        is_mandatory: insurance.is_mandatory,
        coverage_type: insurance.coverage_type,
        coverage_value: Number(insurance.coverage_value),
        max_coverage_amount: insurance.max_coverage_amount
          ? Number(insurance.max_coverage_amount)
          : null,
        min_term_months: insurance.min_term_months,
        max_term_months: insurance.max_term_months,
        is_renewable: insurance.is_renewable,
        grace_period_days: insurance.grace_period_days,
        premium_type: insurance.premium_type,
        base_premium: Number(insurance.base_premium),
        requires_medical_exam: insurance.requires_medical_exam,
        has_deductible: insurance.has_deductible,
        deductible_percentage: insurance.deductible_percentage
          ? Number(insurance.deductible_percentage)
          : null,
      });
      if (insurance.coverages) {
        setCoverages(
          insurance.coverages.map((c) => ({
            name: c.name,
            coverage_type: c.coverage_type,
            value: Number(c.value),
            max_value: c.max_value ? Number(c.max_value) : null,
            conditions: c.conditions,
            exclusions: c.exclusions,
            display_order: c.display_order,
          }))
        );
      }
    }
  }, [insurance]);

  const createMutation = useMutation({
    mutationFn: insurancesApi.createInsurance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      navigate('/insurances');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CreateInsuranceData }) =>
      insurancesApi.updateInsurance(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      navigate('/insurances');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData, coverages };
    if (isEditing) {
      updateMutation.mutate({ id: Number(id), data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(type === 'number' ? { [name]: value ? Number(value) : null } : {}),
    }));
  };

  const addCoverage = () => {
    setCoverages((prev) => [
      ...prev,
      {
        name: '',
        coverage_type: 'MONTO_FIJO',
        value: 0,
        max_value: null,
        conditions: '',
        exclusions: '',
        display_order: prev.length,
      },
    ]);
  };

  const removeCoverage = (index: number) => {
    setCoverages((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCoverage = (
    index: number,
    field: string,
    value: string | number | null
  ) => {
    setCoverages((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
  };

  if (isEditing && insuranceLoading) {
    return <div className="p-6">Cargando...</div>;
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

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? 'Editar Seguro' : 'Nuevo Seguro'}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nombre *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Código *
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tipo de Seguro *
              </label>
              <select
                name="insurance_type"
                value={formData.insurance_type}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Object.entries(INSURANCE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Aseguradora *
              </label>
              <select
                name="insurer"
                value={formData.insurer}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar aseguradora</option>
                {insurers.map((insurer) => (
                  <option key={insurer.id} value={insurer.id}>
                    {insurer.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Descripción
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">Cobertura</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tipo de Cobertura
                </label>
                <select
                  name="coverage_type"
                  value={formData.coverage_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(COVERAGE_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Valor de Cobertura (%)
                </label>
                <input
                  type="number"
                  name="coverage_value"
                  value={formData.coverage_value}
                  onChange={handleChange}
                  step="0.0001"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Monto Máximo de Cobertura
                </label>
                <input
                  type="number"
                  name="max_coverage_amount"
                  value={formData.max_coverage_amount ?? ''}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">Vigencia</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Plazo Mínimo (meses)
                </label>
                <input
                  type="number"
                  name="min_term_months"
                  value={formData.min_term_months}
                  onChange={handleChange}
                  min={1}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Plazo Máximo (meses)
                </label>
                <input
                  type="number"
                  name="max_term_months"
                  value={formData.max_term_months}
                  onChange={handleChange}
                  min={1}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Período de Gracia (días)
                </label>
                <input
                  type="number"
                  name="grace_period_days"
                  value={formData.grace_period_days}
                  onChange={handleChange}
                  min={0}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_renewable"
                    checked={formData.is_renewable}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700">Renovable</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-medium text-slate-900 mb-4">Prima</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tipo de Prima *
                </label>
                <select
                  name="premium_type"
                  value={formData.premium_type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(PREMIUM_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Prima Base (%) *
                </label>
                <input
                  type="number"
                  name="base_premium"
                  value={formData.base_premium}
                  onChange={handleChange}
                  step="0.0001"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  % Deducible
                </label>
                <input
                  type="number"
                  name="deductible_percentage"
                  value={formData.deductible_percentage ?? ''}
                  onChange={handleChange}
                  step="0.01"
                  disabled={!formData.has_deductible}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="is_mandatory"
                  checked={formData.is_mandatory}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700">Obligatorio por tipo de producto</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="requires_medical_exam"
                  checked={formData.requires_medical_exam}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700">Requiere examen médico</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="has_deductible"
                  checked={formData.has_deductible}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-700">Tiene deducible</span>
              </label>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-slate-900">Coberturas Específicas</h2>
              <button
                type="button"
                onClick={addCoverage}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
              >
                <Plus className="w-4 h-4" />
                Agregar Cobertura
              </button>
            </div>

            {coverages.length === 0 ? (
              <p className="text-slate-500 text-sm">No hay coberturas específicas agregadas</p>
            ) : (
              <div className="space-y-4">
                {coverages.map((coverage, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-slate-50 rounded-lg"
                  >
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        placeholder="Nombre de cobertura"
                        value={coverage.name}
                        onChange={(e) => updateCoverage(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <select
                        value={coverage.coverage_type}
                        onChange={(e) =>
                          updateCoverage(index, 'coverage_type', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {Object.entries(COVERAGE_TYPE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Valor"
                        value={coverage.value}
                        onChange={(e) =>
                          updateCoverage(index, 'value', Number(e.target.value))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        placeholder="Valor máximo"
                        value={coverage.max_value ?? ''}
                        onChange={(e) =>
                          updateCoverage(
                            index,
                            'max_value',
                            e.target.value ? Number(e.target.value) : null
                          )
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => removeCoverage(index)}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-slate-200">
            <Link
              to="/insurances"
              className="px-6 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {createMutation.isPending || updateMutation.isPending
                ? 'Guardando...'
                : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
