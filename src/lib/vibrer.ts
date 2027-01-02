// Retour haptique : légère vibration sur les gestes (sans effet sur le web).

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export function vibrer(fort = false) {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(fort ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
