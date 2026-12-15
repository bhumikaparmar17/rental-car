import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  CalendarCheck2,
  CarFront,
  Users,
  CreditCard,
  MapPin,
  User,
  LogOut,
  X,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectSession } from '../services/authSlice';
import { useLogout } from '../hooks/useLogout';
import { useToast } from '../app/ToastContext';
import { LUXURY_EASE } from '../components/common/MotionPrimitives';
import { PanelNavbar } from '../components/common/PanelNavbar';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/admin/cars', label: 'Cars', icon: CarFront },
  { to: '/admin/locations', label: 'Locations', icon: MapPin },
  { to: '/admin/drivers', label: 'Drivers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/profile', label: 'My Profile', icon: User },
];

export function AdminLayout() {
  const logout = useLogout();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const session = useSelector(selectSession);

  if (session.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  const handleSignOut = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
      isActive
        ? 'bg-graphite text-gold font-medium border-l-2 border-gold'
        : 'text-ivory/80 hover:bg-graphite/60 hover:text-ivory'
    }`;

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between">
      <div>
        <div className="h-[64px] px-4 flex items-center justify-between border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-md bg-graphite border border-gold/50 flex items-center justify-center text-gold font-display font-bold">
              C
            </span>
            <span className="font-display text-lg font-semibold text-ivory">CrownDrive</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-ivory/75 hover:text-ivory p-1 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={linkClass}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-ivory/75 hover:bg-graphite/60 hover:text-ivory transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-ivory text-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 bg-obsidian text-ivory sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-obsidian/50 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.24, ease: LUXURY_EASE }}
              className="fixed inset-y-0 left-0 z-50 w-[236px] bg-obsidian text-ivory lg:hidden shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <PanelNavbar role="admin" onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
