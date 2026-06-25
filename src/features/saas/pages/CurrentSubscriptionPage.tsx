import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CreditCard,
  Users,
  Building2,
  Package,
  FileText,
  HardDrive,
  Check,
  AlertTriangle,
  Zap,
  Shield,
  X,
  RefreshCw,
  Download
} from 'lucide-react';
import {
  getMySubscription,
  hasActiveSubscription,
  type Subscription,
} from '../services/subscriptionsApi';
import {
  cancelSubscription,
  reactivateSubscription,
  getInvoices,
  type Invoice
} from '../services/billingApi';

function CurrentSubscriptionPage() {
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Historial de Facturas
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);

  // Estados de operaciones
  const [canceling, setCanceling] = useState(false);
  const [reactivating, setReactivating] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMySubscription();
      
      if (!hasActiveSubscription(data)) {
        setError('No tienes una suscripción activa');
        setSubscription(null);
        return;
      }
      
      setSubscription(data);
      // Cargar facturas si el tenant tiene suscripción
      await loadInvoices();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error al cargar suscripción');
    } finally {
      setLoading(false);
    }
  };

  const loadInvoices = async () => {
    try {
      setLoadingInvoices(true);
      const data = await getInvoices();
      setInvoices(data);
    } catch (err) {
      console.error('Error al cargar facturas:', err);
    } finally {
      setLoadingInvoices(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;
    try {
      setCanceling(true);
      await cancelSubscription(cancelReason || 'Cancelación solicitada por el usuario');
      setShowCancelModal(false);
      setCancelReason('');
      await loadSubscription();
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Error al cancelar la suscripción');
    } finally {
      setCanceling(false);
    }
  };

  const handleReactivateSubscription = async () => {
    if (!subscription) return;
    try {
      setReactivating(true);
      await reactivateSubscription();
      await loadSubscription();
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Error al reactivar la suscripción');
    } finally {
      setReactivating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'TRIAL':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'PENDING_DOWNGRADE':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'PENDING_CANCELLATION':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'SUSPENDED':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'CANCELLED':
      case 'EXPIRED':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Activa';
      case 'TRIAL': return 'Prueba gratis';
      case 'PENDING_DOWNGRADE': return 'Baja Pendiente';
      case 'PENDING_CANCELLATION': return 'Cancelación Pendiente';
      case 'SUSPENDED': return 'Suspendida';
      case 'CANCELLED': return 'Cancelada';
      case 'EXPIRED': return 'Expirada';
      default: return status;
    }
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-yellow-500';
    return 'bg-blue-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Cargando suscripción...</p>
        </div>
      </div>
    );
  }

  if (error || !subscription) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-yellow-900 mb-2">
                {error ? 'Error al cargar suscripción' : 'No tienes una suscripción activa'}
              </h2>
              <p className="text-yellow-800 mb-4">
                {error || 'Para comenzar a usar el sistema, necesitas seleccionar un plan de suscripción.'}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/subscription/plans')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Ver Planes Disponibles
                </button>
                {error && (
                  <button
                    onClick={loadSubscription}
                    className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Mi Suscripción</h1>
            <p className="text-slate-600">Gestiona tu plan y revisa el uso de recursos</p>
          </div>
          <div className={`px-4 py-2 rounded-full border ${getStatusColor(subscription.status)}`}>
            <span className="font-semibold text-sm">{getStatusLabel(subscription.status)}</span>
          </div>
        </div>
      </div>

      {/* Trial Banner */}
      {subscription.is_trial && subscription.trial_end_date && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Período de Prueba Activo</p>
              <p className="text-sm text-blue-700">
                Tu prueba gratuita termina el {new Date(subscription.trial_end_date).toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Special Banners based on Status */}
      {subscription.status === 'PENDING_DOWNGRADE' && subscription.pending_plan && (
        <div className="mb-6 bg-orange-50 border border-orange-200 rounded-2xl p-5 flex items-start gap-3 shadow-sm">
          <Zap className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-orange-950">Baja de plan programada</h4>
            <p className="text-sm text-orange-800 mt-1">
              Has programado cambiar del plan <strong>{subscription.plan.name}</strong> al plan <strong>{subscription.pending_plan.name}</strong>.
              El cambio se aplicará al finalizar el período actual el día <strong>{subscription.next_billing_date ? new Date(subscription.next_billing_date).toLocaleDateString('es-ES') : ''}</strong>.
              Hasta entonces, mantendrás acceso completo a los recursos del plan {subscription.plan.name}.
            </p>
          </div>
        </div>
      )}

      {subscription.status === 'PENDING_CANCELLATION' && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-950">Cancelación programada para el final del período</h4>
              <p className="text-sm text-amber-800 mt-1">
                Tu suscripción al plan <strong>{subscription.plan.name}</strong> finalizará el <strong>{subscription.next_billing_date ? new Date(subscription.next_billing_date).toLocaleDateString('es-ES') : ''}</strong>. 
                El acceso a tus funciones privadas del plan se desactivará en esa fecha. Puedes reactivar la suscripción para evitar la interrupción del servicio.
              </p>
            </div>
          </div>
          <button
            onClick={handleReactivateSubscription}
            disabled={reactivating}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm shrink-0 flex items-center gap-2"
          >
            {reactivating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Reactivar Suscripción
          </button>
        </div>
      )}

      {subscription.status === 'CANCELLED' && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 shadow-sm">
          <X className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-red-950">Suscripción Cancelada</h4>
            <p className="text-sm text-red-800 mt-1">
              Tu suscripción al plan ha finalizado. Las funciones privadas del plan están deshabilitadas.
              Para restaurar tus recursos y seguir operando, por favor selecciona un plan y realiza el pago.
            </p>
            <button
              onClick={() => navigate('/subscription/plans')}
              className="mt-3 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm"
            >
              Contratar un nuevo plan
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Plan Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Plan Actual</p>
                  <h2 className="text-2xl font-bold text-slate-900">{subscription.plan.name}</h2>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-slate-900">
                    ${subscription.plan.price}
                  </p>
                  <p className="text-sm text-slate-600">
                    /{subscription.plan.billing_cycle === 'MONTHLY' ? 'mes' : subscription.plan.billing_cycle === 'QUARTERLY' ? 'trimestre' : 'año'}
                  </p>
                </div>
              </div>

              <p className="text-slate-600 mb-6">{subscription.plan.description}</p>

              {subscription.status !== 'CANCELLED' && subscription.status !== 'EXPIRED' && (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-slate-600 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">Próxima Facturación</span>
                    </div>
                    <p className="text-lg font-bold text-slate-900">
                      {subscription.next_billing_date 
                        ? new Date(subscription.next_billing_date).toLocaleDateString('es-ES')
                        : 'N/A'}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-slate-600 mb-1">
                      <Zap className="w-4 h-4" />
                      <span className="text-sm">Días hasta Renovación</span>
                    </div>
                    <p className="text-lg font-bold text-slate-900">
                      {subscription.days_until_renewal !== null ? `${subscription.days_until_renewal} días` : 'N/A'}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {subscription.status !== 'CANCELLED' && subscription.status !== 'EXPIRED' && (
                  <>
                    {subscription.status !== 'PENDING_CANCELLATION' && (
                      <>
                        <button
                          onClick={() => navigate('/subscription/plans')}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                        >
                          <Zap className="w-4 h-4" />
                          Cambiar Plan
                        </button>
                        <button
                          onClick={() => setShowCancelModal(true)}
                          className="px-4 py-3 border border-slate-300 text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
                        >
                          Cancelar Suscripción
                        </button>
                      </>
                    )}
                    {subscription.status === 'PENDING_CANCELLATION' && (
                      <button
                        onClick={handleReactivateSubscription}
                        disabled={reactivating}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-center"
                      >
                        Reactivar Suscripción
                      </button>
                    )}
                  </>
                )}
                {(subscription.status === 'CANCELLED' || subscription.status === 'EXPIRED') && (
                  <button
                    onClick={() => navigate('/subscription/plans')}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-center"
                  >
                    Contratar Plan
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Usage Statistics */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Uso de Recursos</h3>

            <div className="space-y-6">
              {/* Users */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-600" />
                    <span className="font-medium text-slate-700">Usuarios</span>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {subscription.current_users} / {subscription.plan.max_users}
                  </span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(subscription.usage_percentage.users, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full ${getUsageColor(subscription.usage_percentage.users)} rounded-full`}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {subscription.usage_percentage.users.toFixed(0)}% utilizado
                </p>
              </div>

              {/* Branches */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-600" />
                    <span className="font-medium text-slate-700">Sucursales</span>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {subscription.current_branches} / {subscription.plan.max_branches}
                  </span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(subscription.usage_percentage.branches, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.1 }}
                    className={`h-full ${getUsageColor(subscription.usage_percentage.branches)} rounded-full`}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {subscription.usage_percentage.branches.toFixed(0)}% utilizado
                </p>
              </div>

              {/* Products */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-slate-600" />
                    <span className="font-medium text-slate-700">Productos Crediticios</span>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {subscription.current_products} / {subscription.plan.max_products}
                  </span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(subscription.usage_percentage.products, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className={`h-full ${getUsageColor(subscription.usage_percentage.products)} rounded-full`}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {subscription.usage_percentage.products.toFixed(0)}% utilizado
                </p>
              </div>

              {/* Loans This Month */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-600" />
                    <span className="font-medium text-slate-700">Solicitudes Este Mes</span>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {subscription.current_loans_this_month} / {subscription.plan.max_loans_per_month}
                  </span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(subscription.usage_percentage.loans, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                    className={`h-full ${getUsageColor(subscription.usage_percentage.loans)} rounded-full`}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {subscription.usage_percentage.loans.toFixed(0)}% utilizado
                </p>
              </div>

              {/* Storage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-slate-600" />
                    <span className="font-medium text-slate-700">Almacenamiento</span>
                  </div>
                  <span className="text-sm font-medium text-slate-900">
                    {typeof subscription.current_storage_gb === 'number' 
                      ? subscription.current_storage_gb.toFixed(2) 
                      : parseFloat(subscription.current_storage_gb as string).toFixed(2)} GB / {subscription.plan.max_storage_gb} GB
                  </span>
                </div>
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(subscription.usage_percentage.storage, 100)}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
                    className={`h-full ${getUsageColor(subscription.usage_percentage.storage)} rounded-full`}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {subscription.usage_percentage.storage.toFixed(0)}% utilizado
                </p>
              </div>
            </div>

            {!subscription.is_within_limits && (
              <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-900 mb-1">Límites Excedidos</p>
                  <p className="text-sm text-red-700">
                    Has excedido los límites de tu plan. Considera actualizar a un plan superior.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Historial de Facturación */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Historial de Facturación
            </h3>

            {loadingInvoices ? (
              <div className="py-4 text-center text-slate-500">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-500 mx-auto mb-2"></div>
                Cargando historial de facturas...
              </div>
            ) : invoices.length === 0 ? (
              <p className="text-slate-500 text-sm">No se encontraron facturas ni registros de pagos anteriores.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-3 px-4">Número</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Monto</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-slate-900">{inv.invoice_number}</td>
                        <td className="py-3 px-4">
                          {inv.paid_at ? new Date(inv.paid_at).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          }) : 'N/A'}
                        </td>
                        <td className="py-3 px-4 font-semibold">
                          ${parseFloat(inv.amount).toFixed(2)} {inv.currency.toUpperCase()}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            inv.status === 'paid'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                          }`}>
                            {inv.status === 'paid' ? 'Pagado' : inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {inv.invoice_pdf || inv.hosted_invoice_url ? (
                            <a
                              href={inv.invoice_pdf || inv.hosted_invoice_url || '#'}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold transition-colors hover:underline"
                            >
                              <Download className="w-4 h-4" />
                              Factura
                            </a>
                          ) : (
                            <span className="text-slate-400">No disponible</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Features Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Características Incluidas</h3>
            <ul className="space-y-3">
              {subscription.plan.has_ai_scoring && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  Scoring con IA
                </li>
              )}
              {subscription.plan.has_workflows && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  Flujos personalizables
                </li>
              )}
              {subscription.plan.has_reporting && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  Reportes avanzados
                </li>
              )}
              {subscription.plan.has_mobile_app && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  App móvil
                </li>
              )}
              {subscription.plan.has_api_access && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  Acceso API
                </li>
              )}
              {subscription.plan.has_white_label && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  White Label
                </li>
              )}
              {subscription.plan.has_priority_support && (
                <li className="flex items-center gap-3 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-green-600 shrink-0" />
                  Soporte prioritario
                </li>
              )}
            </ul>
          </div>

          {/* Billing Info */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-600" />
              Información de Facturación
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-1">Fecha de Inicio</p>
                <p className="font-medium text-slate-900">
                  {new Date(subscription.start_date).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
              {subscription.trial_end_date && (
                <div>
                  <p className="text-sm text-slate-600 mb-1">Fin de Prueba</p>
                  <p className="font-medium text-slate-900">
                    {new Date(subscription.trial_end_date).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              )}
              {subscription.days_until_renewal !== null && (
                <div>
                  <p className="text-sm text-slate-600 mb-1">Días hasta Renovación</p>
                  <p className="font-medium text-slate-900">
                    {subscription.days_until_renewal} días
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Help Card */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <Shield className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">¿Necesitas ayuda?</h3>
            <p className="text-sm text-slate-600 mb-4">
              Nuestro equipo está disponible para ayudarte con cualquier pregunta.
            </p>
            <button className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Contactar Soporte
            </button>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 relative">
            <button 
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Cancelar Suscripción</h3>
            <p className="text-slate-600 text-sm mb-4">
              Tu suscripción seguirá activa hasta el final del período de facturación actual ({subscription.next_billing_date ? new Date(subscription.next_billing_date).toLocaleDateString('es-ES') : ''}). 
              Después de esa fecha, perderás el acceso a todas las funciones del plan.
            </p>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                ¿Por qué deseas cancelar? (Opcional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Cuéntanos tus motivos para ayudarnos a mejorar..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCancelSubscription}
                disabled={canceling}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors text-sm flex items-center justify-center gap-2"
              >
                {canceling ? 'Cancelando...' : 'Confirmar Cancelación'}
              </button>
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors text-sm"
              >
                Atrás
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CurrentSubscriptionPage;
