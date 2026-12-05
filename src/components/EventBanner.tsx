import { useState, useEffect, useRef } from "react";
import { useI18n } from "@/hooks/useTranslations";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getUpcomingEventLinks } from "@/config/eventBanner";
import { CloseIcon } from "./icons";

const GOLD = "#c59d5f";
const BULB_COLORS = ["#e0453a", GOLD, "#3f8f5a", "#f4e7c9"];

/** Twinkling string of lights along the top edge of the banner. */
const Garland = () => (
  <>
    <svg
      aria-hidden="true"
      className="absolute top-0 left-0 w-full h-3"
      preserveAspectRatio="none"
      viewBox="0 0 100 10"
    >
      <path
        d="M0 2 Q 2.5 8 5 2 T 10 2 T 15 2 T 20 2 T 25 2 T 30 2 T 35 2 T 40 2 T 45 2 T 50 2 T 55 2 T 60 2 T 65 2 T 70 2 T 75 2 T 80 2 T 85 2 T 90 2 T 95 2 T 100 2"
        fill="none"
        stroke="#3a4a5f"
        strokeWidth="0.6"
        vectorEffect="non-scaling-stroke"
      />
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
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: (i % 5) * 0.45,
          }}
        />
      ))}
    </div>
  </>
);

interface EventBannerProps {
  onHeightChange: (height: number) => void;
}

export const EventBanner = ({ onHeightChange }: EventBannerProps) => {
  const { goodLabel, getLocalizedPath } = useI18n();
  const navigate = useNavigate();
  const [events, setEvents] = useState(() => getUpcomingEventLinks());
  const [isDismissed, setIsDismissed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // One dismissal per combination of events shown, so a new event re-shows the banner.
  const dismissKey = `${events.map((e) => e.id).join("+")}_banner_dismissed`;
  const isVisible = events.length > 0 && !isDismissed;

  useEffect(() => {
    const check = () => {
      const upcoming = getUpcomingEventLinks();
      setEvents(upcoming);
      const key = `${upcoming.map((e) => e.id).join("+")}_banner_dismissed`;
      setIsDismissed(sessionStorage.getItem(key) === "true");
    };

    check();
    // Check every minute in case an event ends while the user is on the site
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isVisible && containerRef.current) {
      // Use ResizeObserver to update height dynamically if screen sizes change (e.g. mobile wrapping text)
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          onHeightChange(entry.target.clientHeight);
        }
      });

      observer.observe(containerRef.current);
      onHeightChange(containerRef.current.clientHeight);

      return () => observer.disconnect();
    } else {
      onHeightChange(0);
    }
  }, [isVisible, onHeightChange]);

  const handleDismiss = () => {
    sessionStorage.setItem(dismissKey, "true");
    setIsDismissed(true);
    onHeightChange(0);
  };

  // Several events → generic "Les Fêtes" message; a single one → its own message.
  const text =
    events.length > 1
      ? goodLabel("banner_fetes_text")
      : events[0]
        ? goodLabel(events[0].textKey as any)
        : "";

  const links = events.map((event) => ({
    key: event.id,
    href: event.href,
    label: goodLabel(
      (events.length > 1 ? event.buttonKey : event.ctaKey) as any,
    ),
  }));

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="fixed top-0 left-0 right-0 z-[70]"
          >
            <div className="relative bg-[#0c1626] text-white font-lato border-b border-[#c59d5f]/30 shadow-lg overflow-hidden">
              <Garland />
              <div className="relative flex items-center justify-between gap-4 px-6 pt-5 pb-2.5">
                <span
                  className="hidden md:block text-[10px] font-bold uppercase tracking-[0.25em]"
                  style={{ color: GOLD }}
                >
                  {goodLabel("banner_fetes_kicker")}
                </span>
                <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center">
                  <p className="text-xs md:text-sm font-semibold tracking-wide text-gray-100">
                    {text}
                  </p>
                  <div className="flex gap-2 shrink-0">
                    {links.map((link, i) => (
                      <button
                        key={link.key}
                        className={`uppercase tracking-[0.15em] text-[10px] font-extrabold px-4 py-2 transition-colors ${
                          i === 0
                            ? "bg-[#c59d5f] text-black hover:bg-white"
                            : "border border-[#c59d5f] text-[#c59d5f] hover:bg-[#c59d5f] hover:text-black"
                        }`}
                        onClick={() => navigate(getLocalizedPath(link.href))}
                      >
                        {link.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  aria-label="Fermer la notification"
                  className="p-1.5 rounded-full transition-colors z-10 text-gray-400 hover:text-white hover:bg-white/5"
                  onClick={handleDismiss}
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
