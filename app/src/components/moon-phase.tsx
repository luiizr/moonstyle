import Svg, { Circle, Path } from "react-native-svg";

import { useTheme } from "@/theme";

// Lua de 0 (nova) a 1 (cheia), enchendo de baixo para cima como o logo.
export function MoonPhase({
  fraction,
  size = 32,
  color,
}: {
  fraction: number;
  size?: number;
  color?: string;
}) {
  const t = useTheme();
  const ink = color ?? t.ink;
  const f = Math.min(1, Math.max(0, fraction));
  if (f >= 0.999) {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx={14} cy={14} r={12} fill={ink} />
      </Svg>
    );
  }
  // Metade de baixo + um arco elíptico que define a linha entre luz e sombra.
  const ry = 12 * Math.abs(1 - 2 * f);
  const sweep = f < 0.5 ? 1 : 0;
  const d = `M2 14A12 12 0 0 0 26 14A12 ${ry.toFixed(2)} 0 0 ${sweep} 2 14Z`;
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle
        cx={14}
        cy={14}
        r={12}
        fill="none"
        stroke={t.dark ? "#4A463F" : "#C9C4B8"}
        strokeWidth={1}
      />
      {f > 0.001 ? <Path d={d} fill={ink} /> : null}
    </Svg>
  );
}
