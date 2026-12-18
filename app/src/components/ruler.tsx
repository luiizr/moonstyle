import { useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";

import { useTheme } from "@/theme";

const GAP = 10; // pixels entre cada marcação

type Props = {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  major?: number;
};

// Régua horizontal que se arrasta; o valor é o que fica sob o traço do meio.
export function Ruler({ min, max, step, value, onChange, major = 10 }: Props) {
  const t = useTheme();
  const ref = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const count = Math.round((max - min) / step) + 1;

  useEffect(() => {
    if (width > 0)
      ref.current?.scrollTo({
        x: Math.round((value - min) / step) * GAP,
        animated: false,
      });
    // Só posiciona na primeira medida; depois quem manda é o dedo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={styles.wrap}
    >
      {width > 0 ? (
        <ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={GAP}
          decelerationRate="fast"
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingHorizontal: width / 2 }}
          onScroll={(e) => {
            const i = Math.min(
              count - 1,
              Math.max(0, Math.round(e.nativeEvent.contentOffset.x / GAP)),
            );
            const v = Number((min + i * step).toFixed(1));
            if (v !== value) onChange(v);
          }}
        >
          <View style={styles.ticks}>
            {Array.from({ length: count }, (_, i) => {
              const isMajor = i % major === 0;
              const isHalf = !isMajor && i % (major / 2) === 0;
              return (
                <View key={i} style={{ width: GAP, alignItems: "flex-start" }}>
                  <View
                    style={{
                      width: 1,
                      height: isMajor ? 20 : isHalf ? 14 : 9,
                      backgroundColor: t.muted,
                    }}
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
      ) : null}
      <View
        pointerEvents="none"
        style={[styles.center, { left: width / 2 - 1, backgroundColor: t.ink }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 30, marginTop: 8 },
  ticks: { flexDirection: "row", alignItems: "flex-end", height: 30 },
  center: {
    position: "absolute",
    bottom: 0,
    width: 2,
    height: 28,
    borderRadius: 1,
  },
});
