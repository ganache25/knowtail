import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useWindowDimensions, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, GRAND_ECRAN } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icone =
  (nom: IconName) =>
  ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <Ionicons name={focused ? nom : (`${nom}-outline` as IconName)} size={23} color={typeof color === 'string' ? color : C.muted} />
  );

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        sceneStyle: { backgroundColor: C.bg },
        // Sur ordinateur, le menu est en haut de page (MenuHaut).
        tabBarStyle: width >= GRAND_ECRAN ? { display: 'none' } : { height: 62 + bottom, paddingTop: 5, paddingBottom: 6 + bottom, backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Cocktails', tabBarIcon: icone('wine') }} />
      <Tabs.Screen name="fiches" options={{ title: 'Mes fiches', tabBarIcon: icone('document-text') }} />
      <Tabs.Screen name="culture" options={{ title: 'Culture', tabBarIcon: icone('library') }} />
      <Tabs.Screen name="outils" options={{ title: 'Outils', tabBarIcon: icone('calculator') }} />
    </Tabs>
  );
}
