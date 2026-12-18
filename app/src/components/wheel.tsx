import { useEffect, useRef } from "react";
import {
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { fonts, useTheme } from "@/theme";

const ITEM = 34;

type Props = { items: string[]; index: number; onChange: (i: number) => void };

// Roda vertical (como o seletor de data do iPhone), com 3 itens visíveis.
export function Wheel({ items, index, onChange }: Props) {
  const t = useTheme();
  const ref = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    ref.current?.scrollTo({ y: index * ITEM, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        scrollEventThrottle={16}
        nestedScrollEnabled
        contentContainerStyle={{ paddingVertical: ITEM }}
        onScroll={(e) => {
          const i = Math.min(
            items.length - 1,
            Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)),
          );
          if (i !== index) onChange(i);
        }}
      >
        {items.map((label, i) => (
          <View key={label + i} style={styles.item}>
            <Text
              style={
                i === index
                  ? { fontFamily: fonts.serif, fontSize: 20, color: t.ink }
                  : { fontSize: 13, color: t.muted }
              }
            >
              {label}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: ITEM * 3, flex: 1 },
  item: { height: ITEM, alignItems: "center", justifyContent: "center" },
});
