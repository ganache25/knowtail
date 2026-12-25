import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Animated, View } from 'react-native';

import { BoutonPdf } from '../../components/BoutonPdf';
import { EnteteScene } from '../../components/EnteteScene';
import { FicheView } from '../../components/FicheView';
import { Bouton, Card, P, Page, confirmer } from '../../components/ui';
import { FICHE_PAR_ID } from '../../data/tousCocktails';
import { exporterFiche } from '../../lib/pdf';
import { supprimerPhoto } from '../../lib/photos';
import { supprimerFiche, useFiches } from '../../lib/store';
import { S } from '../../theme';

export default function MaFiche() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { fiches, charge } = useFiches();
  const fiche = fiches.find((f) => f.id === id);
  const scrollY = useRef(new Animated.Value(0)).current;

  if (!fiche) {
    return (
      <Page>
        {charge ? (
          <Card>
            <P>Cette fiche n’existe pas dans ce navigateur.</P>
          </Card>
        ) : null}
      </Page>
    );
  }

  const base = fiche.baseId ? FICHE_PAR_ID[fiche.baseId] : undefined;

  return (
    <Page
      scrollY={scrollY}
      footer={
        <View style={{ flexDirection: 'row', gap: S.sm }}>
          <Bouton
            label="Modifier"
            icone="create"
            style={{ flex: 1 }}
            onPress={() => router.push(`/editeur?id=${fiche.id}`)}
          />
          <BoutonPdf label="PDF" exporter={() => exporterFiche(fiche)} />
        </View>
      }>
      <EnteteScene />
      <FicheView fiche={fiche} scrollY={scrollY} />
      {base ? <P muted>Revisite du {base.source === 'socle' ? 'cocktail de référence' : 'classique IBA'} {base.nom}.</P> : null}
      <View style={{ flexDirection: 'row', gap: S.sm }}>
        <Bouton
          label="Dupliquer"
          icone="copy-outline"
          variante="contour"
          style={{ flex: 1 }}
          onPress={() => router.push(`/editeur?copie=${fiche.id}`)}
        />
        <Bouton
          label="Supprimer"
          icone="trash-outline"
          variante="danger"
          style={{ flex: 1 }}
          onPress={() =>
            confirmer('Supprimer cette fiche ?', `« ${fiche.nom} » sera définitivement supprimée.`, () => {
              void supprimerPhoto(fiche.id);
              void supprimerFiche(fiche.id);
              router.dismissTo('/fiches');
            })
          }
        />
      </View>
    </Page>
  );
}
