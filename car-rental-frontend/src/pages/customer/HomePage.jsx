import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  CalendarClock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Award,
  MapPin,
  Clock,
} from 'lucide-react';
import {
  useGetLocationsQuery,
  useGetVehiclesQuery,
} from '../../services/api';
import { DataState } from '../../components/common/DataState';
import { localDate } from '../../utils/dates';
import { VehicleCard } from '../../components/common/VehicleCard';
import { Button } from '../../components/common/Button';
import { inputClassName } from '../../components/common/FormField';
import {
  LUXURY_EASE,
  PageTransition,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from '../../components/common/MotionPrimitives';
import fleetHeroImg from '../../assets/images/login-cars-bg.jpg';
import coastalParallaxImg from '../../assets/images/hero-parallax.jpg';

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Verified Chauffeurs' },
  { icon: CalendarClock, label: 'Weekly Flat Rates' },
  { icon: Sparkles, label: 'Flexible Pickup Hubs' },
];

const STEPS = [
  {
    num: '01',
    title: 'Select Car & Dates',
    desc: 'Choose your preferred vehicle and weekly pickup/return dates.',
  },
  {
    num: '02',
    title: 'Transparent Weekly Rate',
    desc: 'Clear weekly pricing with instant demo checkout.',
  },
  {
    num: '03',
    title: 'Verified Driver Assigned',
    desc: 'An eligible, verified chauffeur is assigned to your trip.',
  },
];

