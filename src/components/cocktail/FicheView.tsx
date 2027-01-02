import { useState } from 'react';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { LIB_CATEGORIE, LIB_GLACE, LIB_METHODE, LIB_TYPE, type Fiche, type Ingredient } from '../../data/types';
import { allergenes } from '../../lib/allergenes';
import { calculer, categorieDe, euro, libelleQuantite, nombre } from '../../lib/calc';
import { PHOTOS } from '../../data/produits/photos';
import { choisirPhoto, photoDe, supprimerPhoto, usePhoto } from '../../lib/photos';
import { C, F, GRAND_ECRAN, R, S } from '../../theme';
import { MethodeAnimee } from './MethodeAnimee';
import { Verre } from '../Illustrations';
import { Card, ChampNombre, Chip, P, Titre } from '../interface/ui';
import { Proportions } from '../interface/visuels';
import { Text } from '../interface/Texte';

/** Quantité multipliée pour une préparation en nombre : passe en litres au-delà de 1 000 ml. */
function quantiteBatch(i: Ingredient, n: number): string {
  if (i.qte == null) return '';
  const total = i.qte * n;
  if (i.unite === 'ml' && total >= 1000) return `${nombre(total / 1000, 2)} L`;
  return libelleQuantite({ ...i, qte: total });
}

/** Crédit obligatoire d'une photo sous licence libre. */
export function CreditPhoto({ cle, mention }: { cle: string; mention?: string }) {
  const ph = PHOTOS[cle];
  if (!ph) return null;
  return (
    <Text style={s.credit}>
      Photo d’illustration : {ph.auteur}, {ph.licence}, via Wikimedia Commons.{mention ? ` ${mention}` : ''}
    </Text>
  );
}

const PETILLANT = /champagne|prosecco|effervescent|gazeuse|ginger|soda|tonic|bière|cidre/i;

/** Le verre dessiné, ou la photo de la personne, avec les actions en dessous. */
function Visuel({ fiche, grand }: { fiche: Fiche; grand: boolean }) {
  const photo = usePhoto(fiche.id);
  const [dessin, setDessin] = useState(false);
  const [erreur, setErreur] = useState('');
  const cote = grand ? 220 : 128;
  const petillant = fiche.ingredients.some((i) => PETILLANT.test(i.nom));
  return (
    <View style={{ width: cote, alignItems: 'center', gap: S.sm }}>
      {photo && !dessin ? (
        <Image source={{ uri: photo }} style={{ width: cote, height: cote * 1.2, borderRadius: R.sm }} resizeMode="cover" accessibilityLabel={`Photo du cocktail ${fiche.nom}`} />
      ) : (
        <Verre verre={fiche.verre} couleur={fiche.couleur} taille={cote} riche bulles={petillant} garniture={fiche.garniture} decor={fiche.decor} />
      )}
      <Action
        label={photo ? 'Changer la photo' : 'Ajouter ma photo'}
        onPress={async () => {
          const avant = photoDe(fiche.id);
          setErreur((await choisirPhoto(fiche.id)) ?? '');
          // Une photo vient d'être choisie : on la montre, même si le verre dessiné était affiché.
          if (photoDe(fiche.id) !== avant) setDessin(false);
        }}
      />
      {photo ? <Action label={dessin ? 'Voir la photo' : 'Voir le dessin'} onPress={() => setDessin((d) => !d)} /> : null}
      {photo ? <Action label="Retirer la photo" onPress={() => void supprimerPhoto(fiche.id)} /> : null}
      {erreur ? <Text style={s.erreur}>{erreur}</Text> : null}
    </View>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={6}>
      <Text style={s.action}>{label}</Text>
    </Pressable>
  );
}

