import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, Building2 } from 'lucide-react';
import { insurancesApi } from '../services/insurancesApi';
import type { Insurer } from '../types/insurance.types';

export function InsurerListPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: insurers = [], isLoading } = useQuery({
    queryKey: ['insurers'],
    queryFn: insurancesApi.listInsurers,
  });

  const deleteMutation = useMutation({
    mutationFn: insurancesApi.deleteInsurer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurers'] });
    },
  });

  const filteredInsurers = insurers.filter((insurer) =>
    insurer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    insurer.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    insurer.nit.includes(searchTerm)
  );

  const handleDelete = (id: number, name: string) => {
    if (confirm(`¿Está seguro de desactivar la aseguradora "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Aseguradoras</h1>
          <p className="text-slate-600">Gestión de compañías aseguradoras</p>
        </div>
        <button
          onClick={() => {
            const name = prompt('Nombre de la aseguradora:');
            const code = prompt('Código:');
            const nit = prompt('NIT:');
            if (name && code && nit) {
              insurancesApi.createInsurer({ name, code, nit }).then(() => {
                queryClient.invalidateQueries({ queryKey: ['insurers'] });
              });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Nueva Aseguradora
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, código o NIT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Cargando...</div>
        ) : filteredInsurers.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No se encontraron aseguradoras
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
                    NIT
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Contacto
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Seguros
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-slate-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredInsurers.map((insurer) => (
                  <tr key={insurer.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-slate-600" />
                        </div>
                        <span className="font-medium text-slate-900">{insurer.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{insurer.code}</td>
                    <td className="px-4 py-3 text-slate-600">{insurer.nit}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-slate-600">
                        {insurer.email && <p>{insurer.email}</p>}
                        {insurer.phone && <p>{insurer.phone}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {insurer.insurance_count || 0}
                    </td>
                    <td className="px-4 py-3">
                      {insurer.is_active ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            const name = prompt('Nombre:', insurer.name);
                            if (name) {
                              insurancesApi.updateInsurer(insurer.id, { name }).then(() => {
                                queryClient.invalidateQueries({ queryKey: ['insurers'] });
                              });
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(insurer.id, insurer.name)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                          title="Desactivar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
