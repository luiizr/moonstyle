import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Platform, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';

import { useWebDrag } from '@/lib/web-drag';
import { type, useTheme } from '@/theme';

type Props = {
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  major?: number;
  // Desenha só uma a cada N marcações pequenas (as outras viram espaço).
  minorEvery?: number;
  // Pixels entre cada passo.
  gap?: number;
};

// Régua horizontal que se arrasta; o valor é o que fica sob o traço do meio.
export function Ruler({ min, max, step, value, onChange, major = 10, minorEvery = 1, gap = 11 }: Props) {
  const GAP = gap;
  const t = useTheme();
  const ref = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const count = Math.round((max - min) / step) + 1;
  useWebDrag(ref, { horizontal: true, step: GAP, ready: width > 0 });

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
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={styles.wrap}>
      {width > 0 ? (
        <ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={Platform.OS === 'web' ? undefined : GAP}
          decelerationRate="fast"
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingHorizontal: width / 2 }}
          onScroll={(e) => {
            const i = Math.min(count - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / GAP)));
            const v = Number((min + i * step).toFixed(1));
            if (v !== value) onChange(v);
          }}>
          <View style={styles.ticks}>
            {Array.from({ length: count }, (_, i) => {
              const isMajor = i % major === 0;
              const label = Number((min + i * step).toFixed(1));
              return (
                <View key={i} style={{ width: GAP, alignItems: 'flex-start' }}>
                  <View
                    style={{
                      width: 1,
                      height: isMajor ? 18 : 9,
                      backgroundColor: isMajor ? t.subtle : i % minorEvery === 0 ? t.hairline : 'transparent',
                    }}
                  />
                  {isMajor ? (
                    <Text style={[type.labelSm, styles.label, { color: t.subtle }]}>
                      {label.toLocaleString('pt-BR')}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        </ScrollView>
      ) : null}
      <View pointerEvents="none" style={[styles.center, { left: width / 2 - 1, backgroundColor: t.gold }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 40, marginTop: 12 },
  ticks: { flexDirection: 'row', alignItems: 'flex-start', height: 40 },
  label: {
    position: 'absolute',
    top: 22,
    left: -24,
    width: 49,
    minWidth: 49,
    textAlign: 'center',
    fontWeight: '400',
    ...(Platform.OS === 'web' ? ({ whiteSpace: 'nowrap' } as object) : null),
  },
  center: { position: 'absolute', top: -2, width: 2, height: 24, borderRadius: 1 },
});