/** Lignes « intitulé, valeur » séparées par des filets, comme sur une fiche technique papier. */
function Lignes({ lignes }: { lignes: [string, string][] }) {
  return (
    <View>
      {lignes.map(([a, b], k) => (
        <View key={a} style={[s.ligne, k === lignes.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={s.ligneLabel}>{a}</Text>
          <Text style={s.ligneValeur}>{b}</Text>
        </View>
      ))}
    </View>
  );
}

export function FicheView({ fiche }: { fiche: Fiche }) {
  const { width } = useWindowDimensions();
  const grand = width >= GRAND_ECRAN;
  const [verres, setVerres] = useState(1);
  const c = calculer(fiche.ingredients, fiche.ratio);
  const tav = fiche.tavOfficiel ?? Math.round(c.tav);
  const all = allergenes(fiche);
  const n = Math.max(1, verres);
  const origine = fiche.source === 'socle' ? 'Cocktail du socle' : fiche.source === 'iba' && fiche.categorieIBA ? `IBA, ${fiche.categorieIBA}` : null;

  const recette = (
    <>
      <Card>
        <Titre droite={n > 1 ? <Text style={s.pour}>pour {n} verres</Text> : undefined}>Ingrédients</Titre>
        <View>
          {fiche.ingredients.map((i, k) => (
            <View key={k} style={[s.ligne, k === fiche.ingredients.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={s.ingQte}>{quantiteBatch(i, n)}</Text>
              <Text style={s.ingNom}>{i.nom}</Text>
            </View>
          ))}
        </View>
        <Proportions ingredients={fiche.ingredients} />
        <View style={s.batch}>
          <Text style={s.batchLabel}>Nombre de verres à préparer</Text>
          <View style={s.batchChips}>
            {[1, 4, 10, 20].map((v) => (
              <Chip key={v} label={String(v)} actif={n === v} onPress={() => setVerres(v)} />
            ))}
            <ChampNombre
              label="Nombre de verres"
              valeur={verres}
              onChange={(v) => setVerres(Math.max(1, Math.min(500, Math.round(v ?? 1))))}
              style={{ width: 60, paddingVertical: 7, fontSize: 14 }}
            />
          </View>
        </View>
        {n > 1 ? (
          <P muted>
            Total : {c.volume * n >= 1000 ? `${nombre((c.volume * n) / 1000, 2)} L` : `${nombre(c.volume * n)} ml`} avant
            dilution · coût matière {euro(c.coutMatiere * n)} HT. Pour un pré-batch, garder à part les jus frais, les
            produits effervescents et les émulsifiants.
          </P>
        ) : null}
      </Card>

      <Card>
        <Titre>Service</Titre>
        <Lignes
          lignes={[
            ['Méthode', LIB_METHODE[fiche.methode]],
            ['Verre', fiche.verre],
            ['Glace', LIB_GLACE[fiche.glace]],
            ['Garniture', fiche.garniture || '/'],
          ]}
        />
      </Card>
    </>
  );

  const technique = (
    <Card>
      <Titre>Technique</Titre>
      <View style={{ gap: S.sm + 2 }}>
        {fiche.technique.map((t, k) => (
          <View key={k} style={s.etape}>
            <Text style={s.etapeNum}>{k + 1}</Text>
            <Text style={s.etapeTxt}>{t}</Text>
          </View>
        ))}
      </View>
      <MethodeAnimee fiche={fiche} />
    </Card>
  );

  const savoir = (
    <>
      {fiche.variantes.length ? (
        <Card>
          <Titre>Variantes</Titre>
          {fiche.variantes.map((v) => (
            <View key={v.nom} style={{ gap: 2 }}>
              <Text style={s.varNom} nomPropre>{v.nom}</Text>
              <P>{v.texte}</P>
            </View>
          ))}
        </Card>
      ) : null}

      {fiche.nb.length ? (
        <Card>
          <Titre>N.B.</Titre>
          {fiche.nb.map((x) => (
            <P key={x}>{x}</P>
          ))}
        </Card>
      ) : null}

      {fiche.historique ? (
        <Card>
          <Titre>Histoire</Titre>
          <P>{fiche.historique}</P>
        </Card>
      ) : null}

      {fiche.notes ? (
        <Card>
          <Titre>Notes</Titre>
          <P>{fiche.notes}</P>
        </Card>
      ) : null}
    </>
  );

  const chiffres = (
    <>
      <Card>
        <Titre>Coût et alcool</Titre>
        <Lignes
          lignes={[
            ...(fiche.tavOfficiel != null ? [['TAV publié (socle)', `${fiche.tavOfficiel} %`] as [string, string]] : []),
            ['TAV calculé', `${nombre(c.tav, 1)} %`],
            ['Alcool pur', `${nombre(c.alcoolPur, 1)} g`],
            ['Verres standard', nombre(c.verresStandard, 1)],
            ['Coût matière HT', euro(c.coutMatiere)],
            [`Prix TTC (ratio ${nombre(fiche.ratio)} %)`, euro(c.prixTTC)],
          ]}
        />
        <P muted>
          {fiche.source === 'iba'
            ? 'TAV et coûts calculés avec la mercuriale indicative de Knowtail (décoration comptée à 10 % du coût matière).'
            : fiche.source === 'socle'
            ? 'TAV calculé et coûts indicatifs établis avec la mercuriale du socle (décoration comptée à 10 % du coût matière) ; le TAV publié peut s’en écarter selon les produits retenus.'
            : `Décoration comptée à 10 % du coût matière. Prix de vente HT ${euro(c.prixHT)}, TVA ${c.tva} %.`}
        </P>
      </Card>

      <Card>
        <Titre>Allergènes à signaler</Titre>
        <P>{all.length ? all.join(', ') : 'Aucun allergène repéré dans la liste des ingrédients.'}</P>
        <P muted>Repérage indicatif d’après le nom des ingrédients : vérifiez toujours l’étiquette des produits utilisés.</P>
      </Card>
    </>
  );

  // Sur téléphone, un nom long prend toute la largeur : à côté du dessin, il serait coupé en plein mot.
  const nomSeul = !grand && fiche.nom.length > 9;
  const titre = (
    <View style={{ gap: S.xs }}>
      {origine ? <Text style={s.origine}>{origine}</Text> : null}
      <Text style={[s.nom, grand && { fontSize: 64, lineHeight: 70 }, nomSeul && fiche.nom.length > 16 && { fontSize: 34, lineHeight: 39 }]} nomPropre>{fiche.nom}</Text>
    </View>
  );

  return (
    <>
      {nomSeul ? titre : null}
      <View style={s.tete}>
        <View style={s.teteTexte}>
          {nomSeul ? null : titre}
          {fiche.descripteurs ? <Text style={s.desc}>{fiche.descripteurs}</Text> : null}
          <Text style={s.infos}>
            {LIB_CATEGORIE[categorieDe(fiche)]}, {LIB_TYPE[fiche.type].toLowerCase()}
          </Text>
          <Text style={s.infos}>
            {tav} % vol. · {nombre(c.volume)} ml · {euro(c.coutMatiere)} HT
          </Text>
        </View>
        <Visuel fiche={fiche} grand={grand} />
      </View>
      {grand ? (
        <View style={s.colonnes}>
          <View style={s.colonne}>
            {recette}
            {chiffres}
          </View>
          <View style={s.colonne}>
            {technique}
            {savoir}
          </View>
        </View>
      ) : (
        <>
          {recette}
          {technique}
          {savoir}
          {chiffres}
        </>
      )}
    </>
  );
}

const s = StyleSheet.create({
  credit: { color: C.muted, fontSize: 12, lineHeight: 16, marginTop: -S.sm },
  tete: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: S.md },
  teteTexte: { flex: 1, minWidth: 0, gap: S.xs },
  origine: { color: C.accent, fontSize: 14, fontWeight: '600' },
  nom: { color: C.text, fontFamily: F.display, fontSize: 40, lineHeight: 44 },
  desc: { color: C.text, fontSize: 17, lineHeight: 24, marginBottom: S.sm },
  infos: { color: C.muted, fontSize: 14, lineHeight: 20 },
  action: { color: C.accent, fontSize: 13, textDecorationLine: 'underline', textAlign: 'center' },
  erreur: { color: C.danger, fontSize: 13, textAlign: 'center' },
  colonnes: { flexDirection: 'row', gap: 56, alignItems: 'flex-start' },
  colonne: { flex: 1, minWidth: 0, gap: S.lg + 2 },
  ligne: { flexDirection: 'row', alignItems: 'baseline', gap: S.md, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  ligneLabel: { color: C.muted, fontSize: 15, flex: 1 },
  ligneValeur: { color: C.text, fontSize: 16, flex: 1.2, fontVariant: ['tabular-nums'] },
  pour: { color: C.accent, fontSize: 14, fontWeight: '600' },
  ingQte: { color: C.accent, fontSize: 17, fontWeight: '700', width: 92, fontVariant: ['tabular-nums'] },
  ingNom: { color: C.text, fontSize: 17, flex: 1 },
  batch: { gap: S.sm, marginTop: S.xs },
  batchLabel: { color: C.muted, fontSize: 14 },
  batchChips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: S.sm },
  etape: { flexDirection: 'row', gap: S.md, alignItems: 'baseline' },
  etapeNum: { color: C.accent, fontFamily: F.display, fontSize: 20, width: 24 },
  etapeTxt: { color: C.text, fontSize: 16, lineHeight: 23, flex: 1 },
  varNom: { color: C.accent, fontSize: 15, fontWeight: '700' },
});
