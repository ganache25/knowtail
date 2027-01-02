import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, View } from 'react-native';

import { Bouteille } from '../components/Illustrations';
import { Card, Chips, GrandTitre, Ligne, Liste, P, Page, Recherche, Titre } from '../components/interface/ui';
import { ACIDES } from '../data/produits/acides';
import { ALCOOLS, ARTICLES, FAMILLES_ALCOOLS } from '../data/produits/alcools';
import { PHOTOS } from '../data/produits/photos';
import { NIVEAUX, choisirNiveauDetail, useNiveauDetail, type NiveauDetail } from '../lib/store';
import { normaliser } from '../lib/texte';
import { S } from '../theme';

export default function CultureProduits() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const niveau = useNiveauDetail();
  const n = normaliser(q);

  const alcools = useMemo(
    () =>
      ALCOOLS.filter(
        (a) =>
          !n ||
          normaliser(
            [a.nom, a.accroche, ...a.categories.map((c) => c.titre), ...a.reperes.map((r) => r[1])].join(' '),
          ).includes(n),
      ),
    [n],
  );
  const articles = useMemo(
    () => ARTICLES.filter((a) => a.id !== 'acides' && (!n || normaliser([a.titre, ...a.sections.map((s) => s.titre)].join(' ')).includes(n))),
    [n],
  );
  const acides = useMemo(
    () => ACIDES.filter((a) => !n || normaliser(`acides ${a.nom} ${a.code} ${a.accroche} ${a.sources}`).includes(n)),
    [n],
  );

  return (
    <Page large>
      <GrandTitre sousTitre="Histoire, élaboration, arômes et repères pour chaque famille de produits.">Culture produits</GrandTitre>
      <Card>
        <Titre>Niveau de détail des fiches</Titre>
        <Chips<NiveauDetail> valeur={niveau} onChange={(n) => void choisirNiveauDetail(n)} options={NIVEAUX} />
        <P muted>
          Essentiel : repères, arômes et service. Standard : ajoute dégustation, frise, élaboration, catégories et
          conservation. Complet : ajoute histoire, régions, lecture d’étiquette, idées reçues et autres classiques. Le
          choix est mémorisé.
        </P>
      </Card>
      <Recherche valeur={q} onChange={setQ} placeholder="Gin, bourbon, VSOP, reposado…" />

      {articles.length ? (
        <View style={{ gap: S.md }}>
          <Titre>Les bases</Titre>
          <Liste colonnes>
            {articles.map((a, k) => (
              <Ligne
                key={a.id}
                delai={Math.min(k, 8) * 35}
                titre={a.titre}
                sousTitre={a.accroche}
                onPress={() => router.push(`/article/${a.id}`)}
              />
            ))}
          </Liste>
        </View>
      ) : null}

      {FAMILLES_ALCOOLS.map((fam) => {
        const items = alcools.filter((a) => a.famille === fam);
        if (!items.length) return null;
        return (
          <View key={fam} style={{ gap: S.md }}>
            <Titre>{fam}</Titre>
            <Liste colonnes>
              {items.map((a) => (
                <Ligne
                  key={a.id}
                  visuel={
                    PHOTOS[`p-${a.id}`] ? (
                      <Image source={PHOTOS[`p-${a.id}`].image} style={{ width: 40, height: 48, borderRadius: 2 }} resizeMode="cover" />
                    ) : (
                      <Bouteille couleur={a.couleur} taille={24} />
                    )
                  }
                  titre={a.nom}
                  sousTitre={a.accroche}
                  onPress={() => router.push(`/alcool/${a.id}`)}
                />
              ))}
            </Liste>
          </View>
        );
      })}

      {acides.length ? (
        <View style={{ gap: S.md }}>
          <Titre>Les acides</Titre>
          <Liste colonnes>
            {n ? null : (
              <Ligne
                titre="Comprendre et doser"
                sousTitre="Acidité des jus, solutions à préparer, règles de sécurité"
                onPress={() => router.push('/article/acides')}
              />
            )}
            {acides.map((a) => (
              <Ligne key={a.id} titre={a.nom} sousTitre={a.accroche} onPress={() => router.push(`/article/acides?acide=${a.id}`)} />
            ))}
          </Liste>
        </View>
      ) : null}

      {!alcools.length && !articles.length && !acides.length ? (
        <Card>
          <P>Aucun résultat pour cette recherche.</P>
        </Card>
      ) : null}
    </Page>
  );
}
