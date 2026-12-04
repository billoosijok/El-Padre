/**
 * PROTOTYPE — throwaway. Delete once a banner design is picked.
 *
 * Question: which Christmas-motif treatment should the "Les Fêtes" announcement bar use?
 * Three variants of the event banner, switchable via `?banner=A|B|C` on any page
 * (dev only — see PrototypeSwitcher).
 */
import { motion } from "framer-motion";
import { CloseIcon } from "./icons";

export interface BannerLink {
  key: string;
  label: string;
  href: string;
  kind: "noel" | "nouvel_an";
}

export interface BannerVariantProps {
  kicker: string;
  text: string;
  links: BannerLink[];
  onNavigate: (href: string) => void;
  onDismiss: () => void;
}

const GOLD = "#c59d5f";

const Snowflake = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg aria-hidden="true" className={className} fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeWidth={1.6} viewBox="0 0 48 48" width={size}>
    {[0, 60, 120].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 24 24)`}>
        <line x1="24" x2="24" y1="3" y2="45" />
        <polyline points="18,9 24,14 30,9" />
        <polyline points="18,39 24,34 30,39" />
      </g>
    ))}
  </svg>
);

const Star = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg aria-hidden="true" className={className} fill="currentColor" height={size} viewBox="0 0 48 48" width={size}>
    <path d="M24 3l5.6 13.4L44 17.6l-11 9.5 3.4 14.2L24 33.8l-12.4 7.5L15 27.1 4 17.6l14.4-1.2z" />
  </svg>
);

const Dismiss = ({ onDismiss, className = "" }: { onDismiss: () => void; className?: string }) => (
  <button
    aria-label="Fermer la notification"
    className={`p-1.5 rounded-full transition-colors z-10 ${className}`}
    onClick={onDismiss}
  >
    <CloseIcon size={14} />
  </button>
);

/* ------------------------------------------------------------------ */
/* A — Guirlande: navy bar with a twinkling string of lights on top    */
/* ------------------------------------------------------------------ */

const BULB_COLORS = ["#e0453a", GOLD, "#3f8f5a", "#f4e7c9"];

export const VariantA = ({ kicker, text, links, onNavigate, onDismiss }: BannerVariantProps) => (
  <div className="relative bg-[#0c1626] text-white font-lato border-b border-[#c59d5f]/30 shadow-lg overflow-hidden">
    {/* Wire + bulbs */}
    <svg aria-hidden="true" className="absolute top-0 left-0 w-full h-3" preserveAspectRatio="none" viewBox="0 0 100 10">
      <path d="M0 2 Q 2.5 8 5 2 T 10 2 T 15 2 T 20 2 T 25 2 T 30 2 T 35 2 T 40 2 T 45 2 T 50 2 T 55 2 T 60 2 T 65 2 T 70 2 T 75 2 T 80 2 T 85 2 T 90 2 T 95 2 T 100 2" fill="none" stroke="#3a4a5f" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
    <div className="absolute top-0 left-0 right-0 flex justify-around px-[1.25%] pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.35, 1, 0.35] }}
          className="block w-1.5 h-2 rounded-full mt-[7px]"
          style={{
            backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
            boxShadow: `0 0 6px ${BULB_COLORS[i % BULB_COLORS.length]}`,
          }}
          transition={{ duration: 2.4, repeat: Infinity, delay: (i % 5) * 0.45 }}
        />
      ))}
    </div>

    <div className="relative flex items-center justify-between gap-4 px-6 pt-5 pb-2.5">
      <span className="hidden md:block text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: GOLD }}>
        {kicker}
      </span>
      <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center">
        <p className="text-xs md:text-sm font-semibold tracking-wide text-gray-100">{text}</p>
        <div className="flex gap-2 shrink-0">
          {links.map((link, i) => (
            <button
              key={link.key}
              className={`uppercase tracking-[0.15em] text-[10px] font-extrabold px-4 py-2 transition-colors ${
                i === 0
                  ? "bg-[#c59d5f] text-black hover:bg-white"
                  : "border border-[#c59d5f] text-[#c59d5f] hover:bg-[#c59d5f] hover:text-black"
              }`}
              onClick={() => onNavigate(link.href)}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
      <Dismiss className="text-gray-400 hover:text-white hover:bg-white/5" onDismiss={onDismiss} />
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* B — Neige: falling snow, script kicker, segmented pill of choices   */
/* ------------------------------------------------------------------ */

const FLAKES = Array.from({ length: 28 }).map((_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 2 + (i % 3),
  duration: 5 + (i % 5),
  delay: (i % 7) * 0.8,
}));

export const VariantB = ({ kicker, text, links, onNavigate, onDismiss }: BannerVariantProps) => (
  <div className="relative bg-gradient-to-r from-[#1b1b1b] via-[#232323] to-[#1b1b1b] text-white font-lato border-b border-white/10 shadow-lg overflow-hidden">
    {FLAKES.map((f, i) => (
      <motion.span
        key={i}
        animate={{ y: [-8, 64], opacity: [0, 0.9, 0] }}
        className="absolute top-0 rounded-full bg-white pointer-events-none"
        style={{ left: f.left, width: f.size, height: f.size }}
        transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: "linear" }}
      />
    ))}

    <div className="relative flex items-center justify-between gap-4 px-6 py-2.5">
      <div className="hidden md:flex items-center gap-2" style={{ color: GOLD }}>
        <Snowflake size={16} />
        <span className="font-cormorant italic text-xl leading-none">{kicker}</span>
      </div>
      <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center">
        <p className="text-xs md:text-sm tracking-wide text-gray-200">{text}</p>
        <div className="flex rounded-full border border-white/20 bg-black/30 p-0.5 shrink-0">
          {links.map((link) => (
            <button
              key={link.key}
              className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white hover:bg-white hover:text-black transition-colors"
              onClick={() => onNavigate(link.href)}
            >
              {link.kind === "noel" ? <Snowflake size={12} /> : <Star size={11} />}
              {link.label}
            </button>
          ))}
        </div>
      </div>
      <Dismiss className="text-gray-400 hover:text-white hover:bg-white/5" onDismiss={onDismiss} />
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* C — Deux portes: the bar *is* the two choices, split down the middle */
/* ------------------------------------------------------------------ */

export const VariantC = ({ kicker, links, onNavigate, onDismiss }: BannerVariantProps) => (
  <div className="relative flex text-white font-lato shadow-lg border-b border-[#c59d5f]/30">
    {links.map((link) => {
      const isNoel = link.kind === "noel";
      return (
        <button
          key={link.key}
          className={`group relative flex-1 overflow-hidden py-3 px-6 flex items-center gap-3 transition-colors ${
            isNoel
              ? "justify-end bg-[#0c1626] hover:bg-[#13213a] pr-16"
              : "justify-start bg-[#15110a] hover:bg-[#211a0e] pl-16"
          } ${links.length === 1 ? "justify-center px-6" : ""}`}
          onClick={() => onNavigate(link.href)}
        >
          {/* Motif wallpaper */}
          <div className="absolute inset-0 flex items-center justify-around opacity-[0.12] pointer-events-none" style={{ color: GOLD }}>
            {Array.from({ length: 8 }).map((_, i) =>
              isNoel ? <Snowflake key={i} size={i % 2 ? 22 : 30} /> : <Star key={i} size={i % 2 ? 14 : 20} />,
            )}
          </div>
          <span className="relative text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] group-hover:text-[#c59d5f] transition-colors">
            {link.label}
          </span>
          <span className="relative transition-transform group-hover:translate-x-1" style={{ color: GOLD }}>
            →
          </span>
        </button>
      );
    })}

    {/* Centre medallion at the seam */}
    {links.length > 1 && (
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden sm:flex items-center gap-1.5 rounded-full border border-[#c59d5f] bg-black px-3 py-1" style={{ color: GOLD }}>
        <Snowflake size={11} />
        <span className="font-cormorant italic text-sm leading-none whitespace-nowrap">{kicker}</span>
        <Star size={10} />
      </div>
    )}

    <Dismiss className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white hover:bg-white/10" onDismiss={onDismiss} />
  </div>
);

export const bannerVariants = [
  { key: "A", name: "Guirlande", Component: VariantA },
  { key: "B", name: "Neige", Component: VariantB },
  { key: "C", name: "Deux portes", Component: VariantC },
] as const;
