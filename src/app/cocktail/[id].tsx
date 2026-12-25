import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Animated, View } from 'react-native';

import { BoutonPdf } from '../../components/BoutonPdf';
import { EnteteScene } from '../../components/EnteteScene';
import { FicheView } from '../../components/FicheView';
import { Bouton, Card, P, Page } from '../../components/ui';
import { FICHE_PAR_ID } from '../../data/tousCocktails';
import { exporterFiche } from '../../lib/pdf';
import { basculerFavori, useFavoris } from '../../lib/store';
import { S } from '../../theme';

export default function CocktailSocle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const favoris = useFavoris();
  const scrollY = useRef(new Animated.Value(0)).current;
  const fiche = FICHE_PAR_ID[id];

  if (!fiche) {
    return (
      <Page>
        <Card>
          <P>Ce cocktail est introuvable.</P>
        </Card>
      </Page>
    );
  }

  const favori = favoris.includes(fiche.id);

  return (
    <Page
      scrollY={scrollY}
      footer={
        <View style={{ flexDirection: 'row', gap: S.sm }}>
          <Bouton
            label="Créer une revisite"
            icone="create"
            style={{ flex: 1 }}
            onPress={() => router.push(`/editeur?base=${fiche.id}`)}
          />
          <BoutonPdf label="PDF" exporter={() => exporterFiche(fiche)} />
        </View>
      }>
      <EnteteScene
        action={{
          icone: favori ? 'heart' : 'heart-outline',
          label: favori ? 'Retirer des favoris' : 'Ajouter aux favoris',
          onPress: () => void basculerFavori(fiche.id),
        }}
      />
      <FicheView fiche={fiche} scrollY={scrollY} />
    </Page>
  );
}
