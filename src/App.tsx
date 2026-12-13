import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollVideoBackground } from './components/ScrollVideoBackground';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  ChevronDown,
  ChevronRight,
  Flame,
  Heart,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  EXTRA_DESTINATIONS,
  FEATURED_DESTINATION,
  HERO_SHOWCASE_CARDS,
  HOT_DEALS,
  TOP_DESTINATIONS,
  WHY_TRAVEL_FEATURES,
  getRealDiscountLabel,
  type DestinationItem,
  type HotDeal,
  type TravelModality,
} from './data/travelData';
import {
  AllDestinationsModal,
  DestinationModal,
  PackageModal,
  SearchSummaryBanner,
  SignInModal,
} from './components/Modals';

const TOTAL_SECTIONS = 4;
const TRANSITION_LOCK_MS = 760;
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const MODALITY_LABELS: Record<TravelModality, string> = {
  all: 'Todos',
  passagens: 'Passagens',
  hoteis: 'Hotéis',
  pacotes: 'Pacotes',
};

function BrandLogo({
  compact = false,
  onClick,
}: {
  compact?: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.14, ease: EASE_OUT_EXPO }}
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D9480F] text-white shrink-0">
        <Plane className="h-4 w-4 -rotate-12" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[19px] font-bold tracking-tight text-white">TicketPlan</span>
        <span className={`text-[9.5px] font-medium text-white ${compact ? 'mt-0.5' : 'mt-1'}`}>
          Sua viagem, nossa paixão
        </span>
      </span>
    </motion.button>
  );
}

