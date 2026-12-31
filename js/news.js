/* Novità: a ogni nuova versione, al primo avvio compare un avviso con le modifiche in breve */
const News=(()=>{
  /* versione → cosa cambia (le più recenti in alto) */
  const LOG={
    158:['Partite online: si comincia con il tiro al centro, chi va più vicino al Bull inizia. Serve che abbiate tutti e due questa versione','Partite online: i tiri dell\'amico arrivano prima sul tuo schermo'],
    157:['Bull lampo: conta quante freccette centri su 12, 25 o Bull che siano','Quattro chiusure: alla fine vedi quali hai chiuso','Partita veloce: con più set si gioca a 3 o 4 leg, come nei tornei'],
    156:['Sfida del giorno «Tripli»: conta quanti tripli centri su 12, non più i punti'],
    155:['Amici e online: niente più sezione colorata e poi vuota. Se un amico ti ha invitato e l\'invito è scaduto, ora lo vedi per un giorno e puoi invitarlo tu'],
    154:['Sfida del giorno «Chiusure»: conta quante ne chiudi su 4, non più i punti. Vale anche per i risultati già fatti','Classifica di oggi: a pari risultato, stesso posto'],
    153:['Nuovo obiettivo «Six seven»: chiudi 67 leg da 67 o da 167'],
    152:['Riepilogo di fine partita: via le freccette tirate. Restano nei dettagli delle partite, nel profilo'],
    151:['Tornei: niente più set a 2 leg. Quarti del Mondiale e finali di bar e regionale al meglio di 9 leg; semifinale e finale del Mondiale con set al meglio di 5','Mondiale: nel set decisivo servono 2 leg di vantaggio, fino al 5–5, poi una leg decide tutto. Un torneo già iniziato finisce con le regole di prima'],
    150:['Tornei: toccando «Prossima partita» vedi prima le notizie del turno appena finito'],
    149:['«Triplete» e «Capolavoro»: se li avevi già fatti prima che esistessero, l\'app li cerca nelle partite conservate e te li assegna'],
    148:['Sfida del giorno: classifica della settimana con gli amici, a punti','Profilo, Partite: bilancio contro ogni avversario, filtro per tipo e tutte le partite conservate','Partite online: i messaggi dell\'amico arrivano quando hai finito il turno','Notizie dopo ogni turno anche nei tornei del bar, regionale e nazionale'],
    147:['Android: il tasto indietro mette in pausa anche durante il primo turno'],
    146:['Sfide tra amici: quando l\'altro risponde lo vedi in «Per te», e chi risponde può rilanciare subito','Obiettivi: prima quelli da raggiungere, dal più vicino; quelli già presi in fondo a ogni gruppo'],
    145:['Se qualcosa si rompe compare un avviso, con i dettagli da copiare e mandare a chi ti ha dato l\'app. Niente parte da solo'],
    144:['«Amici e online» rifatta: vedi chi è in linea, inviti e richieste stanno in un solo elenco e per giocare basta «Invita a giocare»','Gli amici che hai accettato vedono quando hai l\'app aperta e il tuo ultimo accesso'],
    143:['Nuovo obiettivo «Nella storia»: un 9 darter nella finale di un torneo'],
    142:['Due obiettivi nuovi: «Triplete», chiudere da 150 con tre Bull di fila, e «Capolavoro», farlo per finire un 9 darter'],
    141:['In Opzioni c\'è «Avversari CPU veloci»: tirano con meno attese, ma sono forti come prima'],
    140:['Dopo dieci partite, una volta sola, l\'app ti ricorda di salvare il codice di recupero: serve per riprendere i dati su un altro telefono'],
    139:['L\'app si apre subito anche con poca rete, e su Android il tasto indietro chiude la finestra aperta o mette in pausa','Tutorial con le regole del 501, e la prima volta che sballi ti viene spiegato il perché','I messaggi stanno sotto il bersaglio: non coprono più il 20, e «Lancio debole» compare solo se ti ha rovinato il tiro','Dopo la prima partita puoi scrivere il tuo nome. Punteggi sulla scheda rossa più leggibili, meno batteria consumata'],
    138:['Il tasto in basso ora mette in pausa: si ferma tutto, anche le freccette in volo e i tiri dell\'avversario, e riparte da dove era','Statistiche: con un Big Fish non compare più la chiusura più alta, con un 9 darter non compare più la miglior leg'],
    137:['Partita veloce: con la mano tremante la partita non conta nelle statistiche, come con la mano ferma'],
    136:['Palmares: i tornei nazionali vinti non spariscono più, e quelli spariti tornano da soli'],
    135:['Tornei: tocca un giocatore nel tabellone per la sua scheda','Statistiche: l\'andamento della media anche su 50 partite o su tutte','Obiettivi da raggiungere più facili da leggere'],
    134:['Mondiale: le notizie del turno e chi puoi trovare al prossimo','«Personalizza il mondiale»: cerca un giocatore o guarda solo quelli cambiati','Dopo tre vittorie o tre sconfitte di fila puoi provare un altro livello','Scorrendo i pannelli, la × non copre più i testi'],
    133:['Allenamenti: il record da battere sempre in vista e quanto sei avanti o indietro','Tornei: i precedenti con il prossimo avversario','Partite: toccane una nel profilo per rivedere le statistiche'],
    132:['Negli esercizi sui doppi il riquadro del turno conta i doppi presi, non i punti'],
    131:['«Partita veloce» riparte dalle tue ultime scelte','A turno finito vedi cosa chiudere la prossima volta, anche mentre tira l\'avversario','Nuova immagine da condividere, con la coppa per i tornei vinti','Freccette: prima le tue, poi quelle da sbloccare con scritto come'],
    130:['Nella scelta delle freccette si vedono di nuovo quelle da sbloccare'],
    129:['Torneo vinto: sale la coppa con il tuo nome e il percorso','Leg e set: il risultato cambia davanti a te. Big Fish e 9 darter come il 180','Nel riepilogo gli obiettivi andati avanti nella partita'],
    128:['Riepilogo più pulito: i 180 si leggono solo nelle statistiche'],
    127:['Festa anche per le freccette sbloccate, con «Usale subito»','Le freccette conquistate mentre tiri si festeggiano a fine partita'],
    126:['Festa per gli obiettivi: un bersaglio d\'oro e la tua freccetta che si pianta al centro','Nel profilo tocca un obiettivo raggiunto per rivederla'],
    125:['Tornei: il tuo percorso turno per turno, con il turno di adesso in alto','Record di allenamento con le icone: tocca una riga per giocare'],
    124:['Elenco delle partite rifatto: divise per giorno, con il risultato e una coppa per i tornei','Fine allenamento: quanto manca al record e la linea degli ultimi tentativi','Quando perdi, una riga ti dice com\'è andata'],
    123:['Corretto lo sfondo rosso comparso per sbaglio nell\'elenco delle partite'],
    122:['Statistiche rifatte: la linea della tua media nelle ultime 20 partite, poi Punti, Chiusure e Partite'],
    121:['Il 180 ora si festeggia: scritta enorme, freccette illuminate e lampo sul bordo del bersaglio','Tornei: la tua prossima partita in cima, con bandiere, medie e il tasto per giocare','Scelta delle freccette più compatta: tocchi un set, leggi i dettagli e decidi se usarlo'],
    120:['Partita veloce: due avversari nuovi, Campione (media 100) e Fuoriclasse (media 115)','La media scritta sotto ogni livello ora è quella vera: prima cambiava con le freccette pescate dalla CPU','Il tasto «Inizia» resta sempre in vista','Icone anche in «Amici e online»'],
    119:['Chiusura consigliata più grande, con un\'etichetta per freccetta','CPU più realistica a parità di media: sbaglia qualche doppio in più e fa più 180','Obiettivi rifatti da zero: 33 imprese nuove e più difficili','La carriera non c\'è più: i suoi personaggi li trovi nel Torneo del bar. Le freccette Mezzanotte si vincono battendo la CPU Esperto'],
    118:['Palmares: tolti anche i tornei vinti prima che gli avversari del Mondiale diventassero più forti. Obiettivi e freccette sbloccate restano tuoi'],
    117:['Palmares ripulito: tolti i tornei vinti prima del nuovo formato, quando il Mondiale era a 8 giocatori. Obiettivi e freccette sbloccate restano tuoi'],
    116:['Cambio turno senza scritte sul bersaglio: si illumina la scheda di chi deve tirare','Ogni allenamento ha la sua icona','Menu durante la partita con Abbandona in evidenza, finestre con un solo tasto per chiudere'],
    115:['Se chiudi l\'app a metà partita, quando la riapri ritrovi la partita a tutto schermo, senza il menu in alto'],
    114:['Mirino più fermo: i piccoli tremolii del dito non lo fanno più scattare. L\'oscillazione della mano, che dipende da difficoltà e freccette, resta uguale'],
    113:['Chiusure consigliate più vicine a quelle dei professionisti: con 50 e almeno due freccette si va su 10 e D20, da 61 a 70 con due freccette si mira al triplo che lascia il Bull','La CPU che preferisce il 19 non butta più via le chiusure alte, come il 170'],
    112:['Riepilogo di fine partita più corto: tolto il bersaglio con i punti dove hai tirato'],
    111:['Durante la partita i tasti in alto spariscono e il bersaglio è più grande: li ritrovi, con Abbandona, nel tasto menu in basso','Punti rimasti più grandi, con la media accanto','Fine partita rinnovata: la vittoria si festeggia e Rivincita è sempre in vista','Impostazioni, Gioca e Tornei più ordinati'],
    110:['Partite live: pannello dei messaggi più ordinato, con un interruttore per ricevere o no quelli dell\'amico','Tra un messaggio e l\'altro bastano 3 secondi'],
    109:['Partite live: i messaggi rapidi compaiono in un fumetto sopra la scheda di chi li manda, così il bersaglio resta libero','Se stai mirando, il messaggio dell\'amico aspetta che la freccetta sia arrivata','Nel pannello dei messaggi c\'è il tasto per silenziare l\'amico'],
    108:['Partita veloce: nuovo livello «Forte» tra Medio ed Esperto, e accanto a ogni livello c\'è la media della CPU','Se il lancio non parte perché hai scorso troppo piano, ora l\'app te lo dice','Carriera: la presentazione dell\'avversario si legge tutta e non copre più il 20'],
    107:['Chi inizia? In carriera e nei tornei si decide con il tiro al centro: una freccetta a testa, comincia chi va più vicino al Bull','In partita veloce si sorteggia, e nella rivincita comincia chi non aveva iniziato','Partite a set: chi ha iniziato un set non inizia quello dopo, come nelle partite vere'],
    106:['Riepilogo: al posto del turno per turno c\'è la media di ogni leg, o di ogni set nelle partite a set, con chi l\'ha vinta','Nelle statistiche della partita trovi anche la leg chiusa con meno freccette'],
    105:['Riepilogo: le tue statistiche e quelle dell\'avversario ora sono affiancate in un\'unica tabella, con il valore migliore in evidenza','Nel riquadro del risultato i nomi lunghi si leggono interi','Palmares: tocca un torneo vinto per rivedere il percorso, la media e i 180 (vale per i tornei vinti da ora in poi)'],
    104:['Riepilogo più chiaro: in cima il risultato in leg o set, e i 180 solo se qualcuno li ha fatti','Sotto il vincitore c\'è come si è chiusa la partita: con quanto, con quali freccette e in quante','Torneo vinto: nel riepilogo trovi il tuo percorso turno per turno, con la media, i 180 e la chiusura più alta di tutto il torneo'],
    103:['Profilo, scheda Partite: sui telefoni piccoli la tabella entra tutta, media compresa, senza scorrere di lato'],
    102:['Giro dei doppi: sul bersaglio non si accende più niente, come all\'inizio (il doppio da colpire è scritto nella scheda)','Arriva la bandiera dell\'Irlanda del Nord: nel profilo, in «Personalizza il mondiale» e nell\'elenco da incollare (scrivi «Irlanda del Nord» o «Nord Irlanda»)','Elenco incollato: un paese che l\'app non conosce non finisce più dentro il nome'],
    101:['Nomi interi nelle schede: il «9» del 9 darter va nell\'angolo e i nomi lunghi dei personaggi non vengono più tagliati'],
    100:['Punteggio più chiaro: in alto quanti set o leg servono per vincere, nelle schede i set e le leg vinti','Le freccette si cambiano solo prima del primo tiro (o a partita finita)','Finita una partita resti sul bersaglio con le ultime freccette: per giocarne un\'altra tocca Gioca'],
    99:['Allenamenti e sfida del giorno: la prima volta non dice più «Nuovo record», ma che ora hai un record da battere'],
    98:['Personalizza il mondiale: «Copia elenco» ti dà i 127 giocatori pronti da completare dopo l\'uguale, poi li incolli e tocchi Importa'],
    97:['Mondiale personalizzato: chi ha solo la bandiera cambiata tiene la sua descrizione'],
    96:['Se lasci a metà una partita di carriera o di torneo per giocare ad altro (per esempio la sfida del giorno), resta in pausa: la riprendi da dove eri, dal tasto in Tornei o in Carriera, oppure torna da sola quando esci dall\'altra partita'],
    95:['Il doppio da colpire negli allenamenti torna come prima, senza lampeggiare'],
    94:['I primi obiettivi della prima partita ora vengono festeggiati come gli altri','Tutorial aggiornato con i nuovi pulsanti','Sui telefoni piccoli: schede del profilo, carriera, sfida del giorno e scelte della partita si leggono meglio','All\'inizio di un match del torneo l\'avviso dice chi inizia e non copre più il 20'],
    93:['Mezzanotte ora si sblocca battendo Il Barone in carriera (chi le ha già se le tiene)','Bis e Bacheca piena contano solo i tornei dal regionale in su','Nuovi obiettivi: Campione d\'Italia, Bed & breakfast, Shanghai, Tre nel letto e Madhouse'],
    92:['Freccette Azzurra ribilanciate: 25 g ma con meno presa, ora stanno tra le Barolo e le Maestrale (fare un Big Fish è più difficile che vincere il nazionale)'],
    91:['Freccette nuove: Azzurra, 25 g con una presa fitta. Si sbloccano vincendo il Torneo nazionale; se lo hai già vinto sono già tue'],
    90:['Tornei più equilibrati, ognuno comincia dove finisce quello prima','Torneo del bar: la Leggenda del Bar Sport non c\'è più, gli avversari vanno da 37 a 84 di media','Torneo nazionale più forte: medie da 88 a 106, il Duca di Roma è il più forte','Regionale (68–91) e Mondiale (96–120) restano come sono'],
    89:['Mondiale più difficile: tutti i 127 avversari tirano più forte, in proporzione. Il più forte ora gira a 120 di media, il più debole a 96'],
    88:['Il Torneo regionale ora è tutto ligure: dieci personaggi da Genova, Camogli, Savona, Sanremo, Imperia, Portovenere, Cinque Terre, Varazze e Rapallo. La forza è la stessa di prima'],
    87:['Mondiale aggiornato a quello in corso: i 127 avversari hanno nazionalità e forza dei partecipanti veri del Mondiale 2026/27, calcolate con il ranking e le medie del 2026 (non con i risultati di questo Mondiale). I nomi restano inventati','Nuove bandiere: Macao e Turchia'],
    86:['Torneo nazionale con 15 personaggi tutti nuovi, diversi da quelli del regionale e più forti: medie da 85 a 97, il più forte è Il Duca di Roma'],
    85:['Nuovo Torneo nazionale: tu e i 15 più forti d\'Italia, sempre gli stessi, dagli ottavi alla finale','Il Mondiale ora è come quello vero: 128 giocatori e sette turni, con le teste di serie. I partecipanti sono sempre gli stessi 127 personaggi, a ogni Mondiale cambia solo il tabellone','Forza e nazionalità dei personaggi del Mondiale vengono dai partecipanti del Mondiale vero; i nomi sono inventati','Leg brevi nei primi turni, set dai quarti in poi. Se vieni eliminato il torneo va avanti fino al vincitore','Obiettivo Tris di coppe diventa Poker di coppe: vinci un torneo per ogni livello'],
    84:['Gioca rinnovato: Partita veloce in evidenza, icone, il prossimo avversario della carriera con la barra di avanzamento','Amici e online più ordinato: in alto le novità e i tuoi amici (con il testa a testa accanto al nome e il tasto Live), poi Aggiungi un amico con il tuo codice e in fondo Gioca con un codice'],
    83:['Tutte le freccette un po\' meno precise: presa leggermente più bassa e rosa dei tiri un filo più larga. L\'ordine resta lo stesso, dalle tre di partenza fino alle Perla nera'],
    82:['Freccette riequilibrate: più sono difficili da sbloccare, più sono forti. Le tre di partenza si equivalgono, poi si sale fino alle Corona (Mondiale) e alle Perla nera (9 darter). Nella scelta sono in ordine, dalla più facile da avere alla più difficile','Gli avversari CPU hanno la stessa forza di prima'],
    81:['Le Perla nera (quelle del 9 darter) diventano le freccette più forti del gioco: 26 g e il grip più fitto di tutti'],
    80:['Statistiche più pulite: tolte le chiusure per fascia e il miglior turno, i Colpi da leggenda ora stanno prima delle Ultime 5 partite','Obiettivi: tolti Ton, Media 60, Media 80, Su per la scala, Una settimana di sfide, Tuttofare e A metà strada','Le freccette Maestrale (quelle del Big Fish) diventano da campioni: 23 g e il grip più fitto di tutto il gioco'],
    79:['Testa a testa con ogni amico: nel suo profilo vedi quante partite live avete vinto tu e lui, le vostre medie e le ultime 5 partite. Conta da adesso (le partite di prima vengono riconosciute dal nome)','Tolti i link di sfida: si sfidano gli amici da Gioca → Amici e online, e con chi non è amico si gioca con un codice','Tolto «Copia i dati a mano» dalle impostazioni: per passare a un altro telefono basta il codice di recupero'],
    78:['Messaggi rapidi nella partita live: tocca il fumetto accanto ad «Abbandona» e scegli una frase (THEY\'RE BOTH ON NINES, CENTOTTANTAA, MA CHE ROBA È, LA PLAYSTATION?, CHE CIPOLLA CHE HA TIRATO…). Al tuo amico compare sul tabellone. Funziona se avete tutti e due la versione 78'],
    77:['8 nuovi set di freccette: Riviera (7 giorni di fila nella sfida del giorno), Etna (Torneo del bar), Barolo (Torneo regionale), Corona (Mondiale), Capri (vittoria online), Carrara (chiusura da 100 o più), Maestrale (Big Fish) e Perla nera (9 darter)','Se li avevi già meritati prima, sono già tuoi'],
    76:['Corretto un testo sbagliato negli Amici: le partite live contano nelle tue statistiche (quelle lasciate a metà no)'],
    75:['Partita live: risolto il problema per cui, entrando con l\'invito o il link, un tocco in più su «Entra» chiudeva la partita (all\'altro arrivava «ha lasciato la partita»). Ora mentre ti colleghi vedi solo il codice e «Annulla»','Le freccette dell\'avversario online arrivano dal basso, come le tue e quelle della CPU'],
    74:['Consigli di tiro più da professionista: quando non chiudi, a parità si punta a lasciare un doppio secco invece di un numero che chiede altre due freccette (da 82 con una freccetta: T14 e lasci 40, non più 25 e lasci 57)','Le alternative alle chiusure non hanno mai una freccetta in più della consigliata'],
    73:['Barra in alto più chiara: cinque tasti con icona e nome (Gioca, Oggi, Tornei, Profilo, Opzioni). «Oggi» è la sfida del giorno','Sfida del giorno: il tasto Gioca è subito sotto la sfida, i record sono in una tendina','Sotto il tabellone la spiegazione del tiro compare solo nelle prime partite','Testi più corti in Tornei, Amici, Impostazioni e nelle statistiche'],
    72:['Nel profilo, scheda Statistiche: nuova sezione «Chiusure per fascia». Per ogni fascia (2–40, 41–80, 81–120, 121–170) vedi in quanti turni hai chiuso la leg rispetto a quelli in cui potevi farlo, e quale fascia ti conviene allenare. Si riempie dalla prossima partita'],
    71:['Backup automatico: i tuoi dati si salvano online da soli. In Impostazioni trovi il codice di recupero: se cambi telefono lo inserisci e riprendi tutto, amici compresi','Il profilo ora è diviso in schede: Statistiche, Obiettivi, Partite e Profilo (nome, nazionalità e freccette)','«Gioca online con un codice» è dentro «Amici e online»','L\'ingranaggio in alto apre direttamente le Impostazioni'],
    70:['Suoni: la campanella ora suona su tutti i doppi e sul Bull, ma non più sul 25. Tripli e doppi suonano in partita, in tutti gli allenamenti e nelle sfide del giorno'],
    69:['19 obiettivi nuovi, da Tripletta e Doppio massimo fino a Rimonta, Inarrestabile, Bacheca piena e Collezionista: li trovi nel profilo','Il palmares riparte da zero: contano solo i tornei giocati da ora in poi'],
    68:['Nuovo tasto Tornei con la coppa, accanto a «Sfida»: dentro trovi il palmares con le coppe vinte per livello e l\'elenco dei tornei vinti, e da lì inizi un nuovo torneo','In «Gioca» il torneo non c\'è più: al suo posto trovi l\'Allenamento'],
    67:['Suggerimenti più da professionista quando non puoi chiudere: niente più Bull per preparare, sul punteggio alto si va sul T20 e si punta a lasciare 32, 40, 16 o 24 invece di numeri scomodi','Alternative alle chiusure più pulite: niente stessi tiri in ordine diverso e niente finali su D1, D2 o D3'],
    66:['Nel riepilogo di fine partita, subito sotto il titolo, trovi i 180 di entrambi i giocatori uno accanto all\'altro'],
    65:['Quando inviti un amico a una partita live non vedi più il codice: solo «Invito mandato» e il tasto Annulla. Il link resta come riserva, se l\'invito non gli arriva'],
    64:['In Amici ogni amico ha il tasto «Gioca»: scegli 501 o 301 e la lunghezza e lo inviti a una partita live (ricorda le tue ultime scelte)','Gli inviti degli amici arrivano più in fretta, in pochi secondi se hai l\'app aperta'],
    63:['Sfida del giorno più pulita: tolto il riquadro con il numero di freccette e la durata'],
    62:['Statistiche più ordinate: record degli allenamenti, doppi uno per uno e chiusure a caso ora stanno nella sezione «Allenamento», che si apre con un tocco come gli obiettivi','Tolta la mappa di dove colpisci'],
    61:['Gli avversari di carriera e tornei giocano con le freccette più adatte al loro stile: più pesanti per chi tira con calma, più leggere per chi ha un ritmo veloce, con più presa per chi ha nervi saldi sui doppi. La loro forza non cambia'],
    60:['Sfida del giorno azzerata: tolti i risultati dei formati vecchi (come la scala delle chiusure). Serie e record ripartono dalla sfida in corso, che puoi giocare anche se l\'avevi già fatta','Dal menu è sparito «Sfida un amico»: per giocare con gli amici passa da Gioca'],
    59:['In carriera e nei tornei, sotto il nome dell\'avversario c\'è solo la media, come per te: niente più il nome del personaggio originale'],
    58:['Personalizza il mondiale: i nomi ora possono essere lunghi fino a 40 caratteri. In partita, se non stanno su una riga, vanno su due'],
    57:['In partita i nomi lunghi si rimpiccioliscono un po\' per stare interi nella scheda del giocatore, invece di essere tagliati'],
    56:['Personalizza il mondiale: ora puoi anche incollare una lista scritta da te, una riga per giocatore, come «The Comet = Nome 🇮🇹»'],
    55:['Nuovo: Personalizza il mondiale. In Impostazioni dai il nome e la bandiera che vuoi ai 20 campioni del mondiale; forza e stile restano quelli del personaggio','Con «Esporta» crei un codice con i tuoi nomi da mandare a un amico, che lo usa con «Importa»'],
    54:['Gioco online più affidabile: ora la partita passa dal nostro servizio online invece che da un collegamento diretto tra i telefoni, così funziona con qualsiasi rete, anche con i dati mobili','Aggiornate l\'app tutti e due prima di giocare: le versioni vecchie non si collegano con quella nuova'],
    53:['Mondiale tutto nuovo: 20 campioni da Inghilterra, Paesi Bassi, Galles, Scozia e Australia, con il loro soprannome (The Comet, The Alien, Big Ben, Glacier…)'],
    52:['Partita live con gli amici: apri il profilo di un amico e tocca «Partita live». A lui arriva subito l\'invito e con un tocco entra in partita, senza codici da mandare'],
    51:['Nuovo: Amici. In Gioca → Amici attivi il tuo codice amico e aggiungi i tuoi amici con il loro','Tocca un amico per vedere il suo profilo con tutte le statistiche e mandargli una sfida: la trova appena apre l\'app','Quando hai una sfida o una richiesta da un amico, sul tasto Gioca compare un pallino giallo'],
    50:['Ora puoi abbandonare anche gli allenamenti con il tasto «Abbandona»: la sessione non conta nelle statistiche e torni alla lista degli allenamenti'],
    49:['La sfida del giorno ha il suo pulsante «Sfida» accanto a Gioca, con un pallino rosso quando è ancora da giocare','Nella sfida del giorno vedi la tua serie di giorni di fila e il record di ogni gioco','Statistiche più snelle: tolti il grafico della media, le sfide del giorno e gli avversari battuti in carriera (ora li segui negli obiettivi)'],
    48:['Bandiere vicino ai nomi: in partita, nel tabellone del torneo e online','Nel profilo scegli la tua nazionalità (all\'inizio è l\'Italia)'],
    47:['Nuovo allenamento «I tuoi doppi deboli»: 10 freccette su ciascuno dei tre doppi dove sbagli di più, e alla fine vedi se stai migliorando','Lo trovi in Allenamento, oppure dal profilo sotto «Doppi uno per uno»'],
    46:['Nuovo: Gioca online contro un amico, ognuno sul suo telefono. Uno crea la partita e l\'altro entra con il codice (o con il link)','Se la linea cade o chiudi l\'app, la partita riprende da sola dal punto esatto'],
    45:['Nel profilo gli obiettivi stanno in una tendina: tocca «Obiettivi» per aprirla, a fianco vedi quanti ne hai completati','Sistemato l\'aspetto delle schede nella scelta delle freccette'],
    44:['Torneo regionale: 10 nuovi giocatori del circuito, da tutta Italia','Mondiale: 12 campioni internazionali con il loro soprannome, tutti inventati','Prima di ogni partita del torneo vedi da dove viene l\'avversario, la sua media e una breve descrizione'],
    43:['Quando non puoi chiudere, il consiglio compare già a inizio turno con tutte e tre le freccette (per esempio da 200: T20 · T20 · T20, lasci 20)','Consigli di preparazione più sensati: si punta a lasciare un doppio secco, senza tiri strani'],
    42:['Chiusure: il percorso suggerito resta lo stesso dopo ogni freccetta (per esempio da 121: T20, T15, D8)'],
    41:['A ogni aggiornamento compare questo avviso con le novità'],
    40:['Torneo: 8 giocatori a eliminazione diretta, su tre livelli','Nuovo allenamento Chiusure a caso: 10 chiusure da 2 a 170','Nel profilo la percentuale su ogni doppio, dal D1 al Bull','Obiettivi: 24 medaglie da sbloccare, le trovi nel profilo'],
    39:['A fine partita la mappa mostra solo le tue freccette'],
    38:['Partita veloce: si gioca sempre contro la CPU'],
    37:['Sfida un amico: il link porta sempre all\'app sul sito']
  };
  const MAX=6;
  function items(from){
    const out=[];
    for(const v of Object.keys(LOG).map(Number).sort((a,b)=>b-a)) if(v>from&&v<=APP_VER) out.push(...LOG[v]);
    return out.slice(0,MAX);
  }
  function show(list,title){
    if(!list.length) return;
    $('news')?.remove();
    const el=document.createElement('div');
    el.id='news';el.className='news';el.setAttribute('role','status');
    el.innerHTML=`<b>${title}</b><ul>${list.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul><button class="btn main" type="button">Ok</button>`;
    el.querySelector('button').addEventListener('click',()=>{el.classList.remove('show');setTimeout(()=>el.remove(),300)});
    document.body.appendChild(el);
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('show')));
  }
  /* all'avvio: chi installa ora non vede nulla, chi aggiorna vede le novità dalla sua ultima versione */
  function check(){
    const seen=SET.seenVer??(SET.tut?39:APP_VER); // prima che esistesse l'avviso: si raccontano anche le novità della 40
    if(seen!==SET.seenVer||seen<APP_VER){SET.seenVer=APP_VER;saveSet()}
    if(seen<APP_VER&&SET.tut) setTimeout(()=>show(items(seen),'App aggiornata alla versione '+APP_VER),900);
  }
  /* da Impostazioni: le novità di questa versione */
  const latest=()=>show(LOG[APP_VER]||[],'Novità della versione '+APP_VER);
  return {check,latest,LOG};
})();
