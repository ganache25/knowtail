import { Ionicons } from '@expo/vector-icons';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F, GRAND_ECRAN, LARGEUR, R, S } from '../../theme';
import { vibrer } from '../../lib/vibrer';
import { Text } from './Texte';

/** Espaces insécables du français : « : ; ! ? » » % € » ne passent jamais seuls à la ligne. */
export const fr = <T,>(x: T): T | string =>
  typeof x === 'string' ? x.replace(/ ([:;!?»%€])/g, '\u00A0$1').replace(/« /g, '«\u00A0') : x;
const frTout = (x: ReactNode) => (Array.isArray(x) ? Children.map(x, fr) : fr(x));

export type IconName = keyof typeof Ionicons.glyphMap;

const NATIF = Platform.OS !== 'web';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

/** Apparition douce : fondu et léger glissement vers le haut, décalable pour un effet de cascade. */
export function Apparition({
  children,
  delai = 0,
  style,
}: {
  children: ReactNode;
  delai?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {
      toValue: 1,
      duration: 380,
      delay: delai,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIF,
    }).start();
  }, [v, delai]);
  return (
    <Animated.View
      style={[
        style,
        { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] },
      ]}>
      {children}
    </Animated.View>
  );
}

/** Zone pressable qui se contracte légèrement sous le doigt. */
export function Touche({
  children,
  onPress,
  style,
  label,
  selected,
  expanded,
  hitSlop,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  label?: string;
  selected?: boolean;
  expanded?: boolean;
  hitSlop?: number;
}) {
  const echelle = useRef(new Animated.Value(1)).current;
  const vers = (toValue: number) =>
    Animated.spring(echelle, { toValue, useNativeDriver: NATIF, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      onPress={
        onPress
          ? () => {
              vibrer();
              onPress();
            }
          : undefined
      }
      onPressIn={() => vers(0.985)}
      onPressOut={() => vers(1)}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, expanded }}>
      <Animated.View style={[style, { transform: [{ scale: echelle }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Page({
  children,
  footer,
  onglet,
  large,
  scrollY,
}: {
  children: ReactNode;
  footer?: ReactNode;
  /** Reçoit la position de défilement, pour les effets de parallaxe. */
  scrollY?: Animated.Value;
  /** Écran d'onglet : pas d'en-tête au-dessus, la page gère sa marge haute. */
  onglet?: boolean;
  /** Colonne élargie, pour les mises en page à deux colonnes. */
  large?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={st.page}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={
          scrollY
            ? Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: NATIF })
            : undefined
        }
        contentContainerStyle={[
          st.pageContent,
          onglet && { paddingTop: insets.top + S.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}>
        <View style={st.colonne}>
          <View style={[st.contenu, large && { maxWidth: LARGEUR }]}>{children}</View>
        </View>
      </Animated.ScrollView>
      {footer ? (
        <View style={[st.footer, { paddingBottom: S.md + insets.bottom }]}>
          <View style={st.colonne}>
            <View style={[st.contenu, large && { maxWidth: LARGEUR }]}>{footer}</View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[st.card, style]}>{children}</View>;
}

export function Titre({ children, droite }: { children: ReactNode; droite?: ReactNode }) {
  return (
    <View style={st.titreLigne}>
      <Text style={st.titre}>{children}</Text>
      {droite}
    </View>
  );
}

/** Grand titre d'écran en serif d'affichage. */
export function GrandTitre({ children, sousTitre }: { children: ReactNode; sousTitre?: string }) {
  return (
    <View style={{ gap: S.xs }}>
      <Text style={st.grandTitre}>{children}</Text>
      {sousTitre ? <Text style={st.sousTitre}>{fr(sousTitre)}</Text> : null}
    </View>
  );
}

export function P({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[st.p, muted && st.pMuted]}>{frTout(children)}</Text>;
}

export function Chip({
  label,
  actif,
  onPress,
  icone,
  nomPropre,
}: {
  label: string;
  nomPropre?: boolean;
  actif?: boolean;
  onPress?: () => void;
  icone?: IconName;
}) {
  return (
    <Touche onPress={onPress} selected={!!actif} style={[st.chip, actif && st.chipActif]}>
      {icone ? <Ionicons name={icone} size={14} color={actif ? C.onAccent : C.accent} /> : null}
      <Text style={[st.chipTxt, actif && st.chipTxtActif]} nomPropre={nomPropre}>{label}</Text>
    </Touche>
  );
}

export function Chips<T extends string>({
  options,
  valeur,
  onChange,
  defilant,
}: {
  options: { v: T; l: string; icone?: IconName }[];
  valeur: T;
  onChange: (v: T) => void;
  defilant?: boolean;
}) {
  const items = options.map((o) => (
    <Chip key={o.v} label={o.l} icone={o.icone} actif={o.v === valeur} onPress={() => onChange(o.v)} />
  ));
  if (defilant) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={st.chipsDefilant}
        contentContainerStyle={st.chipsLigne}>
        {items}
      </ScrollView>
    );
  }
  return <View style={st.chipsWrap}>{items}</View>;
}

/** Précision courte en texte simple : date, lieu, contenance. */
export function Tag({ children }: { children: ReactNode }) {
  return <Text style={st.tag}>{children}</Text>;
}

export function Bouton({
  label,
  icone,
  onPress,
  variante = 'plein',
  style,
}: {
  label: string;
  icone?: IconName;
  onPress: () => void;
  variante?: 'plein' | 'contour' | 'danger';
  style?: StyleProp<ViewStyle>;
}) {
  const plein = variante === 'plein';
  const couleur = plein ? C.onAccent : variante === 'danger' ? C.danger : C.accent;
  return (
    <View style={style}>
      <Touche
        onPress={onPress}
        style={[
          st.bouton,
          plein ? st.boutonPlein : st.boutonContour,
          variante === 'danger' && { borderColor: C.danger },
        ]}>
        {icone ? <Ionicons name={icone} size={18} color={couleur} /> : null}
        <Text style={[st.boutonTxt, { color: couleur }]}>{label}</Text>
      </Touche>
    </View>
  );
}

export function Champ(props: TextInputProps & { label?: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={st.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={C.muted}
        {...rest}
        style={[st.input, rest.multiline && { minHeight: 96, textAlignVertical: 'top' }, style]}
      />
    </View>
  );
}

/** Champ numérique tolérant la virgule française. */
export function ChampNombre({
  valeur,
  onChange,
  style,
  label,
}: {
  valeur: number | null;
  onChange: (n: number | null) => void;
  style?: TextInputProps['style'];
  label?: string;
}) {
  const formate = (n: number | null) => (n == null ? '' : String(n).replace('.', ','));
  const [txt, setTxt] = useState(formate(valeur));
  const saisie = useRef(false);
  useEffect(() => {
    // Pendant la frappe on garde le texte tel quel (champ vidé, « 0, »…) ; il est remis en forme en quittant le champ.
    if (saisie.current) {
      saisie.current = false;
      return;
    }
    // La valeur a changé de l'extérieur (boutons +/−, raccourcis).
    const courant = txt.trim() === '' ? null : Number(txt.replace(',', '.'));
    if (courant !== valeur) setTxt(formate(valeur));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valeur]);
  // Frappe qui ne change pas la valeur (plafond atteint) : le repère ne doit pas masquer un changement ultérieur.
  useEffect(() => {
    saisie.current = false;
  }, [txt]);
  return (
    <TextInput
      accessibilityLabel={label}
      value={txt}
      keyboardType="decimal-pad"
      selectTextOnFocus
      placeholderTextColor={C.muted}
      onChangeText={(t) => {
        const propre = t.replace(/[^0-9.,]/g, '');
        if (propre === txt) return;
        saisie.current = true;
        setTxt(propre);
        if (propre.trim() === '') return onChange(null);
        const n = Number(propre.replace(',', '.'));
        if (Number.isFinite(n)) onChange(n);
      }}
      onBlur={() => setTxt(formate(valeur))}
      style={[st.input, st.inputNombre, style]}
    />
  );
}

export function Recherche({
  valeur,
  onChange,
  placeholder,
}: {
  valeur: string;
  onChange: (t: string) => void;
  placeholder: string;
}) {
  const [actif, setActif] = useState(false);
  return (
    <View style={[st.recherche, actif && { borderColor: C.accent }]}>
      <Ionicons name="search" size={18} color={C.accent} />
      <TextInput
        value={valeur}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        style={st.rechercheInput}
        accessibilityLabel={placeholder}
        onFocus={() => setActif(true)}
        onBlur={() => setActif(false)}
        autoCorrect={false}
      />
      {valeur ? (
        <Pressable onPress={() => onChange('')} accessibilityLabel="Effacer la recherche" hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={C.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Ligne de liste entre deux filets : dessin éventuel, titre, sous-titre, complément à droite. */
export function Ligne({
  titre,
  sousTitre,
  droite,
  monogramme,
  visuel,
  onPress,
  delai,
  texteEntier,
  nomPropre,
}: {
  titre: string;
  /** Titre laissé tel quel par la traduction du navigateur. */
  nomPropre?: boolean;
  sousTitre?: string;
  droite?: ReactNode;
  /** Sans effet : les lignes n'affichent plus d'icône générique. */
  icone?: IconName;
  monogramme?: string;
  /** Dessin du produit. */
  visuel?: ReactNode;
  onPress: () => void;
  delai?: number;
  /** Affiche tout le sous-titre au lieu de le couper à deux lignes. */
  texteEntier?: boolean;
}) {
  return (
    <Apparition delai={delai}>
      <Touche onPress={onPress} style={st.ligne}>
        {visuel ? <View style={st.visuel}>{visuel}</View> : null}
        {!visuel && monogramme ? <Text style={[st.visuel, st.monogramme]}>{monogramme}</Text> : null}
        <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
          <Text style={st.ligneTitre} numberOfLines={2} nomPropre={nomPropre}>
            {titre}
          </Text>
          {sousTitre ? (
            <Text style={st.ligneSous} numberOfLines={texteEntier ? undefined : 2}>
              {fr(sousTitre)}
            </Text>
          ) : null}
        </View>
        {droite ?? <Ionicons name="chevron-forward" size={16} color={C.muted} />}
      </Touche>
    </Apparition>
  );
}

/** Liste entre filets ; « colonnes » la répartit sur deux colonnes sur grand écran. */
export function Liste({ children, colonnes }: { children: ReactNode; colonnes?: boolean }) {
  const deux = useGrandEcran() && colonnes;
  return (
    <View style={[st.liste, deux && st.listeDeux]}>
      {Children.map(children, (c) => (c ? <View style={[st.rang, deux && { width: '47.4%' }]}>{c}</View> : null))}
    </View>
  );
}

export const useGrandEcran = () => useWindowDimensions().width >= GRAND_ECRAN;

/** Deux colonnes sur grand écran, l'une sous l'autre sur téléphone. */
export function Colonnes({ gauche, droite }: { gauche: ReactNode; droite: ReactNode }) {
  const grand = useGrandEcran();
  if (!grand)
    return (
      <>
        {gauche}
        {droite}
      </>
    );
  return (
    <View style={{ flexDirection: 'row', gap: 56, alignItems: 'flex-start' }}>
      <View style={st.moitie}>{gauche}</View>
      <View style={st.moitie}>{droite}</View>
    </View>
  );
}

/** Étapes numérotées, chiffres en serif. */
export function Etapes({ items }: { items: string[] }) {
  return (
    <View style={{ gap: S.sm + 2 }}>
      {items.map((e, k) => (
        <View key={k} style={{ flexDirection: 'row', gap: S.md, alignItems: 'baseline' }}>
          <Text style={st.etapeNum}>{k + 1}</Text>
          <Text style={[st.p, { flex: 1 }]}>{fr(e)}</Text>
        </View>
      ))}
    </View>
  );
}

/** Tableau à deux colonnes : libellé, valeur. */
export function Paires({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <View>
      {items.map(([l, v], k) => (
        <View key={l} style={[st.paire, k === items.length - 1 && { borderBottomWidth: 0 }]}>
          <Text style={st.paireLabel}>{l}</Text>
          <Text style={st.paireValeur}>{fr(v)}</Text>
        </View>
      ))}
    </View>
  );
}

export function Depliant({
  titre,
  children,
  ouvertParDefaut,
  icone,
}: {
  titre: string;
  children: ReactNode;
  ouvertParDefaut?: boolean;
  icone?: IconName;
}) {
  const [ouvert, setOuvert] = useState(!!ouvertParDefaut);
  const rotation = useRef(new Animated.Value(ouvertParDefaut ? 1 : 0)).current;
  const basculer = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.timing(rotation, { toValue: ouvert ? 0 : 1, duration: 220, useNativeDriver: NATIF }).start();
    setOuvert((o) => !o);
  };
  return (
    <Card style={{ padding: 0, gap: 0 }}>
      <Pressable
        onPress={basculer}
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert }}
        style={st.depliantTete}>
        <Text style={st.depliantTitre}>{titre}</Text>
        <Animated.View
          style={{
            transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }],
          }}>
          <Ionicons name="chevron-down" size={18} color={C.accent} />
        </Animated.View>
      </Pressable>
      {ouvert ? <Apparition style={st.depliantCorps}>{children}</Apparition> : null}
    </Card>
  );
}

export function Rubriques({ items }: { items: { titre: string; texte: string }[] }) {
  return (
    <View style={{ gap: S.lg }}>
      {items.map((r) => (
        <View key={r.titre} style={{ gap: 3 }}>
          <Text style={st.rubriqueTitre}>{r.titre}</Text>
          <Text style={st.p}>{fr(r.texte)}</Text>
        </View>
      ))}
    </View>
  );
}

/** Confirmation compatible web (Alert.alert n'y affiche pas de boutons). */
export function confirmer(titre: string, message: string, action: () => void, libelle = 'Supprimer') {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titre}\n\n${message}`)) action();
    return;
  }
  Alert.alert(titre, message, [
    { text: 'Annuler', style: 'cancel' },
    { text: libelle, style: 'destructive', onPress: action },
  ]);
}

export const st = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  pageContent: { padding: S.lg + 2, paddingBottom: S.xl * 2, alignItems: 'center' },
  colonne: { width: '100%', maxWidth: LARGEUR },
  // Texte suivi : largeur de lecture, aligné à gauche sous le logo.
  contenu: { width: '100%', maxWidth: 720, gap: S.lg + 2 },
  moitie: { flex: 1, minWidth: 0, gap: S.lg + 2 },
  listeDeux: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  etapeNum: { color: C.accent, fontFamily: F.display, fontSize: 19, width: 24 },
  paire: { flexDirection: 'row', alignItems: 'baseline', gap: S.md, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  paireLabel: { color: C.muted, fontSize: 14, lineHeight: 20, flex: 1 },
  paireValeur: { color: C.text, fontSize: 15, lineHeight: 21, flex: 1.7 },
  footer: {
    backgroundColor: C.card,
    paddingHorizontal: S.lg,
    paddingVertical: S.md,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  card: { borderTopWidth: 1, borderTopColor: C.border, paddingTop: S.lg, paddingBottom: S.sm, gap: S.md },
  titreLigne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.md },
  titre: { color: C.text, fontFamily: F.display, fontSize: 22, lineHeight: 28 },
  grandTitre: { color: C.text, fontFamily: F.display, fontSize: 34, lineHeight: 40 },
  sousTitre: { color: C.muted, fontSize: 16, lineHeight: 23 },
  p: { color: C.text, fontSize: 15, lineHeight: 23 },
  pMuted: { color: C.muted, fontSize: 13, lineHeight: 19 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: R.sm,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: C.border,
  },
  chipActif: { backgroundColor: C.accent, borderColor: C.accent },
  chipTxt: { color: C.text, fontSize: 14, fontWeight: '500' },
  chipTxtActif: { color: C.onAccent, fontWeight: '700' },
  chipsDefilant: { marginHorizontal: -(S.lg + 2), flexGrow: 0 },
  chipsLigne: { gap: S.sm, paddingHorizontal: S.lg + 2 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  tag: { color: C.accent, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
  bouton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
    paddingVertical: 14,
    paddingHorizontal: S.lg + 2,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.accent,
  },
  boutonPlein: { backgroundColor: C.accent },
  boutonContour: { backgroundColor: 'transparent' },
  boutonTxt: { fontSize: 15, fontWeight: '700' },
  label: { color: C.muted, fontSize: 13, fontWeight: '500' },
  input: {
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: R.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: C.text,
    fontSize: 16,
  },
  inputNombre: { textAlign: 'center', paddingHorizontal: 4, minWidth: 56 },
  recherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    backgroundColor: C.card,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 14,
  },
  // Le cadre entier se colore à la saisie : pas de second contour autour du texte.
  rechercheInput: { outlineStyle: 'none' as 'solid', flex: 1, color: C.text, fontSize: 16, paddingVertical: 13 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.md + 2,
  },
  rang: { borderBottomWidth: 1, borderBottomColor: C.border },
  liste: { borderTopWidth: 1, borderTopColor: C.border },
  visuel: { width: 40, alignItems: 'center', justifyContent: 'center', textAlign: 'center' },
  monogramme: { color: C.accent, fontFamily: F.display, fontSize: 20 },
  ligneTitre: { color: C.text, fontFamily: F.display, fontSize: 20, lineHeight: 25 },
  ligneSous: { color: C.muted, fontSize: 14, lineHeight: 20 },
  depliantTete: { flexDirection: 'row', alignItems: 'center', paddingVertical: S.lg, gap: S.md },
  depliantTitre: { color: C.text, fontSize: 16, fontWeight: '700', flex: 1 },
  depliantCorps: { paddingBottom: S.lg + 2, gap: S.md },
  rubriqueTitre: { color: C.accent, fontSize: 15, fontWeight: '700' },
});
