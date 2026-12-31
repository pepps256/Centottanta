# Prove automatiche

Aprono l'app in un browser vero (Chromium, con Playwright), giocano e controllano che tutto risponda come deve.

    test/run.sh              tutte, quattro alla volta (circa 5 minuti)
    test/run.sh avvio nav    solo alcune

Servono Node, Playwright e Python 3. Registri e immagini finiscono in `test/out/`, che non va nel repository.

Le prove online (`cloud1`, `live3`, `chat3`, `bk`, `rema`, `v144`, `v155`, `v158`, `sfide`) non toccano mai il Firebase vero: usano l'emulatore, da avviare prima in un altro terminale (serve anche Java):

    cd test/fb && npx firebase-tools emulators:start --only auth,firestore --project centottanta-154af

I file `vNNN.js` provano le cose aggiunte in quella versione. `avvio.js` prova l'avvio con poca rete, senza rete e il passaggio a una versione nuova. Tutti i nomi sono inventati.
