import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';

import { CreditPhoto } from '../../components/cocktail/FicheView';
import { AbfView } from '../../components/produit/AbfView';
import { CarteMaisons } from '../../components/produit/CarteMaisons';
import { Bouteille } from '../../components/Illustrations';
import { Frise } from '../../components/interface/visuels';
import { Card, Chip, Chips, Colonnes, Etapes, GrandTitre, P, Page, Paires, Rubriques, Tag, Titre, fr, useGrandEcran } from '../../components/interface/ui';
import { ALCOOL_PAR_ID } from '../../data/produits/alcools';
import { COCKTAIL_PAR_ID } from '../../data/cocktails/cocktails';
import { TOUS_COCKTAILS } from '../../data/cocktails/tousCocktails';
import { MAISONS_CARTE } from '../../data/marques/maisonsPlus';
import { PHOTOS } from '../../data/produits/photos';
import { NIVEAUX, choisirNiveauDetail, useNiveauDetail, type NiveauDetail } from '../../lib/store';
import { C, R, S } from '../../theme';
import { Text } from '../../components/interface/Texte';

export default function FicheAlcool() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const a = ALCOOL_PAR_ID[id];
  const niveau = useNiveauDetail();
  const grand = useGrandEcran();
  const standard = niveau !== 'essentiel';
  const complet = niveau === 'complet';

  if (!a) {
    return (
      <Page>
        <Card>
          <P>Fiche introuvable.</P>
        </Card>
      </Page>
    );
  }

  const photo = PHOTOS[`p-${a.id}`];

  return (
    <Page large>
      <View style={[s.tete, grand && s.teteGrand]}>
        <View style={{ flex: grand ? 1 : undefined, gap: S.md }}>
          <Text style={s.famille}>{a.famille}</Text>
          <GrandTitre sousTitre={a.accroche}>{a.nom}</GrandTitre>
          <View style={{ gap: S.sm, marginTop: S.sm }}>
            <Chips<NiveauDetail> valeur={niveau} onChange={(n) => void choisirNiveauDetail(n)} options={NIVEAUX} />
            <Text style={s.label}>
              {niveau === 'essentiel'
                ? 'L’essentiel pour le service : repères, arômes, à savoir.'
                : niveau === 'standard'
                  ? 'Avec la dégustation, la frise, l’élaboration, les catégories et la conservation.'
                  : 'Tout : histoire, régions, étiquette, idées reçues, autres classiques et fiche ABF.'}
            </Text>
          </View>
        </View>
        {photo ? (
          <View style={{ flex: grand ? 1 : undefined, gap: S.md }}>
            <Image source={photo.image} style={s.photo} resizeMode="cover" accessibilityLabel={`Photo : ${a.nom}`} />
            <CreditPhoto cle={`p-${a.id}`} />
          </View>
        ) : (
          <View style={s.dessin}>
            <Bouteille couleur={a.couleur} taille={grand ? 110 : 72} />
          </View>
        )}
      </View>

      <Colonnes
        gauche={
          <>
      {a.aromes?.length ? (
        <Card>
          <Titre>Arômes typiques</Titre>
          <P>{a.aromes.map((x, k) => (k ? x.toLowerCase() : x)).join(', ')}</P>
        </Card>
      ) : null}

      <Card>
        <Titre>Repères</Titre>
        <Paires items={a.reperes} />
      </Card>

      {a.service ? (
        <Card>
          <Titre>Service et usage au bar</Titre>
          <P>{a.service}</P>
        </Card>
      ) : null}

      <Card>
        <Titre>À savoir</Titre>
        {a.aSavoir.map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: S.sm }}>
            <Text style={{ color: C.accent, fontSize: 15, lineHeight: 22 }}>–</Text>
            <Text style={s.puce}>{fr(p)}</Text>
          </View>
        ))}
      </Card>

      {standard && a.conservation ? (
        <Card>
          <Titre>Conservation</Titre>
          <P>{a.conservation}</P>
        </Card>
      ) : null}

      {a.cocktails.length ? (
        <Card>
          <Titre>Dans le socle</Titre>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
            {a.cocktails.map((cid) => (
              <Chip key={cid} nomPropre label={COCKTAIL_PAR_ID[cid].nom} onPress={() => router.push(`/cocktail/${cid}`)} />
            ))}
          </View>
        </Card>
      ) : null}
          </>
        }
        droite={
          <>
      {MAISONS_CARTE[a.id] ? (
        <Card>
          <Titre droite={<Tag>{MAISONS_CARTE[a.id].length} maisons</Tag>}>Carte des maisons</Titre>
          <CarteMaisons maisons={MAISONS_CARTE[a.id]} />
          <P muted>
            Touchez un repère ou un nom pour lire la fiche de la maison. Sélection non exhaustive ; emplacements approximatifs (distillerie, siège ou lieu d’origine).
          </P>
        </Card>
      ) : null}

      {standard && a.degustation ? (
        <Card>
          <Titre>Dégustation</Titre>
          <Rubriques
            items={[
              { titre: 'L’œil', texte: a.degustation.oeil },
              { titre: 'Le nez', texte: a.degustation.nez },
              { titre: 'La bouche', texte: a.degustation.bouche },
            ]}
          />
        </Card>
      ) : null}

      {complet ? (
        <Card>
          <Titre>Histoire</Titre>
          {a.histoire.map((p) => (
            <P key={p}>{p}</P>
          ))}
        </Card>
      ) : null}

      {standard && a.dates?.length ? (
        <Card>
          <Titre>Frise</Titre>
          <Frise dates={a.dates} />
        </Card>
      ) : null}

      {standard ? (
        <Card>
          <Titre>Élaboration</Titre>
          {a.etapes?.length ? <Etapes items={a.etapes} /> : null}
          {(complet ? a.elaboration : a.elaboration.slice(0, 1)).map((p) => (
            <P key={p}>{p}</P>
          ))}
        </Card>
      ) : null}

      {standard ? (
        <Card>
          <Titre>Catégories et mentions</Titre>
          <Rubriques items={a.categories} />
        </Card>
      ) : null}

      {complet && a.regions?.length ? (
        <Card>
          <Titre>Régions et terroirs</Titre>
          <Rubriques items={a.regions} />
        </Card>
      ) : null}

      {complet && a.etiquette?.length ? (
        <Card>
          <Titre>Lire l’étiquette</Titre>
          <Rubriques items={a.etiquette} />
        </Card>
      ) : null}

      {complet && a.ideesRecues?.length ? (
        <Card>
          <Titre>Idées reçues</Titre>
          <Rubriques items={a.ideesRecues} />
        </Card>
      ) : null}

      {complet && a.classiques?.length ? (
        <Card>
          <Titre>Autres classiques à connaître</Titre>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
            {a.classiques.map((x) => {
              const fiche = TOUS_COCKTAILS.find((c) => c.nom.toLowerCase() === x.toLowerCase());
              return fiche ? (
                <Chip key={x} nomPropre label={x} onPress={() => router.push(`/cocktail/${fiche.id}`)} />
              ) : (
                <Text key={x} style={s.cite}>
                  {x}
                </Text>
              );
            })}
          </View>
          <P muted>Touchez un cocktail encadré pour ouvrir sa fiche ; les autres sont cités pour la culture, sans recette sur Knowtail.</P>
        </Card>
      ) : null}
          </>
        }
      />

      {complet ? <AbfView id={a.id} /> : null}

      <P muted>L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</P>
    </Page>
  );
}

const s = StyleSheet.create({
  tete: { gap: S.lg },
  teteGrand: { flexDirection: 'row', gap: 56, alignItems: 'flex-start' },
  famille: { color: C.accent, fontSize: 14, fontWeight: '600' },
  photo: { width: '100%', height: 260, borderRadius: R.sm },
  dessin: { alignItems: 'center', paddingVertical: S.sm },
  label: { color: C.muted, fontSize: 13, lineHeight: 18 },
  cite: { color: C.muted, fontSize: 14, paddingVertical: 9 },
  puce: { color: C.text, fontSize: 15, lineHeight: 22, flex: 1 },
});
