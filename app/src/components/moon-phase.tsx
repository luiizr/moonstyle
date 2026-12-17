import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

// Lua de 0 (nova) a 1 (cheia), enchendo de baixo para cima como o logo.
export function MoonPhase({
  fraction,
  size = 26,
  variant = 'phase',
}: {
  fraction?: number;
  size?: number;
  variant?: 'phase' | 'rest' | 'future';
}) {
  const t = useTheme();
  if (variant !== 'phase') {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle
          cx={14}
          cy={14}
          r={12}
          fill="none"
          stroke={t.ink}
          strokeWidth={variant === 'rest' ? 1 : 0.8}
          strokeDasharray={variant === 'rest' ? '2.5 2.5' : undefined}
          opacity={variant === 'rest' ? 0.7 : 0.3}
        />
      </Svg>
    );
  }
  const f = Math.min(1, Math.max(0, fraction ?? 0));
  if (f >= 0.999) {
    return (
      <Svg width={size} height={size} viewBox="0 0 28 28">
        <Circle cx={14} cy={14} r={12} fill={t.ink} />
      </Svg>
    );
  }
  // Metade de baixo + um arco elíptico que define a linha entre luz e sombra.
  const ry = 12 * Math.abs(1 - 2 * f);
  const sweep = f < 0.5 ? 1 : 0;
  const d = `M2 14A12 12 0 0 0 26 14A12 ${ry.toFixed(2)} 0 0 ${sweep} 2 14Z`;
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx={14} cy={14} r={12} fill="none" stroke={t.ink} strokeWidth={0.8} opacity={0.45} />
      {f > 0.001 ? <Path d={d} fill={t.ink} /> : null}
    </Svg>
  );
}
