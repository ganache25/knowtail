// Schémas construits en vues natives : frise chronologique, barre de proportions.

import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import type { Ingredient } from '../../data/types';
import { C, F, S } from '../../theme';
import { Text } from './Texte';

export function Frise({ dates }: { dates: [string, string][] }) {
  return (
    <View>
      {dates.map(([an, texte], k) => (
        <View key={an + texte} style={[s.friseLigne, k === dates.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={s.friseAn}>{an}</Text>
          <Text style={s.friseTexte}>{texte}</Text>
        </View>
      ))}
    </View>
  );
}

const TEINTES = ['#7A1F3D', '#B5536C', '#D9A441', '#6F8F72', '#C97B4A', '#8C6FA8', '#4F7C8A', '#B8ADA8'];

/** Barre empilée animée : part de chaque ingrédient dans la contenance du cocktail. */
export function Proportions({ ingredients }: { ingredients: Ingredient[] }) {
  const liquides = ingredients.filter((i) => i.unite === 'ml' && (i.qte ?? 0) > 0);
  const total = liquides.reduce((t, i) => t + (i.qte ?? 0), 0);
  const largeur = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    largeur.setValue(0);
    Animated.timing(largeur, {
      toValue: 1,
      duration: 900,
      delay: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [largeur, total]);
  if (!total) return null;
  return (
    <View style={{ gap: S.sm + 2 }}>
      <View style={s.barre}>
        <Animated.View
          style={[s.barreContenu, { width: largeur.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
          {liquides.map((i, k) => (
            <View key={k} style={{ flex: i.qte ?? 0, backgroundColor: TEINTES[k % TEINTES.length] }} />
          ))}
        </Animated.View>
      </View>
      <View style={s.legende}>
        {liquides.map((i, k) => (
          <View key={k} style={s.legendeItem}>
            <View style={[s.pastille, { backgroundColor: TEINTES[k % TEINTES.length] }]} />
            <Text style={s.legendeTxt}>
              {i.nom} · {Math.round(((i.qte ?? 0) / total) * 100)} %
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  friseLigne: { flexDirection: 'row', alignItems: 'baseline', gap: S.md, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.border },
  friseAn: { color: C.accent, fontFamily: F.display, fontSize: 17, lineHeight: 22, width: 92 },
  friseTexte: { color: C.text, fontSize: 15, lineHeight: 21, flex: 1 },
  barre: { height: 14, borderRadius: 2, backgroundColor: C.cardAlt, overflow: 'hidden' },
  barreContenu: { height: 14, flexDirection: 'row' },
  legende: { flexDirection: 'row', flexWrap: 'wrap', columnGap: S.md, rowGap: 6 },
  legendeItem: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  pastille: { width: 10, height: 10, borderRadius: 2 },
  legendeTxt: { flexShrink: 1, color: C.muted, fontSize: 12 },
});
