// Menu principal en haut de page, sur ordinateur. Sur téléphone, la barre d'onglets du bas le remplace.

import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { C, F, GRAND_ECRAN, LARGEUR, S } from '../../theme';
import { Text } from './Texte';

const ENTREES = [
  { l: 'Cocktails', v: '/', pages: /^\/($|cocktail\/)/ },
  { l: 'Mes fiches', v: '/fiches', pages: /^\/(fiches|fiche\/|editeur)/ },
  { l: 'Culture', v: '/culture', pages: /^\/(culture|produits|alcool|article|materiel|marques|guide)/ },
  { l: 'Outils', v: '/outils', pages: /^\/(outils|credits)/ },
] as const;

export function MenuHaut() {
  const { width } = useWindowDimensions();
  const chemin = usePathname();
  const router = useRouter();
  if (width < GRAND_ECRAN) return null;
  return (
    <View style={s.barre} role="navigation">
      <View style={s.colonne}>
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" accessibilityLabel="Knowtail, accueil">
          <Text style={s.marque} nomPropre>Knowtail</Text>
        </Pressable>
        <View style={s.liens}>
          {ENTREES.map((e) => {
            const actif = e.pages.test(chemin);
            return (
              <Pressable key={e.v} onPress={() => router.navigate(e.v)} accessibilityRole="link" aria-current={actif ? 'page' : undefined} style={[s.lien, actif && s.lienActif]}>
                <Text style={[s.lienTxt, actif && { color: C.accent }]}>{e.l}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  barre: { alignItems: 'center', paddingHorizontal: S.lg + 2, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.border },
  colonne: { width: '100%', maxWidth: LARGEUR, height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  marque: { color: C.accent, fontFamily: F.display, fontSize: 26 },
  liens: { flexDirection: 'row', gap: 32, height: '100%' },
  lien: { justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  lienActif: { borderBottomColor: C.accent },
  lienTxt: { color: C.text, fontSize: 16, fontWeight: '500' },
});
