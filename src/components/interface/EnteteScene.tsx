// Barre fixe des pages : retour à gauche, action éventuelle à droite. Opaque, elle ne recouvre jamais le texte.

import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { retour } from '../../lib/navigation';
import { C, LARGEUR, S } from '../../theme';
import type { IconName } from './ui';
import { Text } from './Texte';

/** Marge qui aligne la barre sur la colonne de contenu. */
const useMarge = () => Math.max(S.lg + 2, (useWindowDimensions().width - LARGEUR) / 2);

export function BoutonRetour() {
  const router = useRouter();
  const marge = useMarge();
  return (
    <Pressable onPress={() => retour(router)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Retour" style={[s.bouton, { marginLeft: marge }]}>
      <Ionicons name="arrow-back" size={22} color={C.accent} />
      <Text style={s.txt}>Retour</Text>
    </Pressable>
  );
}

export function EnteteScene({ action }: { action: { icone: IconName; label: string; onPress: () => void } }) {
  const marge = useMarge();
  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          <Pressable onPress={action.onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={action.label} style={[s.bouton, { marginRight: marge }]}>
            <Ionicons name={action.icone} size={24} color={C.accent} />
          </Pressable>
        ),
      }}
    />
  );
}

const s = StyleSheet.create({
  bouton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40 },
  txt: { color: C.accent, fontSize: 15, fontWeight: '500' },
});
