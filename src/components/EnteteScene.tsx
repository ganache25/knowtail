// En-tête transparent des fiches illustrées. Les boutons sont posés sur une pastille sombre : ils restent
// lisibles sur l'image comme sur le contenu clair qui défile dessous.

import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { retour } from '../lib/navigation';
import type { IconName } from './ui';

export function EnteteScene({ action }: { action?: { icone: IconName; label: string; onPress: () => void } }) {
  const router = useRouter();
  return (
    <Stack.Screen
      options={{
        title: '',
        headerTransparent: true,
        headerStyle: { backgroundColor: 'transparent' },
        headerTintColor: '#FFFFFF',
        headerBackVisible: false,
        headerLeft: () => <BoutonRond icone="chevron-back" label="Retour" onPress={() => retour(router)} />,
        headerRight: action ? () => <BoutonRond {...action} /> : undefined,
      }}
    />
  );
}

function BoutonRond({ icone, label, onPress }: { icone: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={label} style={s.rond}>
      <Ionicons name={icone} size={22} color="#FFFFFF" />
    </Pressable>
  );
}

const s = StyleSheet.create({
  rond: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(38, 22, 27, 0.5)',
  },
});
