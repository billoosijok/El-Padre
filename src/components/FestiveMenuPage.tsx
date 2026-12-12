import { Link } from "react-router-dom";
import { Button } from "@heroui/button";
import { motion } from "framer-motion";

import DefaultLayout from "@/layouts/default";
import { SEO } from "@/components/SEO";
import { ChevronDownIcon } from "@/components/icons";
import { useI18n } from "@/hooks/useTranslations";
import { useReservation } from "@/context/ReservationContext";
import { getNextFestiveDate, type FestiveEvent } from "@/config/fetes";
import { Ornament } from "@/components/FestiveOrnament";

const scrollToMenu = () => {
  const el = document.getElementById("menu");
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 100;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
};

/** Ornaments hanging on thin threads, echoing the printed flyers. */
const HangingOrnaments = ({ event }: { event: FestiveEvent }) => {
  const { ornament } = event.theme;
  const accent = event.theme.accentOnDark ?? event.theme.accent;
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

/** Small deterministic PRNG so the scattered decor is identical on every render. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);

  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Confetti of stars across the whole section, as on the New Year flyer. */
const STAR_FIELD = (() => {
  const rand = seeded(2027);

  return Array.from({ length: 90 }, (_, i) => {
    const left = rand() * 100;
    // Keep the reading column calm: stars behind the text are smaller and fainter.
    const behindText = left > 22 && left < 78;

    return {
      left,
      top: rand() * 100,
      size: behindText ? 9 + rand() * 12 : 14 + rand() * 30,
      opacity: behindText ? 0.14 + rand() * 0.1 : 0.3 + rand() * 0.35,
      rotate: rand() * 72,
      twinkle: i % 4 === 0,
      delay: rand() * 4,
    };
  });
})();

/** Valance of snowflakes on threads along the top edge, as on the Christmas flyer. */
const SNOW_GARLAND = (() => {
  const rand = seeded(2026);
  const count = 15;

  return Array.from({ length: count }, (_, i) => {
    const x = i / (count - 1); // 0 → 1 across the section
    const edge = Math.abs(x - 0.5) * 2; // 0 at the centre, 1 at the edges

    return {
      left: 3 + x * 94,
      // Longer threads towards the edges so the heading stays clear.
      drop: 24 + edge * 130 + rand() * 60,
      size: 28 + rand() * 30,
      opacity: 0.5 + edge * 0.35,
      delay: rand() * 3,
    };
  });
})();

/** Loose snowfall down both margins, clear of the reading column. */
const SNOW_DRIFT = (() => {
  const rand = seeded(1224);

  return Array.from({ length: 26 }, (_, i) => {
    const side = rand() * 20; // distance from the nearest edge, in %

    return {
      left: i % 2 ? side : 100 - side,
      top: 14 + rand() * 84,
      size: 14 + rand() * 34,
      opacity: 0.16 + rand() * 0.26,
      rotate: rand() * 60,
    };
  });
})();

/** Decor behind the menu section, on its flat paper colour. */
const MenuBackdrop = ({ theme }: { theme: FestiveEvent["theme"] }) => {
  const { accent, ornament } = theme;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {ornament === "star" ? (
        STAR_FIELD.map((star, i) => (
          <motion.div
            key={i}
            animate={
              star.twinkle
                ? { opacity: [star.opacity, star.opacity * 0.3, star.opacity] }
                : undefined
            }
            className="absolute"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              opacity: star.opacity,
              rotate: star.rotate,
              color: accent,
            }}
            transition={{
              duration: 4.5,
              delay: star.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Ornament kind="star" size={star.size} />
          </motion.div>
        ))
      ) : (
        <>
          {SNOW_GARLAND.map((flake, i) => (
            <motion.div
              key={i}
              animate={{ rotate: [-2.5, 2.5, -2.5] }}
              // Every other thread is dropped on phones so the valance isn't crowded.
              className={`absolute top-0 -translate-x-1/2 flex-col items-center origin-top ${
                i % 2 ? "hidden sm:flex" : "flex"
              }`}
              style={{ left: `${flake.left}%`, opacity: flake.opacity }}
              transition={{
                duration: 7,
                delay: flake.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div
                className="w-px"
                style={{ height: flake.drop, backgroundColor: accent }}
              />
              <Ornament
                kind="snowflake"
                size={flake.size}
                style={{ color: accent }}
              />
            </motion.div>
          ))}
          {SNOW_DRIFT.map((flake, i) => (
            <Ornament
              key={i}
              className={`absolute ${i % 3 === 0 ? "" : "hidden md:block"}`}
              kind="snowflake"
              size={flake.size}
              style={{
                left: `${flake.left}%`,
                top: `${flake.top}%`,
                opacity: flake.opacity,
                color: accent,
                transform: `translate(-50%, -50%) rotate(${flake.rotate}deg)`,
              }}
            />
          ))}
          <Ornament
            className="absolute -bottom-16 -right-20 w-80 h-80"
            kind="snowflake"
            style={{ color: accent, opacity: 0.18 }}
          />
          <Ornament
            className="absolute top-[42%] -left-24 w-64 h-64"
            kind="snowflake"
            style={{ color: accent, opacity: 0.12 }}
          />
        </>
      )}
    </div>
  );
};

export const FestiveMenuPage = ({ event }: { event: FestiveEvent }) => {
  const { goodLabel, getLocalizedPath, language } = useI18n();
  const { openReservationFor } = useReservation();
  // "Réserver" opens the form on the event's next date (e.g. 24/12, then 25/12).
  const reserve = () => openReservationFor(getNextFestiveDate(event));
  const { theme, labels } = event;

  const prices = event.prices.map((p) => ({
    amount: p.amount,
    title: goodLabel(p.titleKey),
    detail: goodLabel(p.detailKey),
  }));

  // `accent*` sits on the paper section, `onDark*` on the hero, prices and CTA.
  const accentText = { color: theme.accent };
  const accentBg = { backgroundColor: theme.accent };
  const onDark = theme.accentOnDark ?? theme.accent;
  const onDarkText = { color: onDark };
  const onDarkBg = { backgroundColor: onDark };
  const headingText = { color: theme.heading ?? theme.ink };
  const veggieColor = theme.veggie ?? "#065f46";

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
            style={onDarkText}
          >
            {goodLabel(labels.kicker)}
          </span>
          <h1 className="text-6xl md:text-8xl font-cormorant italic text-white leading-none">
            {goodLabel(labels.title)}
          </h1>
          <div className="h-[1px] w-24" style={onDarkBg} />
          <p className="max-w-xl text-lg md:text-xl font-lato text-gray-300 leading-relaxed">
            {goodLabel(labels.subtitle)}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-8 font-cormorant text-2xl md:text-3xl text-white">
            {prices.map((p) => (
              <span key={p.amount}>
                <span style={onDarkText}>{p.amount}</span>{" "}
                <span className="text-gray-300 text-lg md:text-xl">
                  · {p.title}
                </span>
              </span>
            ))}
          </div>
          <Button
            className="btn-ghost mt-4 px-10 py-6 text-lg hover:scale-105"
            variant="bordered"
            onPress={reserve}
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
        className={`relative px-6 overflow-hidden pb-24 md:pb-32 ${
          theme.ornament === "snowflake" ? "pt-40 md:pt-52" : "pt-24 md:pt-32"
        }`}
        id="menu"
        style={{ backgroundColor: theme.paper, color: theme.ink }}
      >
        <MenuBackdrop theme={theme} />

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
              style={headingText}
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
                    style={headingText}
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
                          <span
                            className="ml-3 align-middle inline-block text-[10px] uppercase tracking-[0.15em] font-bold border px-2 py-0.5"
                            style={{
                              color: veggieColor,
                              borderColor: `${veggieColor}66`,
                            }}
                          >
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
            style={onDarkText}
          >
            {goodLabel("festive_prices_kicker")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {prices.map((p) => (
              <div
                key={p.amount}
                className="border px-8 py-10 flex flex-col items-center gap-3"
                style={{ borderColor: `${onDark}66` }}
              >
                <span className="font-cormorant text-6xl" style={onDarkText}>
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
            onPress={reserve}
          >
            {goodLabel("reserve")}
          </Button>
          <div className="text-lg text-gray-400 font-lato">
            {goodLabel("or_call")}{" "}
            <Link
              className="hover:opacity-80 transition-opacity block md:inline text-xl mt-2 md:mt-0 font-cormorant"
              style={onDarkText}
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
