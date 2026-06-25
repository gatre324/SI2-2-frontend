import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { LoadingState } from '../ui/LoadingState';
import { MainLayout } from './MainLayout';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * Componente que protege rutas que requieren autenticación.
 * Preserva la URL completa (incluido ?session_id=... de Stripe) al redirigir.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Mostrar loading mientras se verifica la sesión
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingState message="Verificando sesión..." />
      </div>
    );
  }

  // Si no está autenticado, redirigir a login preservando la URL de retorno
  // (incluye query params como ?session_id=... de Stripe Checkout)
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  // Si está autenticado, renderizar el contenido con layout
  return <MainLayout>{children}</MainLayout>;
}


