import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Check, Calendar, Users, MapPin } from 'lucide-react';
import { getRealDiscountLabel, type DestinationItem, type HotDeal } from '../data/travelData';

const MODAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PackageModalProps {
  deal: HotDeal | null;
  onClose: () => void;
}

export function PackageModal({ deal, onClose }: PackageModalProps) {
  const [booked, setBooked] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');

  if (!deal) return null;

  const discountLabel = getRealDiscountLabel(deal.price, deal.originalPrice);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestEmail.trim()) return;
    setBooked(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: MODAL_EASE }}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/25 bg-black p-6 text-white"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {discountLabel && (
              <span className="inline-block rounded-full bg-[#E11D48] px-2.5 py-0.5 text-xs font-bold text-white">
                {discountLabel}
              </span>
            )}
            <h3 id="package-modal-title" className="mt-2 text-2xl font-bold text-white">
              {deal.title}
            </h3>
            <p className="mt-1 text-sm text-white">
              {deal.duration} · {deal.stay}
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#F97316] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="mt-5 border-t border-white/15 pt-4">
          <p className="text-sm font-semibold text-white">Destaques inclusos na oferta</p>
          <ul className="mt-2.5 space-y-2">
            {deal.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-white">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex items-baseline gap-2 border-t border-white/15 pt-4">
          <span className="text-sm text-white">A partir de</span>
          <span className="text-2xl font-bold tabular-nums text-white">R$ {deal.price}</span>
          <span className="text-sm tabular-nums text-white line-through">
            R$ {deal.originalPrice}
          </span>
        </div>

        {booked ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-5 rounded-xl border border-[#F97316] bg-black p-4 text-sm text-white"
          >
            <p className="font-semibold text-white">Solicitação confirmada</p>
            <p className="mt-1 text-white">
              Enviamos os detalhes comparativos de {deal.title} para {guestEmail}.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              onClick={onClose}
              className="mt-4 w-full rounded-full bg-[#D9480F] py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
            >
              Concluir
            </motion.button>
          </motion.div>
        ) : (
          <form onSubmit={handleConfirm} className="mt-5 space-y-3">
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Nome completo"
              className="w-full rounded-lg border border-white/25 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[#F97316] focus:outline-none"
            />
            <input
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="Digite seu melhor e-mail"
              className="w-full rounded-lg border border-white/25 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[#F97316] focus:outline-none"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.14 }}
              className="w-full rounded-full bg-[#D9480F] py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
            >
              Garantir oferta
            </motion.button>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

interface DestinationModalProps {
  destination: DestinationItem | null;
  onClose: () => void;
  onBookDestination: (country: string) => void;
}

export function DestinationModal({
  destination,
  onClose,
  onBookDestination,
}: DestinationModalProps) {
  if (!destination) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: MODAL_EASE }}
        className="w-full max-w-md rounded-2xl border border-white/25 bg-black p-6 text-white"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-white">{destination.country}</p>
            <h3 id="destination-modal-title" className="mt-1 text-2xl font-bold text-white">
              {destination.landmark}
            </h3>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            aria-label="Fechar janela do destino"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#F97316] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-white">
          {destination.description ||
            `Explore ${destination.landmark} (${destination.country}) comparando passagens aéreas, hotéis e pacotes selecionados em um só lugar.`}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/15 p-4">
          <div>
            <p className="text-xs text-white">A partir de</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-white">
              R$ {destination.startingPrice}
            </p>
          </div>
          <div>
            <p className="text-xs text-white">Melhor época</p>
            <p className="mt-1 text-sm font-semibold text-white">{destination.bestSeason}</p>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.14 }}
          onClick={() => {
            onBookDestination(destination.country);
            onClose();
          }}
          className="mt-5 w-full rounded-full bg-[#D9480F] py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
        >
          Buscar ofertas para este destino
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

interface AllDestinationsModalProps {
  open: boolean;
  destinations: DestinationItem[];
  onClose: () => void;
  onSelectDestination: (dest: DestinationItem) => void;
}

export function AllDestinationsModal({
  open,
  destinations,
  onClose,
  onSelectDestination,
}: AllDestinationsModalProps) {
  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-destinations-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: MODAL_EASE }}
        className="max-h-[85dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/25 bg-black p-6 text-white"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <h3 id="all-destinations-title" className="text-xl font-bold text-white">
              TODOS OS DESTINOS
            </h3>
            <p className="mt-1 text-xs text-white">
              Escolha um destino para comparar períodos recomendados e valores iniciais
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            aria-label="Fechar todos os destinos"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#F97316] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest, idx) => (
            <motion.button
              key={dest.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.03, ease: MODAL_EASE }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onClose();
                onSelectDestination(dest);
              }}
              className="group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-xl border border-white/20 bg-neutral-950 p-4 text-left hover:border-[#F97316] transition-colors cursor-pointer"
            >
              <img
                src={dest.image}
                alt={dest.imageAlt}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/25" />

              <div className="relative z-10">
                <p className="text-xs font-bold tracking-wider text-white">{dest.country}</p>
                <p className="mt-1 text-base font-bold text-white">{dest.landmark}</p>
              </div>
              <div className="relative z-10 mt-3 flex items-center justify-between text-xs text-white">
                <span className="tabular-nums">A partir de R$ {dest.startingPrice}</span>
                <span className="font-semibold text-[#F97316]">Explorar</span>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSignedIn: (email: string) => void;
}

export function SignInModal({ open, onClose, onSignedIn }: SignInModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    onSignedIn(email.trim());
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: MODAL_EASE }}
        className="w-full max-w-sm rounded-2xl border border-white/25 bg-black p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <h3 id="signin-modal-title" className="text-xl font-bold text-white">
            Entrar na TicketPlan
          </h3>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            aria-label="Fechar login"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#F97316] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </motion.button>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-white">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com.br"
              className="mt-1.5 w-full rounded-lg border border-white/25 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[#F97316] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-white">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              className="mt-1.5 w-full rounded-lg border border-white/25 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[#F97316] focus:outline-none"
            />
          </div>
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="w-full rounded-full bg-[#D9480F] py-2.5 text-sm font-semibold text-white hover:bg-[#C2410C] transition-colors cursor-pointer"
          >
            Entrar
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}

interface SearchSummaryBannerProps {
  query: string;
  modalityLabel: string;
  checkIn: string;
  checkOut: string;
  travelers: string;
  matchCount: number;
  onClear: () => void;
}

export function SearchSummaryBanner({
  query,
  modalityLabel,
  checkIn,
  checkOut,
  travelers,
  matchCount,
  onClear,
}: SearchSummaryBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: MODAL_EASE }}
      className="mx-auto mt-3 max-w-[1160px] px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F97316] bg-black px-4 py-2 text-xs text-white">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
            {query || 'Todos os destinos'} ({modalityLabel})
          </span>
          {(checkIn || checkOut) && (
            <span className="inline-flex items-center gap-1.5 text-white">
              <Calendar className="h-3.5 w-3.5 text-[#F97316]" />
              {checkIn || 'Flexível'} → {checkOut || 'Flexível'}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-white">
            <Users className="h-3.5 w-3.5 text-[#F97316]" />
            {travelers}
          </span>
          <span className="text-white">· {matchCount} ofertas encontradas</span>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.14 }}
          onClick={onClear}
          className="rounded-full border border-white/25 px-3 py-0.5 text-[11px] font-medium text-white hover:border-[#F97316] transition-colors cursor-pointer"
        >
          Limpar busca
        </motion.button>
      </div>
    </motion.div>
  );
}