export default function App() {
  // Full-page 100vh section state & refs
  const [activeSection, setActiveSection] = useState(0);
  const activeSectionRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const transitionTimerRef = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const [activeNav, setActiveNav] = useState('Início');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search form state
  const [modality, setModality] = useState<TravelModality>('all');
  const [destinationInput, setDestinationInput] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [travelers, setTravelers] = useState('2 adultos, 1 criança');
  const [appliedSearch, setAppliedSearch] = useState<{
    query: string;
    modality: TravelModality;
    checkIn: string;
    checkOut: string;
    travelers: string;
  } | null>(null);

  // Hot Deals carousel & favorites state
  const [dealStartIndex, setDealStartIndex] = useState(0);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'packages' | 'last-minute' | 'family'>('all');

  // Modals & User state
  const [selectedDeal, setSelectedDeal] = useState<HotDeal | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<DestinationItem | null>(null);
  const [allDestinationsOpen, setAllDestinationsOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [legalNotice, setLegalNotice] = useState<'Política de Privacidade' | 'Termos e Condições' | null>(null);
  const [phoneCopied, setPhoneCopied] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const isAnyModalOpen =
    !!selectedDeal ||
    !!selectedDestination ||
    allDestinationsOpen ||
    signInOpen ||
    !!legalNotice ||
    mobileMenuOpen;

  const isAnyModalOpenRef = useRef(false);
  useEffect(() => {
    isAnyModalOpenRef.current = isAnyModalOpen;
  }, [isAnyModalOpen]);

  const goToSection = useCallback((targetIndex: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SECTIONS - 1, targetIndex));
    if (clamped === activeSectionRef.current) return;
    if (isTransitioningRef.current) return;

    isTransitioningRef.current = true;
    activeSectionRef.current = clamped;
    setActiveSection(clamped);
    setOpenDropdown(null);

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false;
      transitionTimerRef.current = null;
    }, TRANSITION_LOCK_MS);
  }, []);

  const jumpToSection = useCallback((targetIndex: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SECTIONS - 1, targetIndex));
    if (clamped === activeSectionRef.current) return;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    isTransitioningRef.current = true;
    activeSectionRef.current = clamped;
    setActiveSection(clamped);
    setOpenDropdown(null);

    transitionTimerRef.current = window.setTimeout(() => {
      isTransitioningRef.current = false;
      transitionTimerRef.current = null;
    }, TRANSITION_LOCK_MS);
  }, []);

  // Mouse wheel & keyboard listeners with strict single-section lock
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (isAnyModalOpenRef.current) return;
      e.preventDefault();

      if (isTransitioningRef.current) return;
      if (Math.abs(e.deltaY) < 15) return;

      if (e.deltaY > 0) {
        goToSection(activeSectionRef.current + 1);
      } else {
        goToSection(activeSectionRef.current - 1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnyModalOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (tagName === 'input' || tagName === 'select' || tagName === 'textarea') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goToSection(activeSectionRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToSection(activeSectionRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSection(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSection(TOTAL_SECTIONS - 1);
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [goToSection]);

  // Mobile touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isAnyModalOpenRef.current) return;
    if (e.touches.length !== 1) return;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isAnyModalOpenRef.current) return;
    if (touchStartYRef.current === null || touchStartXRef.current === null) return;

    const endY = e.changedTouches[0].clientY;
    const endX = e.changedTouches[0].clientX;
    const deltaY = touchStartYRef.current - endY;
    const deltaX = Math.abs(touchStartXRef.current - endX);

    touchStartYRef.current = null;
    touchStartXRef.current = null;

    if (isTransitioningRef.current) return;
    if (Math.abs(deltaY) < 42 || Math.abs(deltaY) <= deltaX) return;

    if (deltaY > 0) {
      goToSection(activeSectionRef.current + 1);
    } else {
      goToSection(activeSectionRef.current - 1);
    }
  };

  const navDropdownItems: Record<string, { label: string; action: () => void }[]> = {
    Pacotes: [
      {
        label: 'Todos os pacotes',
        action: () => {
          setCategoryFilter('all');
          setDealStartIndex(0);
          jumpToSection(1);
        },
      },
      {
        label: 'Roteiros culturais',
        action: () => {
          setCategoryFilter('packages');
          setDealStartIndex(0);
          jumpToSection(1);
        },
      },
    ],
    'Última Hora': [
      {
        label: 'Ofertas de última hora',
        action: () => {
          setCategoryFilter('last-minute');
          setDealStartIndex(0);
          jumpToSection(1);
        },
      },
    ],
    Família: [
      {
        label: 'Viagens em família',
        action: () => {
          setCategoryFilter('family');
          setDealStartIndex(0);
          jumpToSection(1);
        },
      },
    ],
    Explorar: [
      {
        label: 'Destinos em destaque',
        action: () => jumpToSection(2),
      },
      {
        label: 'Por que escolher a plataforma',
        action: () => jumpToSection(3),
      },
      {
        label: 'Receber ofertas',
        action: () => jumpToSection(3),
      },
    ],
  };

  const filteredDeals = useMemo(() => {
    let list = HOT_DEALS;
    if (categoryFilter !== 'all') {
      list = list.filter((d) => d.category === categoryFilter);
    }
    const activeMod = appliedSearch?.modality ?? modality;
    if (activeMod !== 'all') {
      list = list.filter((d) => d.modalities.includes(activeMod));
    }
    if (appliedSearch?.query.trim()) {
      const q = appliedSearch.query.trim().toLowerCase();
      const matched = list.filter(
        (d) => d.title.toLowerCase().includes(q) || d.country.toLowerCase().includes(q)
      );
      if (matched.length > 0) {
        return matched;
      }
    }
    return list;
  }, [categoryFilter, appliedSearch, modality]);

  const visibleDeals = useMemo(() => {
    if (filteredDeals.length <= 4) return filteredDeals;
    const result: HotDeal[] = [];
    for (let i = 0; i < 4; i++) {
      result.push(filteredDeals[(dealStartIndex + i) % filteredDeals.length]);
    }
    return result;
  }, [filteredDeals, dealStartIndex]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch({
      query: destinationInput,
      modality,
      checkIn,
      checkOut,
      travelers,
    });
    setCategoryFilter('all');
    setDealStartIndex(0);
    jumpToSection(1);
  };

  const handlePrevDeals = () => {
    setDealStartIndex((prev) => (prev - 1 + HOT_DEALS.length) % HOT_DEALS.length);
  };

  const handleNextDeals = () => {
    setDealStartIndex((prev) => (prev + 1) % HOT_DEALS.length);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim());
    if (!valid) {
      setNewsletterStatus('error');
      return;
    }
    setNewsletterStatus('success');
    setNewsletterEmail('');
  };

  const handlePhoneClick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('+55 (11) 4000-0000').catch(() => {});
    }
    setPhoneCopied(true);
    setTimeout(() => setPhoneCopied(false), 2500);
  };

  const renderFeatureIcon = (icon: 'shield' | 'layers' | 'zap' | 'award') => {
    const className =
      'h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#F97316] transition-transform duration-150 group-hover:scale-110';
    switch (icon) {
      case 'shield':
        return <ShieldCheck className={className} />;
      case 'layers':
        return <Layers className={className} />;
      case 'zap':
        return <Zap className={className} />;
      case 'award':
        return <Award className={className} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-[100dvh] w-full overflow-hidden bg-black text-white selection:bg-[#D9480F] selection:text-white touch-pan-x"
      >
        <ScrollVideoBackground activeSection={activeSection} totalSections={TOTAL_SECTIONS} />

        {/* Full-Page Sliding Track (4 strict 100vh sections) */}
        <div
          className="relative z-10 h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{ transform: `translate3d(0, -${activeSection * 100}%, 0)` }}
        >
          {/* ==================== SECTION 1: HEADER + HERO + SEARCH BAR ==================== */}
          <section
            aria-label="Apresentação e Busca"
            className="flex h-full w-full flex-col justify-between overflow-hidden bg-black/40"
          >
            {/* Top Navigation Bar */}
            <header className="shrink-0 border-b border-white/15 bg-black">
              <div className="mx-auto flex h-[64px] max-w-[1160px] items-center justify-between gap-6 px-5 sm:h-[72px] sm:px-6">
                <BrandLogo
                  onClick={() => {
                    setActiveNav('Início');
                    setOpenDropdown(null);
                    jumpToSection(0);
                  }}
                />

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => {
                      setActiveNav('Início');
                      setCategoryFilter('all');
                      setOpenDropdown(null);
                      jumpToSection(0);
                    }}
                    className="relative py-1 text-[14px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Início
                    {activeNav === 'Início' && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="absolute right-0 -bottom-0.5 left-0 h-[2px] rounded-full bg-[#F97316]"
                      />
                    )}
                  </motion.button>

                  {(['Pacotes', 'Última Hora', 'Família', 'Explorar'] as const).map((item) => (
                    <div key={item} className="relative">
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.14 }}
                        onClick={() => {
                          setActiveNav(item);
                          setOpenDropdown((prev) => (prev === item ? null : item));
                        }}
                        className="relative inline-flex items-center gap-1 py-1 text-[14px] font-medium text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{item}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-white transition-transform duration-150 ${
                            openDropdown === item ? 'rotate-180' : ''
                          }`}
                        />
                        {activeNav === item && (
                          <motion.span
                            layoutId="nav-underline"
                            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                            className="absolute right-0 -bottom-0.5 left-0 h-[2px] rounded-full bg-[#F97316]"
                          />
                        )}
                      </motion.button>
                      {openDropdown === item && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                          className="absolute left-0 top-full z-50 mt-2 w-52 rounded-xl border border-white/20 bg-black p-1.5"
                        >
                          {navDropdownItems[item].map((sub) => (
                            <motion.button
                              key={sub.label}
                              type="button"
                              whileHover={{ x: 2 }}
                              whileTap={{ scale: 0.98 }}
                              transition={{ duration: 0.12 }}
                              onClick={() => {
                                sub.action();
                                setOpenDropdown(null);
                              }}
                              className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium text-white hover:bg-[#D9480F] transition-colors cursor-pointer"
                            >
                              {sub.label}
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  ))}
                </nav>

                {/* Header Actions */}
                <div className="hidden items-center gap-3 sm:flex shrink-0">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    onClick={handlePhoneClick}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F97316] bg-black px-4 py-2 text-[13px] font-medium text-white hover:bg-[#D9480F]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Phone className="h-3.5 w-3.5 text-white" />
                    <span>{phoneCopied ? 'Copiado!' : '+55 (11) 4000-0000'}</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => setSignInOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#D9480F] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5 text-white" />
                    <span>{signedInEmail ? signedInEmail.split('@')[0] : 'Entrar'}</span>
                  </motion.button>
                </div>

                {/* Mobile Menu Button */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-label="Abrir menu"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white lg:hidden cursor-pointer"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.button>
              </div>
            </header>

            {/* Hero Main Area */}
            <div className="flex flex-1 items-center overflow-hidden">
              <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 items-center gap-4 px-5 sm:gap-8 sm:px-6 lg:grid-cols-12">
                {/* Left Hero Copy */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={activeSection === 0 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-6"
                >
                  <h1 className="text-[32px] leading-[1.06] font-extrabold tracking-tight text-white sm:text-[46px] lg:text-[52px]">
                    <span className="block">VIAJE MAIS</span>
                    <span className="block">GASTE MENOS</span>
                    <span className="block italic text-[#F5A623]">VIVA MAIS</span>
                  </h1>

                  <p className="mt-2.5 max-w-[440px] text-[13px] leading-[1.55] text-white sm:mt-4 sm:text-[15px]">
                    Compare passagens, hotéis e viagens em um só lugar. Encontre as melhores
                    ofertas e planeje sua próxima aventura.
                  </p>

                  <div className="mt-4 sm:mt-6">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
                      onClick={() => jumpToSection(1)}
                      className="group inline-flex items-center gap-3 rounded-full bg-[#D9480F] py-1.5 pr-1.5 pl-5 text-[13px] font-semibold text-white hover:bg-[#C2410C] transition-colors sm:py-2 sm:pr-2 sm:pl-6 sm:text-[14px] cursor-pointer"
                    >
                      <span>Encontrar ofertas</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#D9480F] transition-transform duration-150 group-hover:translate-x-0.5 sm:h-7 sm:w-7">
                        <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                      </span>
                    </motion.button>
                  </div>
                </motion.div>

                {/* Right Hero 3-Card Country Showcase */}
                <div className="lg:col-span-6">
                  <div className="grid grid-cols-3 items-center gap-2.5 sm:gap-3.5">
                    {HERO_SHOWCASE_CARDS.map((frame) => (
                      <motion.div
                        key={frame.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={activeSection === 0 ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                        whileHover={{ y: -5 }}
                        transition={{ duration: 0.34, delay: frame.delay, ease: EASE_OUT_EXPO }}
                        className={`group relative overflow-hidden ${frame.sizeClass} transition-colors duration-150 hover:border-[#F97316]`}
                      >
                        <img
                          src={frame.image}
                          alt={frame.alt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Search Bar Card with Clean Modality Categories */}
            <div className="shrink-0 px-4 pb-4 sm:pb-6">
              <motion.form
                initial={{ opacity: 0, y: 14 }}
                animate={activeSection === 0 ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.36, delay: 0.14, ease: EASE_OUT_EXPO }}
                onSubmit={handleSearchSubmit}
                className="mx-auto max-w-[1040px] rounded-[16px] border border-white/25 bg-black px-4 py-3 transition-colors duration-150 hover:border-white/40 sm:rounded-[18px] sm:px-6 sm:py-3.5"
              >
                {/* Clean Search Modality Selector */}
                <div className="mb-2.5 flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-2.5">
                  {(['all', 'passagens', 'hoteis', 'pacotes'] as const).map((mod) => {
                    const active = modality === mod;
                    return (
                      <motion.button
                        key={mod}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ duration: 0.13 }}
                        onClick={() => setModality(mod)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-[12px] ${
                          active
                            ? 'bg-[#D9480F] text-white'
                            : 'border border-white/20 bg-black text-white hover:border-[#F97316]'
                        }`}
                      >
                        {MODALITY_LABELS[mod]}
                      </motion.button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 items-end gap-2.5 sm:gap-4 lg:grid-cols-[1.25fr_1fr_1fr_1.15fr_auto]">
                  {/* Para onde vamos? */}
                  <div className="col-span-2 lg:col-span-1">
                    <label
                      htmlFor="search-destination"
                      className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-white sm:mb-1.5 sm:text-[12px]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>Para onde vamos?</span>
                    </label>
                    <input
                      id="search-destination"
                      type="text"
                      value={destinationInput}
                      onChange={(e) => setDestinationInput(e.target.value)}
                      placeholder="Digite seu destino"
                      className="h-[36px] w-full rounded-[10px] border border-white/20 bg-black px-3 text-[12px] text-white placeholder:text-white/65 focus:border-[#F97316] focus:outline-none sm:h-[40px] sm:text-[13px]"
                    />
                  </div>

                  {/* Entrada */}
                  <div>
                    <label
                      htmlFor="check-in"
                      className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-white sm:mb-1.5 sm:text-[12px]"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>Entrada</span>
                    </label>
                    <div className="relative">
                      <input
                        id="check-in"
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        aria-label="Entrada"
                        className="h-[36px] w-full rounded-[10px] border border-white/20 bg-black px-2.5 text-[12px] text-white focus:border-[#F97316] focus:outline-none sm:h-[40px] sm:px-3 sm:text-[13px]"
                      />
                      {!checkIn && (
                        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 bg-black pr-2 text-[11px] text-white/75 sm:left-3 sm:text-[13px]">
                          Selecione a data
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Saída */}
                  <div>
                    <label
                      htmlFor="check-out"
                      className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-white sm:mb-1.5 sm:text-[12px]"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>Saída</span>
                    </label>
                    <div className="relative">
                      <input
                        id="check-out"
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        aria-label="Saída"
                        className="h-[36px] w-full rounded-[10px] border border-white/20 bg-black px-2.5 text-[12px] text-white focus:border-[#F97316] focus:outline-none sm:h-[40px] sm:px-3 sm:text-[13px]"
                      />
                      {!checkOut && (
                        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 bg-black pr-2 text-[11px] text-white/75 sm:left-3 sm:text-[13px]">
                          Selecione a data
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Viajantes */}
                  <div className="col-span-1">
                    <label
                      htmlFor="travelers-select"
                      className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-white sm:mb-1.5 sm:text-[12px]"
                    >
                      <Users className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>Viajantes</span>
                    </label>
                    <div className="relative">
                      <select
                        id="travelers-select"
                        value={travelers}
                        onChange={(e) => setTravelers(e.target.value)}
                        className="h-[36px] w-full appearance-none rounded-[10px] border border-white/20 bg-black pr-7 pl-2.5 text-[12px] text-white focus:border-[#F97316] focus:outline-none cursor-pointer sm:h-[40px] sm:pr-8 sm:pl-3 sm:text-[13px]"
                      >
                        <option value="1 adulto">1 adulto</option>
                        <option value="2 adultos">2 adultos</option>
                        <option value="2 adultos, 1 criança">2 adultos, 1 criança</option>
                        <option value="2 adultos, 2 crianças">2 adultos, 2 crianças</option>
                        <option value="4 adultos">4 adultos</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-white sm:right-3 sm:h-4 sm:w-4" />
                    </div>
                  </div>

                  {/* Buscar ofertas */}
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex h-[36px] items-center justify-center gap-2 rounded-[10px] bg-[#D9480F] px-5 text-[12px] font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:h-[40px] sm:px-7 sm:text-[13px]"
                  >
                    <Search className="h-3.5 w-3.5 text-white sm:h-4 sm:w-4" />
                    <span>Buscar ofertas</span>
                  </motion.button>
                </div>
              </motion.form>
            </div>
          </section>

          {/* ==================== SECTION 2: OFERTAS IMPERDÍVEIS ==================== */}
          <section
            id="hot-deals"
            aria-label="Ofertas Imperdíveis"
            className="flex h-full w-full flex-col justify-center overflow-hidden bg-black/40 py-4"
          >
            <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={activeSection === 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="text-center"
              >
                <h2 className="inline-flex items-center justify-center gap-2 text-[20px] font-extrabold tracking-wide text-white sm:text-[24px]">
                  <Flame className="h-5 w-5 text-[#F97316] sm:h-6 sm:w-6" />
                  <span>OFERTAS IMPERDÍVEIS</span>
                </h2>
                <p className="mt-0.5 text-[12px] text-white sm:mt-1 sm:text-[13px]">
                  Economize na próxima viagem com ofertas selecionadas.
                </p>
              </motion.div>

              {appliedSearch && (
                <SearchSummaryBanner
                  query={appliedSearch.query}
                  modalityLabel={MODALITY_LABELS[appliedSearch.modality]}
                  checkIn={appliedSearch.checkIn}
                  checkOut={appliedSearch.checkOut}
                  travelers={appliedSearch.travelers}
                  matchCount={filteredDeals.length}
                  onClear={() => {
                    setAppliedSearch(null);
                    setDestinationInput('');
                    setModality('all');
                    setCategoryFilter('all');
                  }}
                />
              )}

              {/* Right-aligned Carousel Arrows */}
              <div className="mt-2.5 flex items-center justify-end gap-2 sm:mt-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, x: -2 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  onClick={handlePrevDeals}
                  aria-label="Ofertas anteriores"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F97316] bg-black text-white hover:bg-[#D9480F] transition-colors cursor-pointer sm:h-8 sm:w-8"
                >
                  <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08, x: 2 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  onClick={handleNextDeals}
                  aria-label="Próximas ofertas"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F97316] bg-black text-white hover:bg-[#D9480F] transition-colors cursor-pointer sm:h-8 sm:w-8"
                >
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </motion.button>
              </div>

              {/* 4-Column Hot Deals Grid */}
              <div className="mt-2.5 grid grid-cols-2 gap-3 sm:mt-3 sm:gap-5 lg:grid-cols-4">
                {visibleDeals.map((deal, idx) => {
                  const isFav = !!favorites[deal.id];
                  const discountLabel = getRealDiscountLabel(deal.price, deal.originalPrice);
                  return (
                    <motion.article
                      key={deal.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={activeSection === 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                      whileHover={{ y: -5 }}
                      transition={{
                        duration: 0.34,
                        delay: activeSection === 1 ? 0.08 + idx * 0.06 : 0,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="group relative flex min-h-[215px] flex-col justify-between overflow-hidden rounded-[14px] border border-white/20 bg-neutral-950 p-3 transition-colors duration-150 hover:border-[#F97316] sm:min-h-[310px] sm:rounded-[16px] sm:p-4"
                    >
                      {/* Country Card Background Image + Measured Contrast Scrim */}
                      <img
                        src={deal.image}
                        alt={deal.imageAlt}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/25" />

                      {/* Top Discount + Heart Row */}
                      <div className="relative z-10 flex items-center justify-between">
                        {discountLabel ? (
                          <span className="rounded-full bg-[#E11D48] px-2 py-0.5 text-[10px] font-bold text-white sm:px-2.5 sm:text-[11px]">
                            {discountLabel}
                          </span>
                        ) : (
                          <span />
                        )}
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.82 }}
                          animate={isFav ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                          transition={{ duration: 0.18 }}
                          onClick={() => toggleFavorite(deal.id)}
                          aria-label={`Favoritar ${deal.title}`}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white hover:border-[#F97316] transition-colors cursor-pointer sm:h-7 sm:w-7"
                        >
                          <Heart
                            className={`h-3 w-3 sm:h-3.5 sm:w-3.5 transition-colors duration-150 ${
                              isFav ? 'fill-[#E11D48] text-[#E11D48]' : 'text-white'
                            }`}
                          />
                        </motion.button>
                      </div>

                      {/* Bottom Card Details */}
                      <div className="relative z-10 mt-4 sm:mt-14">
                        <h3 className="truncate text-[14px] font-bold text-white sm:text-[18px]">
                          {deal.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] text-white sm:mt-1 sm:text-[12px]">
                          {deal.duration}
                        </p>
                        <p className="truncate text-[10px] text-white sm:text-[12px]">{deal.stay}</p>

                        <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5 sm:mt-2.5 sm:gap-2">
                          <span className="text-[10px] text-white sm:text-[11.5px]">A partir de</span>
                          <span className="text-[15px] font-bold tabular-nums text-white sm:text-[19px]">
                            R$ {deal.price}
                          </span>
                          <span className="text-[10px] tabular-nums text-white line-through sm:text-[12px]">
                            R$ {deal.originalPrice}
                          </span>
                        </div>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.14 }}
                          onClick={() => setSelectedDeal(deal)}
                          className="mt-2.5 w-full rounded-full bg-[#D9480F] py-1.5 text-[11px] font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer sm:mt-3.5 sm:py-2 sm:text-[13px]"
                        >
                          Ver oferta
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ==================== SECTION 3: DESTINOS EM DESTAQUE ==================== */}
          <section
            id="top-destinations"
            aria-label="Destinos em Destaque"
            className="flex h-full w-full flex-col justify-center overflow-hidden bg-black/40 py-4"
          >
            <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={activeSection === 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="text-center"
              >
                <h2 className="inline-flex items-center justify-center gap-2 text-[20px] font-extrabold tracking-wide text-white sm:text-[24px]">
                  <Plane className="h-5 w-5 text-[#F97316] sm:h-6 sm:w-6" />
                  <span>DESTINOS EM DESTAQUE</span>
                </h2>
                <p className="mt-0.5 text-[12px] text-white sm:mt-1 sm:text-[13px]">
                  Descubra lugares incríveis e encontre sua próxima viagem.
                </p>
              </motion.div>

              {/* 4-Column Asymmetric Bento Grid */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-4">
                {/* Column 1 Featured Tall Card */}
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  animate={activeSection === 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                  whileHover={{ y: -4 }}
                  transition={{
                    duration: 0.34,
                    delay: activeSection === 2 ? 0.06 : 0,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="group relative col-span-2 flex min-h-[148px] flex-col justify-end overflow-hidden rounded-[14px] border border-white/20 bg-neutral-950 p-4 text-center transition-colors duration-150 hover:border-[#F97316] sm:min-h-[260px] sm:rounded-[16px] sm:p-6 lg:col-span-1 lg:row-span-2 lg:min-h-[350px]"
                >
                  <img
                    src={FEATURED_DESTINATION.image}
                    alt={FEATURED_DESTINATION.imageAlt}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/20" />

                  <div className="relative z-10">
                    <h3 className="text-[15px] font-bold tracking-wide text-white sm:text-[18px]">
                      {FEATURED_DESTINATION.country}
                    </h3>
                    <p className="mt-0.5 text-[12px] font-medium text-white sm:text-[14px]">
                      {FEATURED_DESTINATION.landmark}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-white sm:mt-3 sm:text-[12px] sm:leading-relaxed">
                      {FEATURED_DESTINATION.description}
                    </p>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      onClick={() => setSelectedDestination(FEATURED_DESTINATION)}
                      className="mx-auto mt-3 rounded-full border border-[#F97316] bg-[#D9480F] px-5 py-1.5 text-[12px] font-medium text-white hover:bg-[#C2410C] transition-colors cursor-pointer sm:mt-5 sm:px-7 sm:py-2 sm:text-[13px]"
                    >
                      Explorar destino
                    </motion.button>
                  </div>
                </motion.article>

                {/* Columns 2-4, 2 Rows */}
                {TOP_DESTINATIONS.map((dest, idx) => (
                  <motion.button
                    key={dest.id}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={activeSection === 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    whileHover={{ y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{
                      duration: 0.3,
                      delay: activeSection === 2 ? 0.1 + idx * 0.04 : 0,
                      ease: EASE_OUT_EXPO,
                    }}
                    onClick={() => setSelectedDestination(dest)}
                    className="group relative flex min-h-[80px] flex-col justify-end overflow-hidden rounded-[14px] border border-white/20 bg-neutral-950 p-3 text-left transition-colors duration-150 hover:border-[#F97316] cursor-pointer sm:min-h-[167px] sm:rounded-[16px] sm:p-5"
                  >
                    <img
                      src={dest.image}
                      alt={dest.imageAlt}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

                    <div className="relative z-10 flex flex-col">
                      <span className="text-[13px] font-bold tracking-wide text-white sm:text-[16px]">
                        {dest.country}
                      </span>
                      <span className="mt-0.5 text-[11px] text-white sm:text-[13px]">
                        {dest.landmark}
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Ver todos os destinos CTA */}
              <div className="mt-4 text-center sm:mt-6">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => setAllDestinationsOpen(true)}
                  className="group inline-flex items-center gap-3 rounded-full bg-[#D9480F] py-1.5 pr-1.5 pl-5 text-[12px] font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer sm:py-2 sm:pr-2 sm:pl-6 sm:text-[13px]"
                >
                  <span>Ver todos os destinos</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#D9480F] transition-transform duration-150 group-hover:translate-x-0.5 sm:h-6 sm:w-6">
                    <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                </motion.button>
              </div>
            </div>
          </section>

          {/* ==================== SECTION 4: DIFERENCIAIS + NEWSLETTER + RODAPÉ ==================== */}
          <section
            id="why-travel"
            aria-label="Diferenciais, Newsletter e Rodapé"
            className="flex h-full w-full flex-col justify-between overflow-hidden bg-black/40 pt-4 pb-3 sm:pt-7 sm:pb-5"
          >
            {/* VIAJAR BEM COMEÇA AQUI! */}
            <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={activeSection === 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                className="rounded-[16px] border border-white/20 bg-black px-4 py-3.5 sm:rounded-[20px] sm:px-7 sm:py-5"
              >
                <div className="text-center">
                  <h2 className="inline-flex items-center justify-center gap-2 text-[15px] font-extrabold tracking-wide text-white sm:text-[19px]">
                    <Sparkles className="h-4 w-4 text-[#F97316] sm:h-5 sm:w-5" />
                    <span>VIAJAR BEM COMEÇA AQUI!</span>
                  </h2>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 lg:grid-cols-4">
                  {WHY_TRAVEL_FEATURES.map((feat, idx) => (
                    <motion.div
                      key={feat.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={activeSection === 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                      whileHover={{ y: -3 }}
                      transition={{
                        duration: 0.3,
                        delay: activeSection === 3 ? 0.08 + idx * 0.05 : 0,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="group flex items-start gap-2.5 rounded-[12px] border border-white/20 bg-black p-2.5 transition-colors duration-150 hover:border-[#F97316] sm:gap-3 sm:rounded-[14px] sm:p-4"
                    >
                      {renderFeatureIcon(feat.icon)}
                      <div>
                        <h3 className="text-[11px] font-bold leading-snug text-white sm:text-[13.5px]">
                          {feat.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] leading-snug text-white sm:mt-1 sm:text-[12px]">
                          {feat.description}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Newsletter Banner */}
            <div id="newsletter" className="mx-auto w-full max-w-[1160px] px-5 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={activeSection === 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: 0.34,
                  delay: activeSection === 3 ? 0.14 : 0,
                  ease: EASE_OUT_EXPO,
                }}
                className="flex flex-col items-center justify-between gap-3 rounded-[14px] border border-white/20 bg-black px-4 py-3 transition-colors duration-150 hover:border-white/35 sm:gap-5 sm:rounded-[16px] sm:px-7 sm:py-4 lg:flex-row"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#F97316] bg-black text-white sm:h-11 sm:w-11">
                    <Mail className="h-4 w-4 text-white sm:h-5 sm:w-5" />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-white sm:text-[17px]">
                      Receba ofertas em primeira mão
                    </h2>
                    <p className="text-[11px] text-white sm:text-[12.5px]">
                      Novas ofertas, dicas de viagem e oportunidades para economizar.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex w-full items-center gap-2.5 sm:gap-3 lg:w-auto"
                >
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => {
                      setNewsletterEmail(e.target.value);
                      if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                    }}
                    placeholder="Digite seu melhor e-mail"
                    aria-label="Digite seu melhor e-mail"
                    className="h-[36px] min-w-0 flex-1 rounded-[10px] border border-white/25 bg-black px-3 text-[12px] text-white placeholder:text-white/65 focus:border-[#F97316] focus:outline-none sm:h-[40px] sm:min-w-[250px] sm:px-4 sm:text-[13px]"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="h-[36px] rounded-[10px] bg-[#D9480F] px-4 text-[12px] font-semibold text-white hover:bg-[#C2410C] transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:h-[40px] sm:px-6 sm:text-[13px]"
                  >
                    Quero receber
                  </motion.button>
                </form>
              </motion.div>

              {newsletterStatus === 'success' && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 text-right text-[11px] font-medium text-white"
                >
                  Inscrição confirmada. Em breve você receberá nossas melhores ofertas por e-mail.
                </motion.p>
              )}
              {newsletterStatus === 'error' && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1.5 text-right text-[11px] font-medium text-white"
                >
                  Por favor, digite um endereço de e-mail válido.
                </motion.p>
              )}
            </div>

            {/* Footer */}
            <footer className="border-t border-white/15 bg-black">
              <div className="mx-auto max-w-[1160px] px-5 pt-4 sm:px-6 sm:pt-6">
                <div className="grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-12">
                  {/* Brand Column */}
                  <div className="col-span-2 lg:col-span-4">
                    <BrandLogo compact onClick={() => jumpToSection(0)} />
                    <p className="mt-2 max-w-[290px] text-[11px] leading-snug text-white sm:mt-3 sm:text-[12.5px] sm:leading-relaxed">
                      Encontre as melhores opções para sua próxima viagem. Compare, escolha e
                      descubra o mundo economizando.
                    </p>

                    {/* Social Icons */}
                    <div className="mt-2.5 flex items-center gap-2 sm:mt-3.5">
                      {[
                        { label: 'Facebook', glyph: 'f' },
                        { label: 'Instagram', glyph: 'ig' },
                        { label: 'Twitter', glyph: 'x' },
                        { label: 'YouTube', glyph: 'yt' },
                        { label: 'Pinterest', glyph: 'p' },
                      ].map((soc) => (
                        <motion.button
                          key={soc.label}
                          type="button"
                          whileHover={{ scale: 1.12, y: -2 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ duration: 0.14 }}
                          onClick={() => jumpToSection(3)}
                          aria-label={soc.label}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-black text-[10px] font-bold text-white hover:border-[#F97316] hover:bg-[#D9480F] transition-colors cursor-pointer sm:h-7 sm:w-7 sm:text-[11px]"
                        >
                          {soc.glyph}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Acesso rápido */}
                  <div className="lg:col-span-3">
                    <h3 className="text-[12px] font-bold text-white sm:text-[14px]">Acesso rápido</h3>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-white sm:mt-2.5 sm:space-y-1.5 sm:text-[12.5px]">
                      <li>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => {
                            setCategoryFilter('packages');
                            jumpToSection(1);
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          Pacotes de viagem
                        </motion.button>
                      </li>
                      <li>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => {
                            setCategoryFilter('last-minute');
                            jumpToSection(1);
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          Ofertas de última hora
                        </motion.button>
                      </li>
                      <li>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => {
                            setCategoryFilter('family');
                            jumpToSection(1);
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          Viagens em família
                        </motion.button>
                      </li>
                      <li>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => jumpToSection(3)}
                          className="hover:underline cursor-pointer"
                        >
                          Sobre nós
                        </motion.button>
                      </li>
                      <li>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          transition={{ duration: 0.12 }}
                          onClick={() => jumpToSection(3)}
                          className="hover:underline cursor-pointer"
                        >
                          Fale conosco
                        </motion.button>
                      </li>
                    </ul>
                  </div>

                  {/* Destinos populares */}
                  <div className="lg:col-span-2">
                    <h3 className="text-[12px] font-bold text-white sm:text-[14px]">
                      Destinos populares
                    </h3>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-white sm:mt-2.5 sm:space-y-1.5 sm:text-[12.5px]">
                      {['Índia', 'Itália', 'Turquia', 'Tailândia', 'Canadá', 'França'].map(
                        (country) => (
                          <li key={country}>
                            <motion.button
                              type="button"
                              whileHover={{ x: 2 }}
                              transition={{ duration: 0.12 }}
                              onClick={() => {
                                setDestinationInput(country);
                                setAppliedSearch({
                                  query: country,
                                  modality,
                                  checkIn,
                                  checkOut,
                                  travelers,
                                });
                                jumpToSection(1);
                              }}
                              className="text-left text-white hover:underline cursor-pointer"
                            >
                              {country}
                            </motion.button>
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Entre em contato */}
                  <div className="col-span-2 lg:col-span-3">
                    <h3 className="text-[12px] font-bold text-white sm:text-[14px]">
                      Entre em contato
                    </h3>
                    <ul className="mt-1.5 space-y-1.5 text-[11px] text-white sm:mt-2.5 sm:space-y-2 sm:text-[12.5px]">
                      <li className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#F97316] sm:h-4 sm:w-4" />
                        <span>+55 (11) 4000-0000</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#F97316] sm:h-4 sm:w-4" />
                        <span>contato@ticketplan.com.br</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F97316] sm:h-4 sm:w-4" />
                        <span>Av. Paulista, 1000 — São Paulo, SP</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Bottom Copyright Row */}
                <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-3 text-[11px] text-white sm:mt-6 sm:flex-row sm:pt-4 sm:text-[12px]">
                  <p>© 2026 TicketPlan. Todos os direitos reservados.</p>
                  <div className="flex items-center gap-4">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      onClick={() => setLegalNotice('Política de Privacidade')}
                      className="text-white hover:underline cursor-pointer"
                    >
                      Política de Privacidade
                    </motion.button>
                    <span aria-hidden="true">|</span>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      onClick={() => setLegalNotice('Termos e Condições')}
                      className="text-white hover:underline cursor-pointer"
                    >
                      Termos e Condições
                    </motion.button>
                  </div>
                </div>
              </div>
            </footer>
          </section>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 bg-black/95 p-6 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <BrandLogo onClick={() => setMobileMenuOpen(false)} />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 text-white"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>
            <div className="mt-6 flex flex-col gap-4">
              {[
                { label: 'Início', section: 0 },
                { label: 'Pacotes', section: 1 },
                { label: 'Última Hora', section: 1 },
                { label: 'Família', section: 1 },
                { label: 'Explorar', section: 2 },
              ].map((item) => (
                <motion.button
                  key={item.label}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setActiveNav(item.label);
                    setMobileMenuOpen(false);
                    jumpToSection(item.section);
                  }}
                  className="text-left text-base font-semibold text-white"
                >
                  {item.label}
                </motion.button>
              ))}
              <div className="mt-4 flex flex-wrap gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handlePhoneClick}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F97316] px-4 py-2 text-xs font-medium text-white"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{phoneCopied ? 'Copiado!' : '+55 (11) 4000-0000'}</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSignInOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9480F] px-5 py-2 text-xs font-semibold text-white"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Entrar</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Interactive Modals */}
        <PackageModal deal={selectedDeal} onClose={() => setSelectedDeal(null)} />

        <DestinationModal
          destination={selectedDestination}
          onClose={() => setSelectedDestination(null)}
          onBookDestination={(country) => {
            setDestinationInput(country);
            setAppliedSearch({
              query: country,
              modality,
              checkIn,
              checkOut,
              travelers,
            });
            jumpToSection(1);
          }}
        />

        <AllDestinationsModal
          open={allDestinationsOpen}
          destinations={[FEATURED_DESTINATION, ...TOP_DESTINATIONS, ...EXTRA_DESTINATIONS]}
          onClose={() => setAllDestinationsOpen(false)}
          onSelectDestination={(dest) => setSelectedDestination(dest)}
        />

        <SignInModal
          open={signInOpen}
          onClose={() => setSignInOpen(false)}
          onSignedIn={(email) => setSignedInEmail(email)}
        />

        {legalNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="w-full max-w-md rounded-2xl border border-white/25 bg-black p-6 text-white"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">{legalNotice}</h3>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => setLegalNotice(null)}
                  aria-label="Fechar"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#F97316] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white">
                A TicketPlan atua como central de comparação transparente de passagens, hotéis e
                viagens, protegendo seus dados e apresentando condições claras em todas as ofertas.
              </p>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.14 }}
                onClick={() => setLegalNotice(null)}
                className="mt-5 w-full rounded-full bg-[#D9480F] py-2 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
              >
                Fechar
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
