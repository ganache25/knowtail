import { useLocalSearchParams } from 'expo-router';
import { SchemaAlambic, SchemaColonne } from '../../components/Illustrations';
import { PageAcides } from '../../components/produit/PageAcides';
import { Card, GrandTitre, P, Page, Rubriques, Titre } from '../../components/interface/ui';
import { Frise } from '../../components/interface/visuels';
import { FRISE_BAR } from '../../data/culture/cultureBar';
import { ARTICLE_PAR_ID } from '../../data/produits/alcools';

export default function ArticleBases() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTICLE_PAR_ID[id];

  if (!a) {
    return (
      <Page>
        <Card>
          <P>Article introuvable.</P>
        </Card>
      </Page>
    );
  }

  if (a.id === 'acides') return <PageAcides />;

  return (
    <Page>
      <GrandTitre sousTitre={a.accroche}>{a.titre}</GrandTitre>
      {a.id === 'fabrication' ? (
        <>
          <Card>
            <Titre>Alambic à repasse</Titre>
            <SchemaAlambic />
            <P muted>Distillation discontinue, en deux chauffes : cognac, single malt, calvados Pays d’Auge.</P>
          </Card>
          <Card>
            <Titre>Alambic à colonne</Titre>
            <SchemaColonne />
            <P muted>Distillation continue sur plateaux : armagnac, rhum agricole, bourbon, alcool neutre.</P>
          </Card>
        </>
      ) : null}
      {a.id === 'histoire' ? (
        <Card>
          <Titre>Frise du bar</Titre>
          <Frise dates={FRISE_BAR} />
        </Card>
      ) : null}
      <Card>
        <Rubriques items={a.sections} />
      </Card>
    </Page>
  );
}
