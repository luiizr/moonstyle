import { useEffect, useRef } from 'react';
import { Platform, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';

import { useWebDrag } from '@/lib/web-drag';
import { fonts, type, useTheme } from '@/theme';

export const WHEEL_ITEM = 34;
const ITEM = WHEEL_ITEM;

type Props = { items: string[]; index: number; onChange: (i: number) => void };

// Roda vertical (como o seletor de data do iPhone), com 5 itens visíveis.
export function Wheel({ items, index, onChange }: Props) {
  const t = useTheme();
  const ref = useRef<ScrollViewInstance>(null);
  useWebDrag(ref, { horizontal: false, step: ITEM });

  useEffect(() => {
    ref.current?.scrollTo({ y: index * ITEM, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={Platform.OS === 'web' ? undefined : ITEM}
        decelerationRate="fast"
        scrollEventThrottle={16}
        nestedScrollEnabled
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
        onScroll={(e) => {
          const i = Math.min(items.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
          if (i !== index) onChange(i);
        }}>
        {items.map((label, i) => (
          <View key={label + i} style={styles.item}>
            <Text
              style={
                i === index
                  ? [type.titleMd, { fontFamily: fonts.sansSemi, color: t.ink }]
                  : [type.bodyMd, { color: t.subtle, opacity: Math.abs(i - index) > 1 ? 0.6 : 1 }]
              }>
              {label}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: ITEM * 5, flex: 1 },
  item: { height: ITEM, alignItems: 'center', justifyContent: 'center' },
});
