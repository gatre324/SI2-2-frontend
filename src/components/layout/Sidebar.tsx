import { NavLink } from 'react-router-dom';
import {
  Users,
  Shield,
  Building2,
  Building,
  Home,
  LayoutDashboard,
  PieChart,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  Package,
  CreditCard,
  FileText,
  Palette,
  HardDrive,
  FileCheck,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  Inbox,
  BarChart3,
  FileSignature,
  Receipt,
  Plug,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '../../features/auth/hooks/useAuth';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  permission?: string;
  adminOnly?: boolean;
}

interface SidebarProps {
  isOpen?: boolean;
  onToggle?: () => void;
}

/**
 * Barra lateral de navegación con menú administrativo
 */
export function Sidebar({ isOpen: externalIsOpen, onToggle }: SidebarProps = {}) {
  const [internalIsOpen, setInternalIsOpen] = useState(true);
  const { hasPermission, userType, roles, institution, tenantBranding } = useAuth();
  
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const toggleSidebar = onToggle || (() => setInternalIsOpen(!internalIsOpen));
  const isTenantAdmin = roles.some((role) => 
    role.toLowerCase().includes('admin') || 
    role.toLowerCase().includes('administrador')
  );
  const displayName = tenantBranding?.display_name || institution?.name || 'Sistema';


  // Definir items del menú (solo para usuarios tenant)
  const menuItems: NavItem[] = [
    {
      to: '/home',
      icon: <Home className="h-5 w-5" />,
      label: 'Inicio',
    },
    {
      to: '/clients',
      icon: <UserCircle className="h-5 w-5" />,
      label: 'Clientes',
      permission: 'clients.view',
    },
    {
      to: '/products',
      icon: <Package className="h-5 w-5" />,
      label: 'Productos Crediticios',
      permission: 'products.view',
    },
    {
      to: '/loans',
      icon: <CreditCard className="h-5 w-5" />,
      label: 'Bandeja de Solicitudes',
      permission: 'loans.view',
    },
    {
      to: '/loans/incoming',
      icon: <Inbox className="h-5 w-5" />,
      label: 'Solicitudes Entrantes',
      // Remove or relax permission for testing visibility
    },
    {
      to: '/active-credits',
      icon: <CreditCard className="h-5 w-5" />,
      label: 'Créditos Activos',
      permission: 'active_credits.view',
    },
    {
      to: '/payments',
      icon: <Receipt className="h-5 w-5" />,
      label: 'Pagos',
      permission: 'payments.view',
    },
    {
      to: '/admin/documents',
      icon: <FileCheck className="h-5 w-5" />,
      label: 'Expedientes y Documentos',
      permission: 'loans.review_loan_documents',
    },
    {
      to: '/garantias',
      icon: <ShieldCheck className="h-5 w-5" />,
      label: 'Garantías',
      permission: 'collaterals.view',
    },
    {
      to: '/contracts',
      icon: <FileSignature className="h-5 w-5" />,
      label: 'Contratos',
      permission: 'contracts.view',
    },
    {
      to: '/insurances',
      icon: <ShieldAlert className="h-5 w-5" />,
      label: 'Seguros de Crédito',
      permission: 'insurances.view',
    },
    {
      to: '/admin/credit-rules',
      icon: <Sliders className="h-5 w-5" />,
      label: 'Reglas de Crédito',
      permission: 'loans.manage_credit_rules',
    },
    {
      to: '/reports',
      icon: <BarChart3 className="h-5 w-5" />,
      label: 'Reportes',
      permission: 'reports.view_report_catalog',
    },
    {
      to: '/integrations',
      icon: <Plug className="h-5 w-5" />,
      label: 'Integraciones Externas',
    },
    {
      to: '/users',
      icon: <Users className="h-5 w-5" />,
      label: 'Usuarios',
      permission: 'users.view',
    },
    {
      to: '/branding',
      icon: <Palette className="h-5 w-5" />,
      label: 'Personalización Visual',
      permission: 'institution.edit',
      adminOnly: true,
    },
    {
      to: '/branches',
      icon: <Building className="h-5 w-5" />,
      label: 'Sucursales',
      adminOnly: true,
    },
    {
      to: '/roles',
      icon: <Shield className="h-5 w-5" />,
      label: 'Roles y Permisos',
      permission: 'roles.view',
    },
    ...(institution?.id && isTenantAdmin ? [{
      to: `/saas/tenants/${institution.id}/backups`,
      icon: <HardDrive className="h-5 w-5" />,
      label: 'Backups',
      adminOnly: true,
    }] : []),
    {
      to: '/subscription/current',
      icon: <Building2 className="h-5 w-5" />,
      label: 'Mi Suscripción',
    },
  ];

  // Items del menú SaaS (solo para superadmin)
  const saasMenuItems: NavItem[] = [
    {
      to: '/saas/dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      label: 'Panel SaaS',
    },
    {
      to: '/saas/tenants',
      icon: <Building2 className="h-5 w-5" />,
      label: 'Instituciones',
    },
    {
      to: '/saas/plans',
      icon: <Package className="h-5 w-5" />,
      label: 'Planes de Suscripción',
    },
    {
      to: '/saas/permissions',
      icon: <Shield className="h-5 w-5" />,
      label: 'Permisos',
    },
    {
      to: '/saas/permissions/coverage',
      icon: <PieChart className="h-5 w-5" />,
      label: 'Reporte Permisos',
    },
  ];

  // Items del menú de Auditoría (solo para superadmin)
  const auditMenuItems: NavItem[] = [
    {
      to: '/audit/dashboard',
      icon: <FileText className="h-5 w-5" />,
      label: 'Bitácora',
    },
  ];

  // Filtrar items según permisos
  const visibleItems = menuItems.filter(item => {
    if (item.adminOnly && !isTenantAdmin) return false;
    if (!item.permission) return true;
    return hasPermission(item.permission);
  });

  // Para SaaS Admin: solo mostrar Reportes y Usuarios de la sección Gestión
  const saasGestionItems = userType === 'saas_admin' 
    ? visibleItems.filter(item => 
        item.to === '/reports' || item.to === '/users'
      )
    : [];

  // Agregar items SaaS si es superadmin
  const allItems = userType === 'saas_admin' 
    ? [...saasMenuItems, ...saasGestionItems]
    : visibleItems;

  // Si no hay items visibles, no mostrar sidebar
  if (allItems.length === 0) {
    return null;
  }

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`
          relative bg-white/80 backdrop-blur-xl border-r border-slate-200
          transition-all duration-300 ease-in-out
          ${isOpen ? 'w-64' : 'w-20'}
        `}
      >
        {/* Botón toggle */}
        <button
          onClick={toggleSidebar}
          className="absolute -right-3.5 top-8 z-50 p-1.5 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 transition-colors"
          aria-label="Toggle sidebar"
        >
          {isOpen ? (
            <ChevronLeft className="h-4 w-4 text-slate-600" />
          ) : (
            <ChevronRight className="h-4 w-4 text-slate-600" />
          )}
        </button>

        {userType !== 'saas_admin' && (
          <div className="px-3 pt-6">
            <div className="rounded-2xl border border-slate-200 bg-white/75 shadow-sm p-3">
              <div className={`flex items-center gap-3 ${!isOpen ? 'justify-center' : ''}`}>
                <div className="h-11 w-11 rounded-xl bg-(--tenant-primary) flex items-center justify-center text-(--tenant-on-primary) font-bold overflow-hidden shrink-0">
                  {tenantBranding?.logo_url ? (
                    <img src={tenantBranding.logo_url} alt={displayName} className="h-full w-full object-contain bg-white p-1" />
                  ) : (
                    <span>{displayName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                {isOpen && (
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{displayName}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {tenantBranding ? 'Identidad white-label activa' : 'Identidad por defecto'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <nav className="h-full overflow-y-auto py-6 px-3">
          {/* Título de sección para SaaS */}
          {userType === 'saas_admin' && (
            <>
              <div className="mb-4">
                {isOpen && (
                  <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Administración SaaS
                  </h3>
                )}
                <div className="space-y-1">
                  {saasMenuItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/saas/permissions'}
                      title={!isOpen ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-(--tenant-primary) shadow-md text-(--tenant-on-primary)'
                            : 'text-slate-700 hover:bg-(--tenant-primary-soft) hover:text-(--tenant-primary)'
                        } ${!isOpen ? 'justify-center' : ''}`
                      }
                    >
                      {item.icon}
                      {isOpen && <span>{item.label}</span>}
                    </NavLink>
                  ))}
                </div>
              </div>

              {/* Sección de Auditoría */}
              <div className="mb-4">
                {isOpen && (
                  <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Auditoría
                  </h3>
                )}
                <div className="space-y-1">
                  {auditMenuItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      title={!isOpen ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-(--tenant-primary) shadow-md text-(--tenant-on-primary)'
                            : 'text-slate-700 hover:bg-(--tenant-primary-soft) hover:text-(--tenant-primary)'
                        } ${!isOpen ? 'justify-center' : ''}`
                      }
                    >
                      {item.icon}
                      {isOpen && <span>{item.label}</span>}
                    </NavLink>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Título de sección para gestión (solo si hay items visibles) */}
          {(userType === 'saas_admin' ? saasGestionItems : visibleItems).length > 0 && (
            <div className={userType === 'saas_admin' ? 'mt-6' : ''}>
              {isOpen && (
                <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Gestión
                </h3>
              )}
              <div className="space-y-1">
                {(userType === 'saas_admin' ? saasGestionItems : visibleItems).map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={!isOpen ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-(--tenant-primary) shadow-md text-(--tenant-on-primary)'
                          : 'text-slate-700 hover:bg-(--tenant-primary-soft) hover:text-(--tenant-primary)'
                      } ${!isOpen ? 'justify-center' : ''}`
                    }
                  >
                    {item.icon}
                    {isOpen && <span>{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
