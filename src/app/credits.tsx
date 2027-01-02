import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Bouton, Card, Depliant, GrandTitre, P, Page, Titre, Touche } from '../components/interface/ui';
import { ALCOOL_PAR_ID } from '../data/produits/alcools';
import { COCKTAIL_PAR_ID } from '../data/cocktails/cocktails';
import { PHOTOS } from '../data/produits/photos';
import { mesureRefusee, refuserMesure } from '../lib/mesure';
import { C, S } from '../theme';
import { Text } from '../components/interface/Texte';

const sujet = (cle: string) => (cle.startsWith('p-') ? ALCOOL_PAR_ID[cle.slice(2)]?.nom : COCKTAIL_PAR_ID[cle]?.nom) ?? cle;

const SOURCES: { nom: string; usage: string; url?: string }[] = [
  {
    nom: 'Socle des cocktails de référence',
    usage: 'Référentiel officiel des cocktails classiques, version finale 12-2024, édition 2025. Recettes et historiques des 36 cocktails du socle, guide, lexique, règles de calcul, TAV et prix indicatifs.',
  },
  {
    nom: 'International Bartenders Association (IBA)',
    usage: 'Recettes des 68 classiques hors socle, traduites en français. Historiques rédigés pour Knowtail.',
    url: 'https://iba-world.com',
  },
  {
    nom: 'Association des Barmen de France (ABF)',
    usage: 'Classeur « Liste des produits » (2020) : fiches ABF des pages produits, au niveau Complet, et questions du quiz.',
  },
  {
    nom: 'Sites des entreprises, Wikipédia et presse professionnelle',
    usage: 'Page « Maisons et marques » et questions du quiz, informations relevées en décembre 2026.',
  },
  {
    nom: 'Punch, The Spirits Business, Diageo Bar Academy et « Liquid Intelligence » (Dave Arnold, 2014)',
    usage: 'Repères de dosage de la page « Les acides ». Recettes à goûter et à ajuster selon les produits.',
  },
  {
    nom: 'Natural Earth',
    usage: 'Contours des cartes, domaine public.',
    url: 'https://www.naturalearthdata.com',
  },
];

function Mesure() {
  const [refus, setRefus] = useState(mesureRefusee);
  return (
    <Card>
      <Titre>Mesure d’audience</Titre>
      <P>
        Knowtail compte les pages vues avec GoatCounter, pour savoir ce qui est utile. Sans cookie ni publicité : le service
        reçoit la page consultée, le site de provenance, le type de navigateur, la taille d’écran et le pays, déduit de
        l’adresse IP. Le contenu de vos fiches n’est jamais transmis.
      </P>
      <Bouton
        label={refus ? 'Compter à nouveau mes visites' : 'Ne pas compter mes visites'}
        variante="contour"
        onPress={() => {
          refuserMesure(!refus);
          setRefus(!refus);
        }}
      />
      {refus ? <P muted>Vos visites ne sont plus comptées sur ce navigateur.</P> : null}
    </Card>
  );
}

export default function Credits() {
  return (
    <Page>
      <GrandTitre sousTitre="Les documents, sites et photos utilisés par Knowtail.">Sources et crédits</GrandTitre>

      <Card>
        <Titre>Sources</Titre>
        {SOURCES.map((x) => {
          const contenu = (
            <>
              <Text style={s.nom}>{x.nom}</Text>
              <Text style={s.detail}>{x.usage}</Text>
              {x.url ? <Text style={s.lien}>{x.url.replace(/^https:\/\/(www\.)?/, '')}</Text> : null}
            </>
          );
          return x.url ? (
            <Touche key={x.nom} onPress={() => void Linking.openURL(x.url!)} style={s.ligne}>
              {contenu}
            </Touche>
          ) : (
            <View key={x.nom} style={s.ligne}>
              {contenu}
            </View>
          );
        })}
        <P muted>
          Les autres textes (culture produits, culture bar, matériel, cartes des maisons) ont été rédigés pour Knowtail.
          Les questions d’histoire s’appuient sur une synthèse documentaire. Ces contenus peuvent contenir des erreurs : pour un examen ou un concours, les documents officiels font foi.
        </P>
      </Card>

      <Depliant titre="Photos">
        <P muted>
          Photos de Wikimedia Commons, sous licences libres, réduites pour le site. Celles sous licence « partage dans
          les mêmes conditions » restent diffusées sous leur licence d’origine. Touchez une ligne pour ouvrir la page
          d’origine.
        </P>
        {Object.entries(PHOTOS).map(([cle, ph]) => (
          <Touche key={cle} onPress={() => void Linking.openURL(ph.source)} style={s.ligne}>
            <Text style={s.nom}>{sujet(cle)}</Text>
            <Text style={s.detail}>
              {ph.auteur} · {ph.licence}
            </Text>
          </Touche>
        ))}
      </Depliant>

      <Mesure />

      <Card>
        <Titre>À propos</Titre>
        <P>
          Knowtail est un site gratuit et indépendant, sans publicité. Il n’est affilié ni aux organismes ni aux marques
          cités, qui restent la propriété de leurs titulaires.
        </P>
        <P>
          Vos fiches, photos, favoris et prix restent dans votre navigateur : Knowtail ne les reçoit pas et ne demande pas
          de compte.
        </P>
        <P>Hébergement : GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis).</P>
        <P muted>L’abus d’alcool est dangereux pour la santé, à consommer avec modération.</P>
      </Card>
    </Page>
  );
}

const s = StyleSheet.create({
  ligne: { paddingVertical: S.sm + 2, borderBottomWidth: 1, borderBottomColor: C.border, gap: 2 },
  nom: { color: C.text, fontSize: 15, fontWeight: '700' },
  detail: { color: C.muted, fontSize: 13, lineHeight: 18 },
  lien: { color: C.accent, fontSize: 13, fontWeight: '600' },
});
