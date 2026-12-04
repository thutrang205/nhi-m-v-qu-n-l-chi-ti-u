import { DAD_PORTRAIT_IMAGE } from "../data/missions";
import { DadExpression } from "../types/game";
import { useTransparentCutout } from "./CutoutImage";

interface DadCharacterProps {
  expression?: DadExpression;
  onClick?: () => void;
  size?: "sm" | "md" | "lg" | "scene";
  className?: string;
}

/**
 * Consistent static 3D cartoon Vietnamese father standing directly in the scene:
 * - Zero white box or rectangular card border
 * - Clean transparent cutout over mission scenery with natural drop shadow
 */
export function DadCharacter({
  onClick,
  size = "scene",
  className = "",
}: DadCharacterProps) {
  const cutoutSrc = useTransparentCutout(DAD_PORTRAIT_IMAGE, 56);

  const sizeClass =
    size === "sm"
      ? "h-36 sm:h-44"
      : size === "md"
      ? "h-52 sm:h-64"
      : size === "lg"
      ? "h-64 sm:h-76"
      : "h-[220px] sm:h-[280px] lg:h-[min(55vh,420px)]";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Nhân vật Bố – Nhấn để hỏi Bố"
      className={`group relative flex items-end justify-center bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD36A] cursor-pointer select-none shrink-0 ${sizeClass} ${className}`}
    >
      <img
        src={cutoutSrc}
        alt="Nhân vật Bố trong Math Family"
        referrerPolicy="no-referrer"
        className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_22px_rgba(16,38,66,0.45)] transition-transform duration-150 group-hover:scale-[1.02]"
      />
    </button>
  );
}
