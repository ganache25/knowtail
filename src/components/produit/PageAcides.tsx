// Page « Les acides » : une fiche par acide, acidité des jus, préparations dosées et règles de sécurité.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ACIDES, ACIDE_PAR_ID, ACIDITE_JUS, NOTIONS_ACIDES, PREPARATIONS, REGLES_ACIDES } from '../../data/produits/acides';
import { C, F, S } from '../../theme';
import { Card, Chips, Colonnes, GrandTitre, P, Page, Paires, Rubriques, Titre, fr } from '../interface/ui';
import { Text } from '../interface/Texte';

export function PageAcides() {
  const router = useRouter();
  const { acide } = useLocalSearchParams<{ acide?: string }>();
  const a = ACIDE_PAR_ID[acide ?? ''] ?? ACIDES[0];

  return (
    <Page large>
      <GrandTitre sousTitre="Leur goût, leur rôle au bar et leur dosage.">Les acides</GrandTitre>

      <Chips<string>
        valeur={a.id}
        onChange={(v) => router.setParams({ acide: v })}
        options={ACIDES.map((x) => ({ v: x.id, l: x.nom.replace('Acide ', '').replace(/^./, (l) => l.toUpperCase()) }))}
      />

      <Card>
        <View style={{ gap: 2 }}>
          <Titre droite={<Text style={s.code}>{a.code}</Text>}>{a.nom}</Titre>
          <P>{a.accroche}</P>
        </View>
        {a.prudence ? (
          <Text style={s.prudence}>
            <Text style={{ fontWeight: '700' }}>Prudence : </Text>
            {a.prudence}
          </Text>
        ) : null}
        <Paires
          items={[
            ['En bouche', a.gout],
            ['Où le trouver', a.sources],
            ['Au bar', a.auBar],
            ['Dosage', a.dosage],
            ['À savoir', a.aSavoir],
          ]}
        />
      </Card>

      <Colonnes
        gauche={
          <>
            <Card>
              <Titre>Comprendre l’acidité</Titre>
              <Rubriques items={NOTIONS_ACIDES} />
            </Card>
            <Card>
              <Titre>L’acidité des jus frais</Titre>
              <Paires items={ACIDITE_JUS.map(([jus, taux, detail]) => [jus, `${taux} · ${detail}`] as const)} />
              <P muted>Valeurs approximatives, en poids. Elles changent avec la variété, la saison et la maturité : goûtez toujours.</P>
            </Card>
            <Card>
              <Titre>Les règles à respecter</Titre>
              {REGLES_ACIDES.map((r) => (
                <View key={r} style={{ flexDirection: 'row', gap: S.sm }}>
                  <Text style={s.tiret}>–</Text>
                  <Text style={s.regle}>{fr(r)}</Text>
                </View>
              ))}
            </Card>
          </>
        }
        droite={
          <Card>
            <Titre>Préparations de base</Titre>
            <P muted>Une concentration se compte en poids : 10 % = 10 g d’acide pour 90 g d’eau.</P>
            {PREPARATIONS.map((p, k) => (
              <View key={p.nom} style={[s.preparation, k === PREPARATIONS.length - 1 && { borderBottomWidth: 0 }]}>
                <Text style={s.nom}>{p.nom}</Text>
                <P muted>{p.usage}</P>
                {p.pesee.map(([q, i]) => (
                  <View key={i} style={s.pesee}>
                    <Text style={s.qte}>{q}</Text>
                    <Text style={s.ing}>{i}</Text>
                  </View>
                ))}
                <P>{p.methode}</P>
              </View>
            ))}
            <P muted>Point de départ à goûter et à ajuster. Sources détaillées dans « Sources et crédits ».</P>
          </Card>
        }
      />
    </Page>
  );
}

const s = StyleSheet.create({
  code: { color: C.muted, fontSize: 14 },
  prudence: { color: C.danger, fontSize: 15, lineHeight: 22 },
  tiret: { color: C.accent, fontSize: 15, lineHeight: 22 },
  regle: { color: C.text, fontSize: 15, lineHeight: 22, flex: 1 },
  preparation: { gap: S.xs + 2, paddingBottom: S.md, borderBottomWidth: 1, borderBottomColor: C.border },
  nom: { color: C.text, fontFamily: F.display, fontSize: 19, lineHeight: 24 },
  pesee: { flexDirection: 'row', gap: S.md, alignItems: 'baseline' },
  qte: { color: C.accent, fontSize: 16, fontWeight: '700', width: 64, fontVariant: ['tabular-nums'] },
  ing: { color: C.text, fontSize: 16, flex: 1 },
});
