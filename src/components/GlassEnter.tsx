import SpecularButton from "./SpecularButton";
import "./GlassEnter.css";

// Label + looping tint inside <GlassSurface>; SpecularButton draws only the metallic stroke around the button.
export default function GlassEnter({ label, onClick, active = false }: { label: string; onClick: () => void; active?: boolean }) {
  return (
    <SpecularButton
      type="button"
      radius={26}
      tint="transparent"
      tintOpacity={0}
      blur={0}
      textColor="rgba(27, 26, 31, 0.72)"
      lineColor="#ffffff"
      baseColor="#646b7a"
      thickness={2.2}
      intensity={active ? 1.35 : 1.05}
      idleIntensity={0.85}
      shineSize={16}
      shineFade={42}
      glow={0.4}
      speed={active ? 2.4 : 0.75}
      autoAnimate
      followMouse
      proximity={220}
      className="pv-glass-enter"
      data-active={active}
      onClick={onClick}
    >
      <span className="pv-glass-enter__tint" aria-hidden="true" />
      <span className="pv-glass-enter__text">{label}</span>
    </SpecularButton>
  );
}
