import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';

import { Bouteille } from '../components/Illustrations';
import { Apparition, Card, Chips, GrandTitre, P, Page, Tag } from '../components/interface/ui';
import { Frise } from '../components/interface/visuels';
import { SOCIETES, type Societe } from '../data/marques/societes';
import { C, F, S } from '../theme';
import { Text } from '../components/interface/Texte';

type Famille = 'tous' | 'spiritueux' | 'liqueurs' | 'softs' | 'equipement';

const FAMILLES: { v: Famille; l: string }[] = [
  { v: 'tous', l: 'Tous' },
  { v: 'spiritueux', l: 'Groupes et spiritueux' },
  { v: 'liqueurs', l: 'Liqueurs et sirops' },
  { v: 'softs', l: 'Softs et sans alcool' },
  { v: 'equipement', l: 'Équipement' },
];

const FAMILLE: Record<string, Famille> = {
  'bacardi-martini': 'spiritueux',
  'bardinet-martiniquaise': 'spiritueux',
  'louis-dupont': 'spiritueux',
  campari: 'spiritueux',
  'pernod-ricard': 'spiritueux',
  'remy-cointreau': 'spiritueux',
  spiribam: 'spiritueux',
  peureux: 'spiritueux',
  chartreuse: 'liqueurs',
  giffard: 'liqueurs',
  'marie-brizard': 'liqueurs',
  monin: 'liqueurs',
  'pages-vedrenne': 'liqueurs',
  caraibos: 'softs',
  ponthier: 'softs',
  schweppes: 'softs',
  teisseire: 'softs',
  'verjus-siorac': 'softs',
  'sober-spirits': 'softs',
  'ecce-gusto': 'equipement',
  eurolam: 'equipement',
  'nouvelles-pailles': 'equipement',
};

function FicheSociete({ p }: { p: Societe }) {
  const [ouvert, setOuvert] = useState(false);
  const basculer = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOuvert((o) => !o);
  };
  return (
    <Card>
      <Pressable onPress={basculer} accessibilityRole="button" accessibilityState={{ expanded: ouvert }} style={{ gap: S.sm }}>
        <View style={s.tete}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.nom} nomPropre>{p.nom}</Text>
            <Text style={s.lieu}>{p.lieu}</Text>
          </View>
          <Ionicons name={ouvert ? 'chevron-up' : 'chevron-down'} size={18} color={C.accent} />
        </View>
        <View style={s.ligne}>
          <Text style={s.role}>{p.activite}</Text>
          {p.fondation ? <Tag>{p.fondation}</Tag> : null}
        </View>
        {p.groupe ? <Text style={s.lieu}>Groupe : {p.groupe}</Text> : null}
        <Text style={s.lieu}>{p.marques.map((m) => m.nom).join(', ')}</Text>
      </Pressable>
      {ouvert ? (
        <Apparition style={{ gap: S.md }}>
          {p.histoire.map((t) => (
            <P key={t.slice(0, 30)}>{t}</P>
          ))}
          {p.dates.length ? (
            <View style={{ gap: S.sm }}>
              <Text style={s.sous}>Dates clés</Text>
              <Frise dates={p.dates} />
            </View>
          ) : null}
          <View style={{ gap: S.sm }}>
            <Text style={s.sous}>Marques et produits</Text>
            {p.marques.map((m) => (
              <View key={m.nom} style={{ gap: 1 }}>
                <Text style={s.marque}>{m.nom}</Text>
                <Text style={s.lieu}>{m.texte}</Text>
              </View>
            ))}
          </View>
          {p.auBar ? (
            <View style={{ gap: 2 }}>
              <Text style={s.sous}>Au bar</Text>
              <P>{p.auBar}</P>
            </View>
          ) : null}
        </Apparition>
      ) : null}
    </Card>
  );
}

export default function Marques() {
  const [famille, setFamille] = useState<Famille>('tous');
  const liste = SOCIETES.filter((p) => famille === 'tous' || FAMILLE[p.id] === famille);
  const nbMarques = SOCIETES.reduce((n, p) => n + p.marques.length, 0);
  return (
    <Page>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
        <View style={{ flex: 1 }}>
          <GrandTitre sousTitre={`${SOCIETES.length} sociétés · ${nbMarques} marques et gammes`}>Maisons et marques</GrandTitre>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
          <Bouteille couleur="#8E2F2A" taille={30} />
          <Bouteille couleur="#3E6B4A" taille={36} />
        </View>
      </View>

      <P muted>
        Les maisons que l’on croise derrière un bar : histoire, dates clés et gammes. Informations relevées en décembre 2026
        sur les sites des entreprises, Wikipédia et dans la presse professionnelle.
      </P>

      <Chips options={FAMILLES} valeur={famille} onChange={setFamille} defilant />

      <View style={{ gap: S.md }}>
        {liste.map((p) => (
          <FicheSociete key={p.id} p={p} />
        ))}
      </View>
    </Page>
  );
}

const s = StyleSheet.create({
  tete: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  nom: { color: C.text, fontFamily: F.display, fontSize: 20 },
  lieu: { color: C.muted, fontSize: 13, lineHeight: 18 },
  role: { color: C.accent, fontSize: 15, fontWeight: '700', lineHeight: 21, flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  ligne: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: S.sm },
  sous: { color: C.text, fontSize: 16, fontWeight: '700' },
  marque: { color: C.text, fontSize: 15, fontWeight: '600' },
});