const STANDARDS = [
  {
    icon: Award,
    title: 'Chauffeur-Included Service',
    desc: 'Every weekly booking pairs your vehicle with an admin-verified company driver.',
  },
  {
    icon: Clock,
    title: 'Predictable Weekly Billing',
    desc: 'Simple weekly rates without daily surprise surcharges or hidden fees.',
  },
  {
    icon: MapPin,
    title: 'Three Dedicated Hubs',
    desc: 'Pick up and return seamlessly across Downtown, Airport Terminal 1, and Westside.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const swiperRef = useRef(null);

  const locations = useGetLocationsQuery().data || [];
  const [chosenLocation, setPickupLocation] = useState('');
  const pickupLocation = chosenLocation || locations[0]?.name || '';
  const [pickupDate, setPickupDate] = useState(() => localDate(1));
  const [returnDate, setReturnDate] = useState(() => localDate(8));
  const [swiperPaused, setSwiperPaused] = useState(false);

  const fleet = useGetVehiclesQuery();
  const fleetVehicles = (fleet.data || []).slice(0, 10);
  const loopedVehicles =
    fleetVehicles.length > 0 ? [...fleetVehicles, ...fleetVehicles] : [];

  useEffect(() => {
    const el = swiperRef.current;
    if (!el || fleetVehicles.length === 0) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let rafId;
    const step = () => {
      if (!swiperPaused) {
        el.scrollLeft += 0.65;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [swiperPaused, fleetVehicles.length]);
  const searchQuery = `?pickupDate=${pickupDate}&returnDate=${returnDate}&location=${encodeURIComponent(pickupLocation)}`;

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      location: pickupLocation,
      pickupDate,
      returnDate,
    });
    navigate(`/cars?${params.toString()}`);
  };

  const scrollSwiper = (direction) => {
    const el = swiperRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'right' ? 420 : -420,
      behavior: 'smooth',
    });
  };

  return (
    <PageTransition>
      {/* TOP CURTAIN PARALLAX: Fixed/Sticky Hero underneath, Content scrolls smoothly over it */}
      <div className="relative">
        <section className="lg:sticky lg:top-[68px] z-0 min-h-[calc(100vh-68px)] flex items-center bg-obsidian text-ivory border-b border-white/10">
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: LUXURY_EASE }}
                className="lg:col-span-7 space-y-3"
              >
                <div className="inline-flex items-center gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Weekly Car Rentals
                  </p>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.15, ease: LUXURY_EASE }}
                    style={{ originX: 0 }}
                    className="h-[1.5px] w-14 bg-gold/80 rounded-full"
                  />
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-tight text-ivory">
                  Refined weekly vehicles with dedicated, verified drivers.
                </h1>

                <p className="text-sm text-silver max-w-xl">
                  Transparent weekly pricing, flexible pickup hubs, and seamless chauffeur assignment for extended stays.
                </p>

                <div className="pt-1 flex flex-wrap gap-3">
                  {HIGHLIGHTS.map(({ icon: Icon, label }, idx) => (
                    <motion.span
                      key={label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: 0.18 + idx * 0.06,
                        ease: LUXURY_EASE,
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-ivory/85 bg-graphite/70 border border-white/10 px-2.5 py-1 rounded-full"
                    >
                      <Icon className="w-3.5 h-3.5 text-gold" />
                      <span>{label}</span>
                    </motion.span>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.1, ease: LUXURY_EASE }}
                className="hidden sm:block lg:col-span-5"
              >
                <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-gold/30 shadow-2xl bg-graphite">
                  <img
                    src={fleetHeroImg}
                    alt="CrownDrive executive fleet"
                    className="w-full h-full object-cover animate-bg-pan"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-obsidian/15 to-transparent pointer-events-none" />
                </div>
              </motion.div>
            </div>

            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.18, ease: LUXURY_EASE }}
              onSubmit={handleSearch}
              className="mt-8 rounded-xl bg-surface p-3.5 sm:p-4 text-charcoal shadow-xl border border-border-warm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-muted">Pickup location</label>
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className={inputClassName}
                >
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-muted">Pickup date</label>
                <input
                  type="date"
                  value={pickupDate}
                  min={localDate()}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={inputClassName}
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-muted">Return date</label>
                <input
                  type="date"
                  value={returnDate}
                  min={pickupDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className={inputClassName}
                  required
                />
              </div>
              <Button type="submit" variant="gold" size="md" className="w-full">
                Find Cars
              </Button>
            </motion.form>
          </div>
        </section>

        {/* Curtain Layer 1: Scrolls smoothly OVER the fixed Hero */}
        <div className="relative z-10 bg-ivory shadow-[0_-18px_40px_rgba(15,34,54,0.22)]">
          {/* Section 2: 10-Card Large Horizontal Right-Swiper */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-obsidian">
                  Available for your next trip
                </h2>
                <p className="text-xs text-slate-muted mt-0.5">
                  Swipe right to explore all {fleetVehicles.length} vehicles
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollSwiper('left')}
                  aria-label="Previous vehicles"
                  className="h-9 w-9 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold hover:text-obsidian transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSwiper('right')}
                  aria-label="Next vehicles"
                  className="h-9 w-9 rounded-lg border border-border-warm bg-surface flex items-center justify-center text-charcoal hover:border-gold hover:text-obsidian transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <Link
                  to="/cars"
                  className="ml-1 text-sm font-medium text-gold-dark hover:text-obsidian transition-colors whitespace-nowrap"
                >
                  View all →
                </Link>
              </div>
            </ScrollReveal>

            {!fleet.data && <DataState query={fleet} />}
            {fleet.data && fleetVehicles.length === 0 && (
              <p className="text-sm text-slate-muted">No vehicles are listed yet.</p>
            )}

            <div
              ref={swiperRef}
              onMouseEnter={() => setSwiperPaused(true)}
              onMouseLeave={() => setSwiperPaused(false)}
              onTouchStart={() => setSwiperPaused(true)}
              onTouchEnd={() => setSwiperPaused(false)}
              className="flex gap-5 overflow-x-auto pb-3 no-scrollbar"
            >
              {loopedVehicles.map((vehicle, idx) => (
                <div
                  key={`${vehicle.id}-${idx}`}
                  className="shrink-0 w-[310px] sm:w-[360px] lg:w-[400px]"
                >
                  <VehicleCard vehicle={vehicle} size="lg" searchQuery={searchQuery} />
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: How Weekly Rentals Work */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-14">
            <ScrollReveal className="mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-obsidian">
                How weekly rentals work
              </h2>
            </ScrollReveal>

            <div className="relative">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.75, ease: LUXURY_EASE }}
                style={{ originX: 0 }}
                aria-hidden="true"
                className="hidden md:block absolute top-9 left-8 right-8 h-[2px] bg-gradient-to-r from-gold via-gold/70 to-gold/30 pointer-events-none"
              />

              <StaggerGrid className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5">
                {STEPS.map((step) => (
                  <StaggerItem key={step.num}>
                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18, ease: LUXURY_EASE }}
                      className="rounded-xl border border-border-warm bg-surface p-5 space-y-2.5 hover:border-gold/80 hover:shadow-md transition-all"
                    >
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-gold text-xs font-semibold border border-gold/60">
                        {step.num}
                      </span>
                      <h3 className="text-base font-semibold text-obsidian">{step.title}</h3>
                      <p className="text-xs text-slate-muted leading-relaxed">{step.desc}</p>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </section>
        </div>
      </div>

      {/* MID-PAGE 100vh CURTAIN PARALLAX: Fixed 100vh image between Steps & CrownDrive Standard */}
      <div className="relative">
        <section className="sticky top-0 z-0 h-screen overflow-hidden bg-obsidian">
          <img
            src={coastalParallaxImg}
            alt="CrownDrive twilight coastal drive"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/40 to-obsidian/60" />
          <div className="absolute inset-0 flex items-center justify-center text-center px-4">
            <div className="max-w-2xl space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                The Maritime Fleet
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-ivory leading-tight">
                Every Journey, Effortlessly Chauffeur-Driven.
              </h2>
            </div>
          </div>
        </section>

        {/* Curtain Layer 2: The CrownDrive Standard + CTA scrolling over 100vh image */}
        <div className="relative z-10 bg-ivory shadow-[0_-18px_40px_rgba(15,34,54,0.22)]">
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12 space-y-8">
            <div>
              <ScrollReveal className="mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-obsidian">
                  The CrownDrive Standard
                </h2>
              </ScrollReveal>

              <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {STANDARDS.map(({ icon: Icon, title, desc }) => (
                  <StaggerItem key={title}>
                    <div className="rounded-xl border border-border-warm bg-surface p-5 space-y-2 h-full">
                      <div className="h-9 w-9 rounded-lg bg-gold-soft border border-gold/40 flex items-center justify-center text-gold-dark">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-semibold text-obsidian">{title}</h3>
                      <p className="text-xs text-slate-muted leading-relaxed">{desc}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>

            <ScrollReveal>
              <div className="rounded-xl bg-obsidian text-ivory border border-gold/30 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                    Ready for Your Next Week
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-ivory">
                    Reserve your vehicle and verified chauffeur today.
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link to="/cars">
                    <Button variant="gold" size="md">
                      Browse Fleet
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="secondary" size="md">
                      Login / Register
                    </Button>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
