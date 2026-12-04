import { useState, useEffect, useRef } from "react";
import { useI18n } from "@/hooks/useTranslations";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getUpcomingEventLinks } from "@/config/eventBanner";
import { BannerLink, bannerVariants } from "./EventBanner.prototype";
import { PrototypeSwitcher } from "./PrototypeSwitcher";

interface EventBannerProps {
  onHeightChange: (height: number) => void;
}

export const EventBanner = ({ onHeightChange }: EventBannerProps) => {
  const { goodLabel, getLocalizedPath } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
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

  const links: BannerLink[] = events.map((event) => ({
    key: event.id,
    href: event.href,
    label: goodLabel((events.length > 1 ? event.buttonKey : event.ctaKey) as any),
    kind: event.id.startsWith("noel") ? "noel" : "nouvel_an",
  }));

  const variantKey = searchParams.get("banner") ?? "A";
  const Variant =
    (bannerVariants.find((v) => v.key === variantKey) ?? bannerVariants[0]).Component;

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
            <Variant
              kicker={goodLabel("banner_fetes_kicker")}
              links={links}
              text={text}
              onDismiss={handleDismiss}
              onNavigate={(href) => navigate(getLocalizedPath(href))}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <PrototypeSwitcher param="banner" variants={bannerVariants} />
    </>
  );
};
