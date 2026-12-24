import { Stack, useRouter } from 'expo-router';

import { Bouton, Card, GrandTitre, P, Page } from '../components/ui';

export default function Introuvable() {
  const router = useRouter();
  return (
    <Page>
      <Stack.Screen options={{ title: '' }} />
      <GrandTitre>Page introuvable</GrandTitre>
      <Card>
        <P>Cette adresse ne correspond à aucune page de Knowtail.</P>
      </Card>
      <Bouton label="Revenir à l’accueil" icone="home" onPress={() => router.replace('/')} />
    </Page>
  );
}
