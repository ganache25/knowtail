import { useState } from 'react';

import { Bouton } from '../interface/ui';

/** Bouton d'export : indique que le PDF se prépare et ignore les touches répétées. */
export function BoutonPdf({ label, exporter }: { label: string; exporter: () => Promise<void> }) {
  const [occupe, setOccupe] = useState(false);
  return (
    <Bouton
      label={occupe ? 'Préparation…' : label}
      icone="download-outline"
      variante="contour"
      onPress={() => {
        if (occupe) return;
        setOccupe(true);
        void exporter().finally(() => setOccupe(false));
      }}
    />
  );
}
