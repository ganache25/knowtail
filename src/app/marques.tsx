import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';

import { Bouteille } from '../components/Illustrations';
import { Apparition, Card, Chips, GrandTitre, P, Page, Tag, Titre } from '../components/ui';
import { SOCIETES, type Societe } from '../data/societes';
import { C, F, S } from '../theme';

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

const initiales = (nom: string) =>
  nom
    .replace(/[^A-Za-zÀ-ÿ ]/g, ' ')
    .split(' ')
    .filter((m) => m.length > 2 && !['les', 'des', 'Les'].includes(m))
    .map((m) => m[0].toUpperCase())
    .slice(0, 2)
    .join('');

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
          <View style={s.medaillon}>
            <Text style={s.initiales}>{initiales(p.nom)}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.nom}>{p.nom}</Text>
            <Text style={s.lieu}>{p.lieu}</Text>
          </View>
          <Ionicons name={ouvert ? 'chevron-up' : 'chevron-down'} size={18} color={C.accent} />
        </View>
        <View style={s.ligne}>
          <Text style={s.role}>{p.activite}</Text>
          {p.fondation ? <Tag>{p.fondation}</Tag> : null}
        </View>
        {p.groupe ? <Text style={s.lieu}>Groupe : {p.groupe}</Text> : null}
        <View style={s.marques}>
          {p.marques.map((m) => (
            <Tag key={m.nom} ton="neutre">
              {m.nom}
            </Tag>
          ))}
        </View>
      </Pressable>
      {ouvert ? (
        <Apparition style={{ gap: S.md }}>
          {p.histoire.map((t) => (
            <P key={t.slice(0, 30)}>{t}</P>
          ))}
          {p.dates.length ? (
            <View style={{ gap: S.sm }}>
              <Text style={s.sous}>Dates clés</Text>
              {p.dates.map(([a, t]) => (
                <View key={a + t} style={s.date}>
                  <Text style={s.annee}>{a}</Text>
                  <Text style={s.dateTxt}>{t}</Text>
                </View>
              ))}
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
            <View style={s.auBar}>
              <Ionicons name="wine" size={16} color={C.accent} />
              <Text style={s.auBarTxt}>{p.auBar}</Text>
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
  medaillon: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  initiales: { color: C.onAccent, fontFamily: F.display, fontSize: 18 },
  nom: { color: C.text, fontFamily: F.display, fontSize: 20 },
  lieu: { color: C.muted, fontSize: 13, lineHeight: 18 },
  role: { color: C.accent, fontSize: 15, fontWeight: '700', lineHeight: 21, flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  ligne: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: S.sm },
  marques: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sous: { color: C.text, fontSize: 16, fontWeight: '700' },
  marque: { color: C.text, fontSize: 15, fontWeight: '600' },
  date: { flexDirection: 'row', gap: S.md, alignItems: 'flex-start' },
  annee: { color: C.accent, fontFamily: F.display, fontSize: 16, width: 48 },
  dateTxt: { color: C.text, fontSize: 14, lineHeight: 20, flex: 1 },
  auBar: { flexDirection: 'row', gap: S.sm, alignItems: 'flex-start', backgroundColor: C.cardAlt, padding: S.md, borderRadius: 12 },
  auBarTxt: { color: C.text, fontSize: 14, lineHeight: 20, flex: 1 },
});
