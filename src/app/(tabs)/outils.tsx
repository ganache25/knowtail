import { useRouter } from 'expo-router';

import { Card, GrandTitre, Ligne, Liste, P, Page } from '../../components/interface/ui';
import { useFiches, useMercuriale } from '../../lib/store';

export default function Outils() {
  const router = useRouter();
  const { mercuriale } = useMercuriale();
  const { fiches } = useFiches();
  const personnalises = Object.keys(mercuriale.surcharges).length + mercuriale.perso.length;

  return (
    <Page onglet>
      <GrandTitre sousTitre="S’entraîner, chiffrer, convertir.">Outils</GrandTitre>

      <Liste>
        <Ligne
          titre="Quiz"
          sousTitre="Cocktails, produits, matériel, histoire, marques : huit thèmes, de 10 à 50 questions"
          onPress={() => router.push('/outils/quiz')}
        />
        <Ligne
          titre="Ma mercuriale"
          sousTitre={
            personnalises
              ? `${personnalises} produit${personnalises > 1 ? 's' : ''} à vos prix`
              : 'Saisissez vos prix d’achat : ils alimentent vos fiches'
          }
          onPress={() => router.push('/outils/mercuriale')}
        />
        <Ligne
          titre="Calculateurs"
          sousTitre="Coût d’une dose, prix de vente, conversions ml · cl · oz"
          onPress={() => router.push('/outils/calculs')}
        />
        <Ligne
          titre="Nouvelle fiche technique"
          sousTitre={fiches.length ? `${fiches.length} fiche${fiches.length > 1 ? 's' : ''} enregistrée${fiches.length > 1 ? 's' : ''}` : 'TAV, coût et prix calculés en direct'}
          onPress={() => router.push('/editeur')}
        />
        <Ligne
          titre="Sources et crédits"
          sousTitre="Documents, sites et photos utilisés par Knowtail"
          onPress={() => router.push('/credits')}
        />
      </Liste>

      <Card>
        <P muted>
          Pour préparer une recette en grande quantité, ouvrez une fiche et choisissez le nombre de verres sous la liste
          des ingrédients.
        </P>
      </Card>
    </Page>
  );
}
