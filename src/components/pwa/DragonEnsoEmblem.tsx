import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme";

type DragonEnsoEmblemProps = {
  className?: string;
  onReady?: () => void;
};

/**
 * Pure Sumi-e Japanese Ryu Dragon Ouroboros frame.
 * Pre-decodes the active theme's compressed WebP artwork and notifies parent
 * immediately when cached, decoded, or on error so the splash never stalls.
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
      notifyReady();
    }
  }, [mounted, artSrc]);

  return (
    <div className={`otk-dragon-wrap ${className}`.trim()} aria-hidden="true">
      <div className="otk-dragon-art-stage">
        <div className="otk-dragon-head-ember" />
        <img
          ref={imgRef}
          src={mounted ? artSrc : "/dragon-enso-dark.webp"}
          alt=""
          width={512}
          height={512}
          decoding="async"
          fetchPriority="high"
          onLoad={notifyReady}
          onError={notifyReady}
          className={`otk-dragon-art ${mounted && isLight ? "otk-dragon-art--light" : "otk-dragon-art--dark"}`}
        />
      </div>
    </div>
  );
}
