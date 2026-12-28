import { useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { vibrer } from '../../components/fx';
import { Verre } from '../../components/Illustrations';
import { Chips, GrandTitre, Ligne, P, Page, Recherche } from '../../components/ui';
import { COCKTAILS } from '../../data/cocktails';
import { CATEGORIES_IBA, COCKTAILS_HS, type CategorieIBA } from '../../data/cocktailsHorsSocle';
import type { Methode } from '../../data/types';
import { BASES, basesDe, type Base } from '../../lib/bases';
import { calculer, categorieDe } from '../../lib/calc';
import { useFavoris } from '../../lib/store';
import { normaliser } from '../../lib/texte';
import { C, GRAND_ECRAN, S } from '../../theme';


type Partie = 'socle' | 'hors';
type FiltreCat = 'tous' | 'short' | 'long' | 'favoris';
type FiltreIBA = 'toutes' | CategorieIBA;
type FiltreMeth = 'toutes' | Methode;
type FiltreBase = 'toutes' | Base;

export default function Socle() {
  const router = useRouter();
  const favoris = useFavoris();
  const [partie, setPartie] = useState<Partie>('socle');
  const [iba, setIba] = useState<FiltreIBA>('toutes');
  const [filtres, setFiltres] = useState(false);
  const grand = useWindowDimensions().width >= GRAND_ECRAN;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<FiltreCat>('tous');
  const [meth, setMeth] = useState<FiltreMeth>('toutes');
  const [base, setBase] = useState<FiltreBase>('toutes');

  const liste = useMemo(() => {
    const n = normaliser(q);
    const source = partie === 'socle' ? COCKTAILS : COCKTAILS_HS;
    return source.filter((c) => {
      if (cat === 'favoris' ? !favoris.includes(c.id) : cat !== 'tous' && categorieDe(c) !== cat) return false;
      if (partie === 'hors' && iba !== 'toutes' && c.categorieIBA !== iba) return false;
      if (meth !== 'toutes' && c.methode !== meth) return false;
      if (base !== 'toutes' && !basesDe(c).includes(base)) return false;
      if (!n) return true;
      const foin = normaliser(
        [c.nom, c.descripteurs, ...c.ingredients.map((i) => i.nom), ...c.variantes.map((v) => v.nom)].join(' '),
      );
      return foin.includes(n);
    });
  }, [q, cat, meth, base, favoris, partie, iba]);

  const favorisIci = (partie === 'socle' ? COCKTAILS : COCKTAILS_HS).filter((c) => favoris.includes(c.id)).length;

  const total = partie === 'socle' ? COCKTAILS.length : COCKTAILS_HS.length;
  const actifs = [partie === 'hors' && iba !== 'toutes', base !== 'toutes', meth !== 'toutes'].filter(Boolean).length;
  const effacer = () => {
    setIba('toutes');
    setBase('toutes');
    setMeth('toutes');
  };

  return (
    <Page onglet large>
      <GrandTitre
        sousTitre={
          partie === 'socle'
            ? 'Les 36 cocktails du Socle de référence, édition 2025.'
            : `Les ${total} cocktails officiels de l’IBA qui ne sont pas dans le socle.`
        }>
        Cocktails
      </GrandTitre>

      <View style={s.segment} role="tablist">
        {(
          [
            ['socle', 'Socle'],
            ['hors', 'Hors socle'],
          ] as const
        ).map(([v, l]) => (
          <Pressable
            key={v}
            onPress={() => {
              vibrer();
              setPartie(v);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: partie === v }}
            style={[s.segmentBouton, partie === v && s.segmentActif]}>
            <Text style={[s.segmentTxt, partie === v && s.segmentTxtActif]}>{l}</Text>
          </Pressable>
        ))}
      </View>

      <Recherche valeur={q} onChange={setQ} placeholder="Cocktail, ingrédient, variante…" />

      <View style={{ gap: S.md }}>
        <Chips<FiltreCat>
          valeur={cat}
          onChange={setCat}
          options={[
            { v: 'tous', l: 'Tous' },
            { v: 'short', l: 'Short' },
            { v: 'long', l: 'Long' },
            { v: 'favoris', l: 'Favoris' },
          ]}
        />
        <View style={s.outils}>
          <Text style={s.compte}>{liste.length === total ? `${total} cocktails` : `${liste.length} sur ${total}`}</Text>
          <Pressable onPress={() => setFiltres((f) => !f)} accessibilityRole="button" accessibilityState={{ expanded: filtres }} hitSlop={8}>
            <Text style={s.lien}>
              {filtres ? 'Masquer les filtres' : 'Base et méthode'}
              {actifs ? ` (${actifs})` : ''}
            </Text>
          </Pressable>
        </View>
        {filtres ? (
          <View style={s.filtres}>
            {partie === 'hors' ? (
              <Filtre titre="Catégorie IBA">
                <Chips<FiltreIBA> valeur={iba} onChange={setIba} options={[{ v: 'toutes', l: 'Toutes' }, ...CATEGORIES_IBA.map((c) => ({ v: c, l: c }))]} />
              </Filtre>
            ) : null}
            <Filtre titre="Base">
              <Chips<FiltreBase> valeur={base} onChange={setBase} options={[{ v: 'toutes', l: 'Toutes' }, ...BASES]} />
            </Filtre>
            <Filtre titre="Méthode">
              <Chips<FiltreMeth>
                valeur={meth}
                onChange={setMeth}
                options={[
                  { v: 'toutes', l: 'Toutes' },
                  { v: 'shaker', l: 'Shaker' },
                  { v: 'verre-melange', l: 'Verre à mélange' },
                  { v: 'direct', l: 'Direct au verre' },
                ]}
              />
            </Filtre>
            {actifs ? (
              <Pressable onPress={effacer} accessibilityRole="button" hitSlop={8}>
                <Text style={s.lien}>Effacer ces filtres</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      {liste.length ? (
        <View style={[s.liste, grand && s.listeGrande]}>
          {liste.map((c) => (
            <View key={c.id} style={grand ? s.demi : undefined}>
              <Ligne
                visuel={<Verre verre={c.verre} couleur={c.couleur} decor={c.decor} taille={42} />}
                titre={c.nom}
                sousTitre={c.descripteurs}
                droite={<Text style={s.tav}>{c.tavOfficiel ?? Math.round(calculer(c.ingredients, c.ratio).tav)} %</Text>}
                onPress={() => router.push(`/cocktail/${c.id}`)}
              />
            </View>
          ))}
        </View>
      ) : (
        <P>
          {cat === 'favoris' && !favorisIci
            ? 'Aucun favori dans cette liste : touchez le cœur en haut d’une fiche pour la retrouver ici.'
            : 'Aucun cocktail ne correspond à ces critères.'}
        </P>
      )}

      <P muted>
        {partie === 'socle'
          ? 'Source : Socle des cocktails de référence, référentiel officiel des cocktails classiques (version finale 12-2024, édition 2025), qui remplace le carnet de cocktails contemporains de l’APEB.'
          : 'Source : liste officielle des cocktails de l’IBA (International Bartenders Association, iba-world.com), traduite en français. Les historiques sont rédigés pour Knowtail ; TAV et coûts calculés avec une mercuriale indicative.'}
      </P>
      <Ligne titre="Sources et crédits" sousTitre="Documents, sites et photos utilisés" onPress={() => router.push('/credits')} />
    </Page>
  );
}

function Filtre({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={{ gap: S.sm }}>
      <Text style={s.compte}>{titre}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  segment: { flexDirection: 'row', gap: S.xl, borderBottomWidth: 1, borderBottomColor: C.border },
  segmentBouton: { paddingVertical: 10, marginBottom: -1, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  segmentActif: { borderBottomColor: C.accent },
  segmentTxt: { color: C.muted, fontSize: 16, fontWeight: '500' },
  segmentTxtActif: { color: C.accent, fontWeight: '700' },
  outils: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: S.md },
  compte: { color: C.muted, fontSize: 14 },
  lien: { color: C.accent, fontSize: 14, fontWeight: '600', textDecorationLine: 'underline' },
  filtres: { gap: S.lg, paddingBottom: S.sm },
  liste: { borderTopWidth: 1, borderTopColor: C.border },
  listeGrande: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  demi: { width: '47.4%' },
  tav: { color: C.accent, fontSize: 16, fontVariant: ['tabular-nums'] },
});
