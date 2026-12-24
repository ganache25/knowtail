import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { Anneau, Bulles, Confettis, Degrade } from '../../components/fx';
import { Apparition, Bouton, Card, Chips, Hero, Ligne, Liste, P, Page, Tag, Titre, Touche } from '../../components/ui';
import { THEMES, genererQuiz, type Question, type Theme } from '../../lib/quiz';
import { C, DEGRADE_SCENE, F, R, S } from '../../theme';

const NOMBRES = ['10', '20', '30', '50'];

export default function Quiz() {
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>('tout');
  const [nombre, setNombre] = useState('10');
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<(string | null)[]>([]);
  const progression = useRef(new Animated.Value(0)).current;

  const total = questions?.length ?? 1;
  const fini = !!questions && index >= total;
  const q = questions?.[index];
  const choisie = reponses[index] ?? null;

  useEffect(() => {
    Animated.timing(progression, {
      toValue: (index + (choisie ? 1 : 0)) / total,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [index, choisie, total, progression]);

  const lancer = () => {
    setQuestions(genererQuiz(theme, Number(nombre)));
    setIndex(0);
    setReponses([]);
  };

  if (!questions) {
    return (
      <Page key="accueil">
        <Hero
          surtitre="Quiz"
          titre="Testez vos connaissances"
          texte="Cocktails, produits, matériel, histoire, lexique et marques : choisissez un thème ou mélangez tout. Les questions et les réponses proposées changent à chaque partie."
        />
        <Card>
          <Titre>Thème</Titre>
          <Chips<Theme> valeur={theme} onChange={setTheme} options={THEMES} />
          <Titre>Nombre de questions</Titre>
          <Chips<string>
            valeur={nombre}
            onChange={setNombre}
            options={NOMBRES.map((v) => ({ v, l: v }))}
          />
        </Card>
        <Bouton label="Commencer" icone="play" onPress={lancer} />
        <P muted>
          Questions tirées du Socle des cocktails de référence, de l’IBA, des fiches de l’Association des Barmen de France
          et des pages de Knowtail. Le détail est dans « Sources et crédits ».
        </P>
      </Page>
    );
  }

  if (fini) {
    const score = questions.filter((x, k) => reponses[k] === x.bonne).length;
    const ratees = questions.filter((x, k) => reponses[k] !== x.bonne);
    const aRevoir = ratees;
    return (
      <Page key="resultat">
        <View style={s.resultat}>
          <Degrade couleurs={DEGRADE_SCENE} style={StyleSheet.absoluteFill} />
          <Bulles nombre={8} />
          {score >= total * 0.7 ? <Confettis /> : null}
          <Anneau fraction={score / total}>
            <Text style={s.score}>
              {score}
              <Text style={s.scoreSur}> / {total}</Text>
            </Text>
          </Anneau>
          <Text style={s.verdict}>
            {score === total
              ? 'Sans faute : bravo.'
              : score >= total * 0.7
                ? 'Solide. Encore quelques points à revoir.'
                : 'Ça se travaille : reprenez les points ci-dessous.'}
          </Text>
        </View>
        {aRevoir.length ? (
          <>
            <Titre>À revoir</Titre>
            <Liste>
              {aRevoir.map((x) => (
                <Ligne
                  key={x.sujet + x.enonce}
                  icone="refresh"
                  texteEntier
                  titre={x.sujet}
                  sousTitre={x.explication ? `${x.enonce} → ${x.bonne}. ${x.explication}` : `${x.enonce} → ${x.bonne}`}
                  onPress={() => (x.lien ? router.push(x.lien as never) : undefined)}
                />
              ))}
            </Liste>
          </>
        ) : null}
        <Bouton label="Rejouer le même thème" icone="refresh" onPress={lancer} />
        <Bouton label="Changer de thème" icone="options" variante="contour" onPress={() => setQuestions(null)} />
      </Page>
    );
  }

  return (
    // Une page par question : la suivante s'affiche depuis le haut, sans garder le défilement.
    <Page
      key={index}
      footer={
        choisie ? (
          <Bouton
            label={index === total - 1 ? 'Voir le résultat' : 'Question suivante'}
            icone="arrow-forward"
            onPress={() => setIndex((i) => i + 1)}
          />
        ) : undefined
      }>
      <View style={{ gap: S.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={s.compteur}>
            Question {index + 1} sur {total}
          </Text>
          <Tag>{THEMES.find((t) => t.v === q!.theme)?.l}</Tag>
        </View>
        <View style={s.barre}>
          <Animated.View
            style={[
              s.barrePleine,
              { width: progression.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
            ]}
          />
        </View>
      </View>

      <Apparition key={index} style={{ gap: S.lg }}>
        <Card>
          {q!.rubrique ? <Text style={s.rubrique}>{q!.rubrique}</Text> : null}
          <Text style={s.enonce}>{q!.enonce}</Text>
        </Card>

        <View style={{ gap: S.sm + 2 }}>
          {q!.choix.map((c) => {
            const estBonne = c === q!.bonne;
            const estChoisie = c === choisie;
            const etat = !choisie ? 'neutre' : estBonne ? 'bonne' : estChoisie ? 'fausse' : 'attenuee';
            return (
              <Touche
                key={c}
                selected={estChoisie}
                onPress={() => {
                  if (choisie) return;
                  setReponses((r) => {
                    const suivant = [...r];
                    suivant[index] = c;
                    return suivant;
                  });
                }}
                style={[
                  s.choix,
                  etat === 'bonne' && { backgroundColor: C.greenSoft, borderColor: C.green },
                  etat === 'fausse' && { backgroundColor: C.dangerSoft, borderColor: C.danger },
                  etat === 'attenuee' && { opacity: 0.55 },
                ]}>
                <Text style={s.choixTxt}>{c}</Text>
                {etat === 'bonne' ? <Ionicons name="checkmark-circle" size={22} color={C.green} /> : null}
                {etat === 'fausse' ? <Ionicons name="close-circle" size={22} color={C.danger} /> : null}
              </Touche>
            );
          })}
        </View>

        {choisie ? (
          <View style={s.correction}>
            <Text style={s.correctionTitre}>{choisie === q!.bonne ? 'Bonne réponse.' : `La bonne réponse : ${q!.bonne}`}</Text>
            {q!.explication ? <Text style={s.correctionTxt}>{q!.explication}</Text> : null}
            <Text style={s.correctionSource}>{q!.source ? `Source : ${q!.source}` : `À revoir : ${q!.sujet}`}</Text>
          </View>
        ) : null}
      </Apparition>
    </Page>
  );
}

const s = StyleSheet.create({
  correction: { backgroundColor: C.cardAlt, borderRadius: R.md, padding: S.md + 2, gap: 4 },
  correctionTitre: { color: C.text, fontSize: 15, fontWeight: '700' },
  correctionTxt: { color: C.text, fontSize: 14, lineHeight: 20 },
  correctionSource: { color: C.muted, fontSize: 12 },
  resultat: { borderRadius: R.lg + 6, overflow: 'hidden', alignItems: 'center', paddingVertical: S.xl + 6, paddingHorizontal: S.lg, gap: S.md },
  score: { color: '#FFFFFF', fontFamily: F.display, fontSize: 40 },
  scoreSur: { color: '#F3D5DD', fontSize: 18 },
  verdict: { color: '#F6E3E8', fontSize: 15, textAlign: 'center' },
  compteur: { color: C.muted, fontSize: 13, fontWeight: '600' },
  barre: { height: 8, borderRadius: 4, backgroundColor: C.accentDark, overflow: 'hidden' },
  barrePleine: { height: 8, borderRadius: 4, backgroundColor: C.accent },
  rubrique: { color: C.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  enonce: { color: C.text, fontSize: 20, lineHeight: 28, fontWeight: '700' },
  choix: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: S.md,
    backgroundColor: C.card,
    borderRadius: R.md,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingVertical: 15,
    paddingHorizontal: S.lg,
  },
  choixTxt: { color: C.text, fontSize: 16, fontWeight: '500', flex: 1 },
});
