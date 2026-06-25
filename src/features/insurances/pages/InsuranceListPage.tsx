import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { insurancesApi } from '../services/insurancesApi';
import type { InsuranceList } from '../types/insurance.types';
import { INSURANCE_TYPE_LABELS } from '../types/insurance.types';

export function InsuranceListPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const { data: insurances = [], isLoading } = useQuery({
    queryKey: ['insurances'],
    queryFn: insurancesApi.listInsurances,
  });

  const deleteMutation = useMutation({
    mutationFn: insurancesApi.deleteInsurance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
    },
  });

  const filteredInsurances = insurances.filter((insurance) => {
    const matchesSearch =
      insurance.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      insurance.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || insurance.insurance_type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleDelete = (id: number, name: string) => {
    if (confirm(`¿Está seguro de desactivar el seguro "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Seguros</h1>
          <p className="text-slate-600">Gestión del catálogo de seguros disponibles</p>
        </div>
        <Link
          to="/insurances/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Seguro
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-200">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o código..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los tipos</option>
              {Object.entries(INSURANCE_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Cargando...</div>
        ) : filteredInsurances.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No se encontraron seguros
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Nombre
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Código
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Aseguradora
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Prima Base
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Obligatorio
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-slate-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredInsurances.map((insurance) => (
                  <tr key={insurance.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Shield className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{insurance.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{insurance.code}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {insurance.insurance_type_display}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{insurance.insurer_name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {insurance.base_premium}%
                    </td>
                    <td className="px-4 py-3">
                      {insurance.is_mandatory ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          Sí
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/insurances/${insurance.id}`}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/insurances/${insurance.id}/edit`}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(insurance.id, insurance.name)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                          title="Desactivar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
