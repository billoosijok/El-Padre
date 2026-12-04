import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Button } from "@heroui/button";
import { motion } from "framer-motion";

import DefaultLayout from "@/layouts/default";
import { SEO } from "@/components/SEO";
import { ChevronDownIcon } from "@/components/icons";
import { useI18n } from "@/hooks/useTranslations";
import { useReservation } from "@/context/ReservationContext";
import type { FestiveEvent } from "@/config/fetes";

const scrollToMenu = () => {
  const el = document.getElementById("menu");
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 100;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
};

interface OrnamentProps {
  kind: FestiveEvent["theme"]["ornament"];
  className?: string;
  size?: number;
  style?: CSSProperties;
}

const Ornament = ({ kind, className = "", size, style }: OrnamentProps) => {
  if (kind === "star") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        fill="currentColor"
        height={size}
        style={style}
        viewBox="0 0 48 48"
        width={size}
      >
        <path d="M24 3l5.6 13.4L44 17.6l-11 9.5 3.4 14.2L24 33.8l-12.4 7.5L15 27.1 4 17.6l14.4-1.2z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={1.2}
      style={style}
      viewBox="0 0 48 48"
      width={size}
    >
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 24 24)`}>
          <line x1="24" x2="24" y1="2" y2="46" />
          <polyline points="18,8 24,13 30,8" />
          <polyline points="18,40 24,35 30,40" />
        </g>
      ))}
      <circle cx="24" cy="24" r="3" />
    </svg>
  );
};

/** Ornaments hanging on thin threads, echoing the printed flyers. */
const HangingOrnaments = ({ event }: { event: FestiveEvent }) => {
  const { accent, ornament } = event.theme;
  const isStar = ornament === "star";
  const items = [
    { left: "6%", drop: 90, size: 46, delay: 0 },
    { left: "18%", drop: 160, size: 30, delay: 0.6 },
    { left: "31%", drop: 60, size: 38, delay: 1.2 },
    { left: "69%", drop: 120, size: 42, delay: 0.3 },
    { left: "82%", drop: 50, size: 28, delay: 0.9 },
    { left: "93%", drop: 180, size: 36, delay: 1.5 },
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[260px] hidden sm:block">
      {items.map((item, i) => (
        <motion.div
          key={i}
          animate={{ rotate: [-3, 3, -3] }}
          className="absolute top-0 flex flex-col items-center origin-top"
          style={{ left: item.left }}
          transition={{
            duration: 6,
            delay: item.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <div
            className="w-px"
            style={{ height: item.drop, backgroundColor: accent, opacity: 0.5 }}
          />
          <Ornament
            kind={ornament}
            size={isStar ? item.size * 0.7 : item.size}
            style={{ color: accent, opacity: 0.8 }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export const FestiveMenuPage = ({ event }: { event: FestiveEvent }) => {
  const { goodLabel, getLocalizedPath, language } = useI18n();
  const { openReservation } = useReservation();
  const { theme, labels } = event;

  const prices = event.prices.map((p) => ({
    amount: p.amount,
    title: goodLabel(p.titleKey),
    detail: goodLabel(p.detailKey),
  }));

  const accentText = { color: theme.accent };
  const accentBg = { backgroundColor: theme.accent };

  return (
    <DefaultLayout homeTreatment>
      <SEO
        breadcrumbs={[
          { name: goodLabel("breadcrumbs_home"), item: "/" },
          { name: goodLabel(labels.breadcrumb), item: event.path },
        ]}
        description={goodLabel(labels.seoDescription)}
        image={event.flyer}
        title={goodLabel(labels.seoTitle)}
      />

      {/* §1 — Hero */}
      <section className="relative h-screen min-h-[640px] flex items-center justify-center overflow-hidden bg-[url('/bg.png')] bg-cover bg-center">
        <div
          className="absolute inset-0"
          style={{ backgroundColor: theme.dark, opacity: 0.85 }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(197,157,95,0.18),transparent_65%)]" />
        <HangingOrnaments event={event} />

        <div className="relative z-10 text-center px-6 flex flex-col items-center gap-6">
          <span
            className="uppercase tracking-[0.3em] text-xs md:text-sm font-bold"
            style={accentText}
          >
            {goodLabel(labels.kicker)}
          </span>
          <h1 className="text-6xl md:text-8xl font-cormorant italic text-white leading-none">
            {goodLabel(labels.title)}
          </h1>
          <div className="h-[1px] w-24" style={accentBg} />
          <p className="max-w-xl text-lg md:text-xl font-lato text-gray-300 leading-relaxed">
            {goodLabel(labels.subtitle)}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-8 font-cormorant text-2xl md:text-3xl text-white">
            {prices.map((p) => (
              <span key={p.amount}>
                <span style={accentText}>{p.amount}</span>{" "}
                <span className="text-gray-300 text-lg md:text-xl">
                  · {p.title}
                </span>
              </span>
            ))}
          </div>
          <Button
            className="btn-ghost mt-4 px-10 py-6 text-lg hover:scale-105"
            variant="bordered"
            onPress={openReservation}
          >
            {goodLabel("reserve")}
          </Button>
        </div>

        <button
          aria-label={goodLabel("festive_scroll_cue")}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-white/80 hover:text-white transition-colors"
          onClick={scrollToMenu}
        >
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold">
            {goodLabel("festive_scroll_cue")}
          </span>
          <ChevronDownIcon className="animate-bounce" size={22} />
        </button>
      </section>

      {/* §2 — The menu */}
      <section
        className="relative py-24 md:py-32 px-6 overflow-hidden"
        id="menu"
        style={{ backgroundColor: theme.paper, color: theme.ink }}
      >
        <Ornament
          className="absolute -top-10 -left-10 w-56 h-56"
          kind={theme.ornament}
          style={{ color: theme.accent, opacity: 0.2 }}
        />
        <Ornament
          className="absolute bottom-10 -right-16 w-72 h-72"
          kind={theme.ornament}
          style={{ color: theme.accent, opacity: 0.2 }}
        />

        <div className="relative max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h3
              className="text-sm uppercase tracking-[0.2em] mb-4 font-bold"
              style={accentText}
            >
              {goodLabel("festive_menu_kicker")}
            </h3>
            <h2
              className="text-5xl md:text-7xl font-cormorant italic"
              style={{ color: theme.ink }}
            >
              {goodLabel(labels.title)}
            </h2>
            <div className="w-24 h-[1px] mx-auto mt-8" style={accentBg} />
          </div>

          <div className="flex flex-col gap-16">
            {event.menu.map((course) => (
              <motion.div
                key={course.titleKey}
                initial={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true, margin: "-80px" }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <h3
                    className="font-cormorant uppercase tracking-[0.15em] text-3xl md:text-4xl whitespace-nowrap"
                    style={{ color: theme.ink }}
                  >
                    {goodLabel(course.titleKey)}
                  </h3>
                  <div
                    className="flex-1 h-[1px]"
                    style={{ ...accentBg, opacity: 0.5 }}
                  />
                </div>
                <ul className="flex flex-col gap-6">
                  {course.dishes.map((dish) => (
                    <li key={dish.name.fr} className="md:pl-6">
                      <p className="font-lato font-bold text-lg tracking-wide">
                        {dish.name[language]}
                        {dish.veggie && (
                          <span className="ml-3 align-middle inline-block text-[10px] uppercase tracking-[0.15em] font-bold text-emerald-800 border border-emerald-800/40 px-2 py-0.5">
                            {goodLabel("festive_veggie")}
                          </span>
                        )}
                      </p>
                      <p className="font-lato italic leading-relaxed mt-1 opacity-75">
                        {dish.description[language]}
                      </p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* §3 — Prices */}
      <section
        className="py-24 md:py-28 px-6 text-white"
        style={{ backgroundColor: theme.dark }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h3
            className="text-sm uppercase tracking-[0.2em] mb-12 font-bold"
            style={accentText}
          >
            {goodLabel("festive_prices_kicker")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {prices.map((p) => (
              <div
                key={p.amount}
                className="border px-8 py-10 flex flex-col items-center gap-3"
                style={{ borderColor: `${theme.accent}66` }}
              >
                <span className="font-cormorant text-6xl" style={accentText}>
                  {p.amount}
                  <span className="text-xl text-gray-400 ml-2">
                    {goodLabel("festive_per_person")}
                  </span>
                </span>
                <span className="font-cormorant text-3xl">{p.title}</span>
                <span className="text-gray-400 font-lato uppercase tracking-[0.15em] text-xs">
                  {p.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* §4 — Reservation CTA */}
      <section className="py-28 md:py-36 px-6 bg-padre-background border-t border-white/5 text-center flex flex-col items-center">
        <h2 className="text-4xl md:text-6xl font-cormorant text-white mb-6 max-w-3xl leading-tight">
          {goodLabel(labels.ctaTitle)}
        </h2>
        <p className="text-gray-400 text-lg font-lato mb-10 max-w-xl">
          {goodLabel(labels.ctaSubtitle)}
        </p>
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <Button
            className="btn-ghost px-12 py-6 text-lg hover:scale-105"
            variant="bordered"
            onPress={openReservation}
          >
            {goodLabel("reserve")}
          </Button>
          <div className="text-lg text-gray-400 font-lato">
            {goodLabel("or_call")}{" "}
            <Link
              className="hover:opacity-80 transition-opacity block md:inline text-xl mt-2 md:mt-0 font-cormorant"
              style={accentText}
              to={getLocalizedPath("/contact")}
            >
              04 68 32 40 11
            </Link>
          </div>
        </div>
      </section>
    </DefaultLayout>
  );
};
