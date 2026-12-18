import Svg, { Path } from "react-native-svg";

import { useTheme } from "@/theme";
import { LOGO_PATH } from "@/theme/logo-path";

export function Logo({ size = 84, color }: { size?: number; color?: string }) {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Path d={LOGO_PATH} fill={color ?? theme.ink} fillRule="evenodd" />
    </Svg>
  );
}
