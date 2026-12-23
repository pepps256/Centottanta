# Centottanta

Gioco di freccette per il telefono: tieni premuto per mirare, scorri verso l'alto per tirare.
501 e 301, CPU, tornei, allenamenti e sfida del giorno.

**Gioca:** https://pepps256.github.io/Centottanta/

Su iPhone aprilo con Safari e tocca **Condividi → Aggiungi alla schermata Home** per averlo come app a schermo intero, anche offline.
Profilo e statistiche restano salvati sul telefono.

È un sito statico (HTML, CSS e JavaScript, senza build): basta servire la cartella.
Le icone si rigenerano con `node tools/board-logo.js` (serve Playwright).

Le prove automatiche stanno in `test/`: `test/run.sh` le lancia tutte (vedi `test/README.md`). L'immagine di anteprima del link si rigenera con `node tools/preview.js`.
