/**
 * Pagina de Exito de Suscripcion
 */

import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  CheckCircle,
  ArrowRight,
  Calendar,
  Gift,
  Zap,
  Users,
  TrendingUp,
  Shield,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { verifyPayment, type VerifyPaymentResponse } from '../services/billingApi';

export default function SubscriptionSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const messageFromState = location.state?.message;
  const [planName, setPlanName] = useState<string>(location.state?.planName || 'Plan');
  const [trialDays, setTrialDays] = useState<number>(location.state?.trialDays || 0);
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error' | 'none'>('loading');
  const [subscriptionData, setSubscriptionData] = useState<VerifyPaymentResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(8);

  const trialEndDate = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000);

  const runVerification = useCallback(async () => {
    setVerificationStatus('loading');
    setErrorMessage('');

    if (sessionId) {
      try {
        const result = await verifyPayment(sessionId);
        setSubscriptionData(result);

        if (result.status === 'paid' || result.subscription) {
          setVerificationStatus('success');
          if (result.subscription?.plan_name) {
            setPlanName(result.subscription.plan_name);
          }
        } else {
          setErrorMessage('Estado del pago: ' + (result.status || 'pendiente') + '. Si completaste el pago, espera unos segundos y vuelve a intentar.');
          setVerificationStatus('error');
        }
      } catch (err: any) {
        console.error('Error verifying payment:', err);
        const msg = err?.message || err?.response?.data?.error || 'No se pudo verificar el pago. Comprueba tu conexion.';
        setErrorMessage(msg);
        setVerificationStatus('error');
      }
    } else if (messageFromState || location.state?.planName) {
      setVerificationStatus('none');
    } else {
      navigate('/subscription/plans', { replace: true });
    }
  }, [sessionId, messageFromState, navigate]);

  useEffect(() => {
    runVerification();
  }, [runVerification]);

  useEffect(() => {
    if (verificationStatus !== 'success' && verificationStatus !== 'none') return;
    if (countdown <= 0) {
      navigate('/subscription/current', { replace: true });
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [verificationStatus, countdown, navigate]);

  const features = [
    { icon: Users, title: 'Gestion de Usuarios', description: 'Administra tu equipo facilmente' },
    { icon: TrendingUp, title: 'Reportes Avanzados', description: 'Analiza el rendimiento en tiempo real' },
    { icon: Shield, title: 'Seguridad Garantizada', description: 'Tus datos estan protegidos' },
  ];

  if (verificationStatus === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <Loader2 className="w-14 h-14 text-blue-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Verificando tu pago...</h2>
          <p className="text-slate-500 text-sm">Esto puede tardar unos segundos.</p>
          {sessionId && (
            <p className="text-xs text-slate-400 mt-4 font-mono bg-slate-100 rounded p-2 break-all">
              {sessionId.substring(0, 30)}...
            </p>
          )}
        </div>
      </div>
    );
  }

  if (verificationStatus === 'error') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-9 h-9 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Error al verificar el pago</h2>
          <p className="text-slate-600 mb-4 text-sm leading-relaxed">
            {errorMessage || 'Hubo un problema. Si ya se realizo el cobro, tu suscripcion se activara automaticamente.'}
          </p>
          {sessionId && (
            <p className="text-xs text-slate-400 mb-6 font-mono bg-slate-50 rounded-lg p-2 break-all">
              Session: {sessionId}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <button
              onClick={runVerification}
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reintentar verificacion
            </button>
            <button
              onClick={() => navigate('/subscription/current')}
              className="w-full py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
            >
              Ver Mi Suscripcion
            </button>
            <button
              onClick={() => navigate('/subscription/plans')}
              className="w-full py-2 text-slate-500 text-sm hover:text-slate-700 transition-colors"
            >
              Volver a Planes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">

        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-md">
            <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
          </div>
        </div>

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-full mb-5 font-medium border border-green-200 text-sm">
            <CheckCircle className="w-4 h-4" />
            Suscripcion Exitosa!
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Bienvenido a{' '}
            <span className="text-blue-600">{planName}!</span>
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto">
            Tu suscripcion ha sido activada exitosamente.
          </p>
          <p className="text-sm text-slate-400 mt-3">
            Redirigiendo automaticamente en{' '}
            <span className="font-bold text-blue-600">{countdown}s</span>...
          </p>
        </div>

        {subscriptionData?.subscription && (
          <div className="bg-white rounded-2xl border border-green-200 shadow-sm p-5 mb-8 max-w-md mx-auto">
            <h3 className="font-semibold text-slate-800 mb-3 text-sm">Detalles confirmados</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Plan</span>
                <span className="font-semibold text-slate-900">{subscriptionData.subscription.plan_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Estado</span>
                <span className="font-semibold text-green-600 capitalize">{subscriptionData.subscription.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pago</span>
                <span className="font-semibold text-green-600">Confirmado</span>
              </div>
            </div>
          </div>
        )}

        {trialDays > 0 && (
          <div className="bg-white rounded-2xl border border-blue-200 shadow-sm p-6 mb-8">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                <Gift className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-bold text-slate-900">{trialDays} Dias de Prueba Gratis</h3>
                <p className="text-slate-500 text-sm">Disfruta de todas las funciones sin costo.</p>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 shrink-0">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="font-bold text-slate-800 text-sm">
                  Hasta {trialEndDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-all group">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                <feature.icon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 text-sm">{feature.title}</h3>
              <p className="text-slate-500 text-xs">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate('/home')}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-sm hover:shadow-md transition-all"
          >
            <Zap className="w-5 h-5" />
            Comenzar Ahora
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate('/subscription/current')}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 transition-all"
          >
            Ver Mi Suscripcion
          </button>
        </div>
      </div>
    </div>
  );
}
