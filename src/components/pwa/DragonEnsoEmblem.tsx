import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme";

type DragonEnsoEmblemProps = {
  className?: string;
  onReady?: () => void;
};

/**
 * Pure Sumi-e Japanese Ryu Dragon Ouroboros frame.
 * Pre-decodes the active theme's compressed WebP artwork before notifying the
 * splash stage so Dragon, eye ember, and BrandLogo appear together on one frame.
 */
export default function DragonEnsoEmblem({ className = "", onReady }: DragonEnsoEmblemProps) {
  const { isLight } = useTheme();
  const [mounted, setMounted] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const notifiedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const artSrc = isLight ? "/dragon-enso-light.webp" : "/dragon-enso-dark.webp";

  const notifyReady = () => {
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    onReadyRef.current?.();
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    notifiedRef.current = false;
  }, [artSrc]);

  useEffect(() => {
    if (!mounted) return;
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === "function") {
        void img
          .decode()
          .catch(() => undefined)
          .finally(notifyReady);
      } else {
        notifyReady();
      }
    }
  }, [mounted, artSrc]);

  return (
    <div className={`otk-dragon-wrap ${className}`.trim()} aria-hidden="true">
      <div className="otk-dragon-art-stage">
        <div className="otk-dragon-head-ember" />
        {mounted && (
          <img
            ref={imgRef}
            src={artSrc}
            alt=""
            width={512}
            height={512}
            decoding="async"
            fetchPriority="high"
            onLoad={() => {
              const img = imgRef.current;
              if (img && typeof img.decode === "function") {
                void img
                  .decode()
                  .catch(() => undefined)
                  .finally(notifyReady);
              } else {
                notifyReady();
              }
            }}
            onError={notifyReady}
            className={`otk-dragon-art ${isLight ? "otk-dragon-art--light" : "otk-dragon-art--dark"}`}
          />
        )}
      </div>
    </div>
  );
}
