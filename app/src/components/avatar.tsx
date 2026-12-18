import { Image, ImageSource } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

export function Avatar({
  name,
  image,
  size = 34,
  source,
}: {
  name: string;
  image?: string | null;
  size?: number;
  // Imagem local (ilustração) no lugar da foto, mostrando o rosto no topo.
  source?: ImageSource | number;
}) {
  const t = useTheme();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: t.surface,
          borderColor: t.line,
        },
      ]}>
      {source ? (
        <Image
          source={source}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: '#F4F2EA', transform: [{ scale: 1.9 }, { translateY: size * 0.22 }] },
          ]}
          contentFit="cover"
          contentPosition="top"
        />
      ) : image ? (
        <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Text style={{ color: t.ink, fontSize: size * 0.34 }}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
