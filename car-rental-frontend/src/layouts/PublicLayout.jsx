import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { LUXURY_EASE } from '../components/common/MotionPrimitives';
import { rentalService } from '../services/rentalService';
import { useRentalSync } from '../services/useRentalSync';

const PUBLIC_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/cars', label: 'Browse Cars' },
  { to: '/customer/bookings', label: 'My Bookings' },
];

export function PublicLayout() {
  useRentalSync();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const session = rentalService.getAuthSession();
  const isCustomerSignedIn = session.role === 'customer';

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <header className="sticky top-0 z-40 h-[68px] bg-obsidian text-ivory border-b border-white/10">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="h-8 w-8 rounded-md bg-graphite border border-gold/50 flex items-center justify-center text-gold font-display font-bold text-lg transition-colors group-hover:border-gold">
              C
            </span>
            <span className="font-display text-xl font-semibold tracking-wide text-ivory">
              CrownDrive
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {PUBLIC_NAV.map((item) => {
              const active = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={`relative py-1 text-sm transition-colors duration-150 ${
                    active ? 'text-gold font-medium' : 'text-ivory/80 hover:text-ivory'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="public-nav-underline"
                      transition={{ duration: 0.25, ease: LUXURY_EASE }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-gold rounded-full"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center">
            <Link
              to={isCustomerSignedIn ? '/customer' : '/login'}
              className="btn-gold-metallic px-4 py-2 rounded-lg font-semibold text-xs inline-flex items-center justify-center"
            >
              {isCustomerSignedIn ? 'My Dashboard' : 'Login / Register'}
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 text-ivory/85 hover:text-ivory cursor-pointer"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="md:hidden bg-obsidian border-b border-white/10 px-4 py-3.5 shadow-lg"
            >
              <div className="flex flex-col gap-2.5">
                {PUBLIC_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `text-sm py-1 ${isActive ? 'text-gold font-medium' : 'text-ivory/85'}`
                    }
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to={isCustomerSignedIn ? '/customer' : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-gold-metallic inline-block w-fit mt-1 px-4 py-2 rounded-lg font-semibold text-xs"
                >
                  {isCustomerSignedIn ? 'My Dashboard' : 'Login / Register'}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-obsidian text-silver border-t border-white/10 mt-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-ivory/90">
            <ShieldCheck className="w-4 h-4 text-gold" />
            <span>CrownDrive Weekly Rentals · UI-Only Demo Environment</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>concierge@crowndrive.demo</span>
            <span>·</span>
            <span>+1 (555) 019-2026</span>
            <span>·</span>
            <Link to="/cars" className="hover:text-ivory transition-colors">
              Browse Fleet
            </Link>
            <Link to="/account" className="hover:text-ivory transition-colors">
              My Bookings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
