// Barre fixe des fiches : retour à gauche, action à droite. Opaque, elle ne recouvre jamais le texte.

import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions } from 'react-native';

import { retour } from '../lib/navigation';
import { C, LARGEUR, S } from '../theme';
import type { IconName } from './ui';

export function EnteteScene({ action }: { action?: { icone: IconName; label: string; onPress: () => void } }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  // Aligné sur la colonne de contenu.
  const marge = Math.max(S.lg + 2, (width - LARGEUR) / 2);
  return (
    <Stack.Screen
      options={{
        title: '',
        headerBackVisible: false,
        headerLeft: () => (
          <Pressable onPress={() => retour(router)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Retour" style={[s.bouton, { marginLeft: marge }]}>
            <Ionicons name="arrow-back" size={22} color={C.accent} />
            <Text style={s.txt}>Retour</Text>
          </Pressable>
        ),
        headerRight: action
          ? () => (
              <Pressable onPress={action.onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={action.label} style={[s.bouton, { marginRight: marge }]}>
                <Ionicons name={action.icone} size={24} color={C.accent} />
              </Pressable>
            )
          : undefined,
      }}
    />
  );
}

const s = StyleSheet.create({
  bouton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40 },
  txt: { color: C.accent, fontSize: 15, fontWeight: '500' },
});
