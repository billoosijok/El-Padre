import { useEffect } from "react";
import { Spinner } from "@heroui/spinner";

import { SEO } from "@/components/SEO";
import { Logo } from "@/components/Logo";
import { useI18n } from "@/hooks/useTranslations";
import { DISHTRIBUTER_REVIEWS_URL } from "@/config/dishtributer";

// Reviews are collected on the page Dishtributer hosts for El Padre. This
// route stays so printed QR codes and old links keep working: it sends the
// guest straight there.
export default function ReviewsPage() {
  const { goodLabel } = useI18n();

  useEffect(() => {
    window.location.replace(DISHTRIBUTER_REVIEWS_URL);
  }, []);

  return (
    <div className="min-h-screen bg-padre-background flex items-center justify-center px-5 py-12 bg-[url('/bg.png')] bg-cover bg-center bg-fixed">
      <SEO
        description={goodLabel("seo_reviews_description")}
        noindex={true}
        title={goodLabel("seo_reviews_title")}
      />
      <div className="absolute inset-0 bg-black/80" />
      <div className="relative z-10 flex flex-col items-center gap-8 text-center">
        <Logo color="#c59d5f" />
        <Spinner color="warning" size="lg" />
        <a
          className="font-lato text-gray-300 underline underline-offset-4 hover:text-padre-primary transition-colors"
          href={DISHTRIBUTER_REVIEWS_URL}
        >
          {goodLabel("review_redirecting")}
        </a>
      </div>
    </div>
  );
}
