import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Menu } from 'lucide-react';
import {
  useGetBookingsQuery,
  useGetCustomerBookingsQuery,
  useGetDriverAssignmentsQuery,
  useGetDriverProfileQuery,
  useGetDriversQuery,
} from '../../services/api';
import { useLiveRefresh } from '../../hooks/useLiveRefresh';
import { ProfileMenu } from './ProfileMenu';
import { LUXURY_EASE } from './MotionPrimitives';

// A failed load only leaves the list empty; the screens report errors themselves
function useNotifications(role) {
  const customerBookings = useGetCustomerBookingsQuery(undefined, { skip: role !== 'customer' }).data;
  const profile = useGetDriverProfileQuery(undefined, { skip: role !== 'driver' }).data;
  const assignments = useGetDriverAssignmentsQuery(undefined, { skip: role !== 'driver' }).data;
  const adminBookings = useGetBookingsQuery({}, { skip: role !== 'admin' }).data;
  const reviewDrivers = useGetDriversQuery(
    { verificationStatus: 'Pending Review' },
    { skip: role !== 'admin' }
  ).data;

  if (role === 'customer') {
    return (customerBookings || [])
      .filter((b) => b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'Active')
      .slice(0, 4)
      .map((b) => ({
        id: b.id,
        title: `${b.reference} · ${b.vehicle?.name || 'Vehicle'}`,
        subtitle: b.assignedDriver
          ? `${b.status} · Driver: ${b.assignedDriver.name}`
          : `${b.status} · ${b.pickupDate} – ${b.returnDate}`,
        to: `/customer/bookings/${b.id}`,
      }));
  }

  if (role === 'driver') {
    if (!profile || !assignments) return [];
    const items = assignments.slice(0, 3).map((b) => ({
      id: b.id,
      title: `Assigned: ${b.reference}`,
      subtitle: `${b.vehicle?.name || 'Vehicle'} · ${b.pickupDate} – ${b.returnDate}`,
      to: '/driver/rentals',
    }));
    if (profile.verificationStatus !== 'Verified') {
      items.unshift({
        id: 'licence-status',
        title: `Licence: ${profile.verificationStatus}`,
        subtitle: 'Open My Licence to review or update submission',
        to: '/driver/licence',
      });
    }
    return items;
  }

  // Admin
  const pendingBookings = (adminBookings || [])
    .filter((b) => b.status === 'Pending' || (b.status === 'Confirmed' && !b.assignedDriverId))
    .slice(0, 3)
    .map((b) => ({
      id: b.id,
      title: `Booking ${b.reference} (${b.status})`,
      subtitle: b.assignedDriverId
        ? `${b.customerName} · Awaiting confirmation`
        : `${b.customerName} · Driver not assigned`,
      to: `/admin/bookings/${b.id}`,
    }));

  const pendingDrivers = (reviewDrivers || [])
    .slice(0, 2)
    .map((d) => ({
      id: d.id,
      title: `Licence Review: ${d.name}`,
      subtitle: 'Pending admin verification',
      to: '/admin/drivers',
    }));

  return [...pendingBookings, ...pendingDrivers];
}

export function PanelNavbar({ role, onOpenSidebar }) {
  const navigate = useNavigate();
  const bellRef = useRef(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const storageKey = `crowndrive_read_notifs_${role}`;
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const notifications = useNotifications(role);
  // The navbar is on every signed-in screen, so this keeps all of them current
  useLiveRefresh();
  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const saveReadIds = (nextIds) => {
    setReadIds(nextIds);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextIds));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleMarkAllRead = () => {
    const merged = Array.from(new Set([...readIds, ...notifications.map((n) => n.id)]));
    saveReadIds(merged);
  };

  const handleItemClick = (item) => {
    if (!readIds.includes(item.id)) {
      saveReadIds([...readIds, item.id]);
    }
    setNotifOpen(false);
    navigate(item.to);
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-[64px] bg-surface border-b border-border-warm px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile drawer trigger only */}
      <div className="flex items-center">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden p-1.5 rounded-md border border-border-warm text-charcoal hover:bg-ivory transition-colors cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Notification bell on the left of the Profile button */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative" ref={bellRef}>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15, ease: LUXURY_EASE }}
            onClick={() => setNotifOpen((o) => !o)}
            className="relative h-9 w-9 rounded-lg border border-border-warm bg-surface-warm flex items-center justify-center text-charcoal hover:border-gold/70 hover:text-obsidian transition-colors cursor-pointer"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-gold text-obsidian text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: LUXURY_EASE }}
                className="fixed sm:absolute right-3 sm:right-0 top-[68px] sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] sm:w-72 rounded-xl border border-border-warm bg-surface shadow-xl overflow-hidden z-50"
              >
                <div className="px-3.5 py-2.5 border-b border-border-warm bg-surface-warm flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-obsidian">Notifications</span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-[11px] font-medium text-gold-dark hover:text-obsidian transition-colors cursor-pointer"
                    >
                      Mark as read
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-muted">All read</span>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs text-slate-muted text-center">
                    You are all caught up.
                  </p>
                ) : (
                  <div className="divide-y divide-border-warm max-h-72 overflow-y-auto">
                    {notifications.map((item) => {
                      const isUnread = !readIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleItemClick(item)}
                          className={`w-full text-left px-3.5 py-2.5 hover:bg-ivory transition-colors cursor-pointer ${
                            isUnread ? 'bg-gold-soft/35' : ''
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            {isUnread && (
                              <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                            )}
                            <p
                              className={`text-xs truncate ${
                                isUnread ? 'font-semibold text-obsidian' : 'font-medium text-slate-muted'
                              }`}
                            >
                              {item.title}
                            </p>
                          </div>
                          <p className="text-[11px] text-slate-muted truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ProfileMenu role={role} />
      </div>
    </header>
  );
}
