/**
 * PROTOTYPE — throwaway floating bar to flip between design variants via a URL param.
 * Only renders in dev builds. Delete together with the prototype it serves.
 */
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

interface PrototypeSwitcherProps {
  param: string;
  variants: ReadonlyArray<{ key: string; name: string }>;
}

export const PrototypeSwitcher = ({ param, variants }: PrototypeSwitcherProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = searchParams.get(param) ?? variants[0].key;
  const index = Math.max(0, variants.findIndex((v) => v.key === current));

  const go = (delta: number) => {
    const next = variants[(index + delta + variants.length) % variants.length];
    const params = new URLSearchParams(searchParams);
    params.set(param, next.key);
    setSearchParams(params, { replace: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-1 rounded-full bg-fuchsia-600 text-white shadow-2xl ring-2 ring-white font-mono text-xs">
      <button className="px-3 py-2 hover:bg-white/20 rounded-l-full" onClick={() => go(-1)}>
        ←
      </button>
      <span className="px-2 whitespace-nowrap">
        {param}: {variants[index].key} — {variants[index].name}
      </span>
      <button className="px-3 py-2 hover:bg-white/20 rounded-r-full" onClick={() => go(1)}>
        →
      </button>
    </div>
  );
};
