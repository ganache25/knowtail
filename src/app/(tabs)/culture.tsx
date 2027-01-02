import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bouteille, Outil, Triangle3S, Verre } from '../../components/Illustrations';
import { fr, GrandTitre, Liste, Page, Touche } from '../../components/interface/ui';
import { ALCOOLS, ARTICLES } from '../../data/produits/alcools';
import { BARS, FIGURES, LIVRES } from '../../data/culture/cultureBar';
import { OUTILS, VERRERIE_DETAIL } from '../../data/culture/materiel';
import { SOCIETES } from '../../data/marques/societes';
import { C, F, S } from '../../theme';
import { Text } from '../../components/interface/Texte';

function Rubrique({
  titre,
  texte,
  detail,
  visuel,
  onPress,
}: {
  titre: string;
  texte: string;
  detail: string;
  visuel: ReactNode;
  onPress: () => void;
}) {
  return (
      <Touche onPress={onPress} style={s.carte}>
        <View style={s.visuel}>{visuel}</View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.titre}>{titre}</Text>
          <Text style={s.texte}>{fr(texte)}</Text>
          <Text style={s.detail}>{detail}</Text>
        </View>
      </Touche>
  );
}

export default function Culture() {
  const router = useRouter();
  return (
    <Page onglet large>
      <GrandTitre sousTitre="Les produits, le métier, les outils et le référentiel.">Culture</GrandTitre>

      <Liste colonnes>
      <Rubrique
        titre="Culture produits"
        texte="Spiritueux, liqueurs, vins, bières, produits frais et acides : histoire, élaboration, arômes."
        detail={`${ALCOOLS.length} fiches · ${ARTICLES.length} articles`}
        visuel={
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            <Bouteille couleur="#C98A3C" taille={30} />
            <Bouteille couleur="#DCEAE4" taille={36} />
            <Bouteille couleur="#8E2F2A" taille={30} />
          </View>
        }
        onPress={() => router.push('/produits')}
      />
      <Rubrique
        titre="Culture bar"
        texte="L’histoire du cocktail, les grandes figures, les bars mythiques, le métier."
        detail={`${FIGURES.length} figures · ${BARS.length} bars · ${LIVRES.length} livres`}
        visuel={<Verre verre="Martini" couleur="#E8EEE6" taille={74} />}
        onPress={() => router.push('/culture-bar')}
      />
      <Rubrique
        titre="Matériel de bar"
        texte="Chaque outil et chaque verre : à quoi il sert, comment s’en servir."
        detail={`${OUTILS.length} outils · ${VERRERIE_DETAIL.length} verres`}
        visuel={
          <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
            <Outil id="boston" taille={50} />
            <Outil id="doseur" taille={40} />
          </View>
        }
        onPress={() => router.push('/materiel')}
      />
      <Rubrique
        titre="Guide du socle"
        texte="Bonnes pratiques, familles, méthodes, calcul du TAV et lexique professionnel."
        detail="Référentiel officiel, édition 2025"
        visuel={
          <View style={{ width: 100 }}>
            <Triangle3S />
          </View>
        }
        onPress={() => router.push('/guide')}
      />
      <Rubrique
        titre="Maisons et marques"
        texte="Les grandes sociétés du bar : leur histoire, leurs dates clés et leurs gammes."
        detail={`${SOCIETES.length} sociétés · ${SOCIETES.reduce((n, p) => n + p.marques.length, 0)} marques`}
        visuel={
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            <Bouteille couleur="#3E6B4A" taille={32} />
            <Bouteille couleur="#E9C46A" taille={28} />
            <Verre verre="Coupe" couleur="#E0607E" taille={50} />
          </View>
        }
        onPress={() => router.push('/marques')}
      />
      </Liste>
    </Page>
  );
}

const s = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.lg,
    paddingVertical: S.lg,
  },
  visuel: { width: 96, height: 88, alignItems: 'center', justifyContent: 'center' },
  titre: { color: C.text, fontFamily: F.display, fontSize: 23, lineHeight: 28 },
  texte: { color: C.text, fontSize: 15, lineHeight: 21 },
  detail: { color: C.muted, fontSize: 13, marginTop: 2 },
});
