type DragonEnsoEmblemProps = {
  className?: string;
};

/**
 * Pure Sumi-e Japanese Ryu Dragon Ouroboros frame.
 * Removes extra outer halo circles in favor of clean negative space,
 * and nests the eye ember inside the rotating stage so it stays
 * locked to the dragon's eye throughout its orbit around the logo.
 */
export default function DragonEnsoEmblem({ className = "" }: DragonEnsoEmblemProps) {
  return (
    <div className={`otk-dragon-wrap ${className}`.trim()} aria-hidden="true">
      <div className="otk-dragon-art-stage">
        <div className="otk-dragon-head-ember" />
        <img
          src="/dragon-enso-dark.png"
          alt=""
          width={640}
          height={640}
          decoding="async"
          fetchPriority="high"
          className="otk-dragon-art otk-dragon-art--dark"
        />
        <img
          src="/dragon-enso-light.png"
          alt=""
          width={640}
          height={640}
          decoding="async"
          fetchPriority="high"
          className="otk-dragon-art otk-dragon-art--light"
        />
      </div>
    </div>
  );
}
