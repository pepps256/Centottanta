/* Tornei a eliminazione diretta: tu contro personaggi inventati.
   Bar e regionale: 8 giocatori. Nazionale: 16, dagli ottavi. Mondiale: 128 e sette turni, come quello vero.
   Le tue partite si giocano davvero; le altre si decidono con un calcolo sulla bravura dei due. */
const Tour=(()=>{
  const LEVELS=[
    {id:'bar',n:'Torneo del bar',d:'I sette clienti fissi del bar, ognuno con le sue manie: il livello giusto per cominciare',k:1.25,size:8},
    {id:'reg',n:'Torneo regionale',d:'Otto giocatori, tutti liguri',k:1,size:8},
    {id:'naz',n:'Torneo nazionale',d:'I 15 più forti d\'Italia, sempre loro: si parte dagli ottavi',k:1,size:16},
    {id:'mondo',n:'Mondiale',d:'128 giocatori e sette turni, come quello vero',k:.82,size:128}
  ];
  const BEST={bar:1,reg:2,naz:2,mondo:3}; // livello più alto vinto (per gli obiettivi il Mondiale resta 3)
  /* personaggi inventati per i tornei maggiori (il torneo del bar usa quelli di cpu.js).
     Il nazionale ha 15 italiani tutti suoi, più forti di quelli del regionale (medie da 88 a 106).
     reg: sig come in cpu.js (più è basso, più è preciso), tarato con partite simulate perché la media a 3 freccette sia circa avg.
     naz e mondo: e è la mira tarata allo stesso modo, prima di scegliere le freccette.
     Il Mondiale ha sempre gli stessi 127 avversari, in ordine di forza: nazionalità e forza vengono dai partecipanti
     del Mondiale vero 2026/27 (ranking PDC e medie nei tornei televisivi del 2026, non i risultati di questo Mondiale),
     poi tutte le medie alzate in proporzione perché il più forte giri a 120;
     i nomi sono tutti inventati */
  const ROSTER={
    reg:[
      {id:'l_baciccia',n:'Baciccia «Pesto» Parodi',from:'Genova',sig:12.5,dbl:1.1,pref:20,speed:1.1,dart:'vesuvio',avg:68,bio:'Al bar del porto tira tra una focaccia e l\'altra, con il basilico sempre in tasca.'},
      {id:'l_marinella',f:1,n:'Marinella la Pescatrice',from:'Camogli',sig:10.7,dbl:.8,pref:20,speed:1.2,dart:'laguna',avg:74,bio:'Si alza prima dell\'alba per tirare su le reti: la mano non le trema mai.'},
      {id:'l_armatore',n:'L\'Armatore',from:'Genova',sig:11.2,dbl:1,pref:20,speed:1.3,dart:'mezzanotte',avg:78,bio:'Ha tre navi e una sola passione: il triplo 20, trattato come un affare da chiudere.'},
      {id:'l_ciccio',n:'Ciccio «Fainà» Ferrari',from:'Savona',sig:9.9,dbl:1.2,pref:20,speed:.7,dart:'vesuvio',avg:80,bio:'Veloce e bollente come la farinata appena uscita dal forno: a volte si scotta.'},
      {id:'l_rosetta',f:1,n:'Rosetta dei Fiori',from:'Sanremo',sig:8.3,dbl:.9,pref:19,speed:1,dart:'limoncello',avg:82,bio:'Fa la fiorista: preferisce il 19 come le rose rosse, e non cambia idea per nessuno.'},
      {id:'l_gianni',n:'Gianni «Carruggio» Lanteri',from:'Imperia',sig:9.2,dbl:1,pref:20,speed:1.4,dart:'dolomiti',avg:84,bio:'Lento come chi sale per i vicoli in salita, ma in cima ci arriva sempre.'},
      {id:'l_faro',n:'Il Guardiano del Faro',from:'Portovenere',sig:8.7,dbl:.85,pref:20,speed:1.1,dart:'laguna',avg:86,bio:'Passa le notti da solo sul promontorio: in pedana non dice una parola.'},
      {id:'l_tino',n:'Tino «Muretto» Bisso',from:'Cinque Terre',sig:7.5,dbl:1,pref:20,speed:.9,dart:'scirocco',avg:87,bio:'Solido come i muretti a secco delle sue vigne a picco sul mare.'},
      {id:'r_nico',f:1,n:'Nicoletta la Ciclista',from:'Varazze',sig:7.2,dbl:.95,pref:20,speed:.8,dart:'scirocco',avg:89,bio:'Arriva in bici, scalda il braccio in salita e non si ferma più.'},
      {id:'l_comandante',n:'Il Comandante del Golfo',from:'Rapallo',sig:8.3,dbl:.8,pref:20,speed:1.2,dart:'murano',avg:91,bio:'Il campione ligure in carica: ha girato tutti i porti del Mediterraneo e ha vinto in ognuno.'}
    ],
    naz:[
      {id:'n_bepi',n:'Bepi «Speck» Oberhofer',from:'Trentino',e:8.04,dbl:0.95,pref:20,speed:1.3,avg:88,bio:'Scende dalle malghe con le freccette in tasca e il pane nero nello zaino.'},
      {id:'n_rosaria',f:1,n:'Rosaria «Arrosticino» Di Biase',from:'Abruzzo',e:7.71,dbl:1,pref:20,speed:0.8,avg:90,bio:'Infilza il 20 come gli spiedini della sagra: uno dopo l\'altro.'},
      {id:'n_fabri',n:'Fabrizio «Norcino» Bartoccini',from:'Umbria',e:7.6,dbl:0.9,pref:20,speed:1.2,avg:91,bio:'Pazienza da artigiano: lavora la leg piano piano, fino all\'ultimo doppio.'},
      {id:'n_cosimo',n:'Cosimo «Sasso» Lorusso',from:'Basilicata',e:6.96,dbl:0.95,pref:19,speed:1,avg:92,bio:'Duro come i Sassi di Matera: non si scalfisce.'},
      {id:'n_irene',f:1,n:'Irene «Funivia» Vallet',from:'Valle d\'Aosta',e:7.59,dbl:0.85,pref:20,speed:1.1,avg:92,bio:'Sale piano, ma quando è in cima vede tutti dall\'alto.'},
      {id:'n_gennaro',n:'Gennaro «Babà» Capasso',from:'Campania',e:6.89,dbl:1.05,pref:20,speed:0.75,avg:94,bio:'Morbido e allegro, ma sui doppi non perdona.'},
      {id:'n_bruno',n:'Bruno «Marmo» Tonelli',from:'Toscana',e:7.06,dbl:0.9,pref:20,speed:1.25,avg:96,bio:'Viene dalle cave: braccio di pietra e freccette che non tremano.'},
      {id:'n_ada',f:1,n:'Ada «Cannolo» Saporito',from:'Sicilia',e:7.21,dbl:0.85,pref:20,speed:0.9,avg:96,bio:'Croccante fuori, dolce solo con il pubblico.'},
      {id:'n_efisio',n:'Efisio «Nuraghe» Pinna',from:'Sardegna',e:6.89,dbl:0.9,pref:20,speed:1.15,avg:97,bio:'Antico e solido come le torri di pietra della sua isola.'},
      {id:'n_marta',f:1,n:'Marta «Mirino» Ferrandi',from:'Piemonte',e:6.77,dbl:0.85,pref:20,speed:1.15,avg:98,bio:'Ex tiratrice a segno: per lei il bersaglio è sempre troppo grande.'},
      {id:'n_gabri',n:'Gabriele «Risotto» Brambilla',from:'Lombardia',e:6.46,dbl:0.95,pref:20,speed:1,avg:100,bio:'Mescola, mescola, e la leg è sempre pronta al punto giusto.'},
      {id:'n_tano',n:'Tano «Peperoncino» Arena',from:'Calabria',e:6.21,dbl:1.05,pref:20,speed:0.75,avg:100,bio:'Piccante come la sua terra: quando si scalda non lo ferma nessuno.'},
      {id:'n_ugo',n:'Ugo «Frico» Zanin',from:'Friuli',e:5.85,dbl:0.9,pref:19,speed:1.25,avg:102,bio:'Scende dalla montagna una volta al mese e torna sempre con una coppa.'},
      {id:'n_vale',f:1,n:'Valentina «Ventaglio» Morbidelli',from:'Marche',e:6.17,dbl:0.9,pref:20,speed:0.95,avg:103,bio:'Le sue freccette si aprono a ventaglio sul 20 e ci restano tutte.'},
      {id:'n_duca',n:'Il Duca di Roma',from:'Lazio',e:5.86,dbl:0.85,pref:20,speed:1.1,avg:106,bio:'Il campione d\'Italia in carica: da anni l\'unico a tenere testa agli stranieri.'}
    ],
    mondo:[
      {id:'w_comet',n:'The Comet',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.59,dbl:0.84,pref:20,speed:1.14,avg:120,bio:'Giovanissimo e campione in carica: passa come una cometa e lascia tutti a guardare.'},
      {id:'w_bigben',n:'Big Ben',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.69,dbl:0.83,pref:20,speed:1.03,avg:119,bio:'Puntuale come l\'orologio di Londra: un turno dopo l\'altro, sempre oltre i cento.'},
      {id:'w_lochness',n:'Loch Ness',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',e:4.81,dbl:0.81,pref:20,speed:0.78,avg:117,bio:'Sparisce per un set intero, poi spunta dal nulla nei momenti decisivi.'},
      {id:'w_glacier',n:'Glacier',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',e:4.84,dbl:0.84,pref:20,speed:0.77,avg:117,bio:'Impassibile: non sorride mai in pedana, nemmeno dopo un 180.'},
      {id:'w_tulip',n:'Tulip',from:'Paesi Bassi',fl:'🇳🇱',e:4.81,dbl:0.91,pref:20,speed:1.01,avg:116,bio:'La giovane promessa olandese: ogni anno un turno più avanti.'},
      {id:'w_silent',n:'Silent Night',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.77,dbl:1.01,pref:20,speed:0.78,avg:115,bio:'Calmo, silenzioso, e quando arriva al doppio chiude quasi sempre.'},
      {id:'w_alien',n:'The Alien',from:'Paesi Bassi',fl:'🇳🇱',e:4.4,dbl:1.02,pref:19,speed:0.74,avg:115,bio:'Velocissimo e implacabile: dicono che venga da un altro pianeta.'},
      {id:'w_jukebox',n:'Jukebox',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.96,dbl:0.97,pref:20,speed:1.28,avg:115,bio:'Entra in pedana cantando e trascina tutto il pubblico.'},
      {id:'w_daffodil',n:'Daffodil',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',e:4.97,dbl:0.94,pref:20,speed:1.07,avg:115,bio:'Sfacciato e veloce, gioca sempre all\'attacco.'},
      {id:'w_windmill',n:'The Windmill',from:'Paesi Bassi',fl:'🇳🇱',e:4.94,dbl:0.88,pref:20,speed:0.75,avg:114,bio:'Il braccio non si ferma mai: tre freccette in un attimo.'},
      {id:'w_decker',n:'Double Decker',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.05,dbl:0.86,pref:20,speed:0.93,avg:114,bio:'Due doppi di fila, sempre: la sua specialità sono le chiusure.'},
      {id:'w_locksmith',n:'The Locksmith',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.87,dbl:1,pref:20,speed:0.85,avg:114,bio:'Non c\'è chiusura che non sappia aprire.'},
      {id:'w_pretzel',n:'Pretzel',from:'Germania',fl:'🇩🇪',e:5.2,dbl:0.81,pref:20,speed:1.15,avg:114,bio:'Le sue traiettorie sono intrecciate, ma arrivano sempre.'},
      {id:'w_storm',n:'Orange Storm',from:'Paesi Bassi',fl:'🇳🇱',e:4.85,dbl:1.06,pref:20,speed:0.96,avg:114,bio:'Tutto attacco: tanti 180, qualche doppio di troppo sbagliato.'},
      {id:'w_bicycle',n:'The Bicycle',from:'Paesi Bassi',fl:'🇳🇱',e:5.02,dbl:0.91,pref:20,speed:0.9,avg:113,bio:'Costante: pedala, pedala e non si ferma mai.'},
      {id:'w_pierogi',n:'Pierogi',from:'Polonia',fl:'🇵🇱',e:5,dbl:0.94,pref:20,speed:1.28,avg:113,bio:'Ripieno di sorprese: non sai mai cosa ti aspetta.'},
      {id:'w_marmalade',n:'Marmalade',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.07,dbl:0.95,pref:20,speed:0.89,avg:113,bio:'Lento come la colazione della domenica, ma dolcissimo sui doppi.'},
      {id:'w_causeway',n:'Causeway',from:'Irlanda del Nord',fl:NIR,e:4.95,dbl:1.07,pref:20,speed:0.87,avg:112,bio:'Gradino dopo gradino, come le colonne di basalto.'},
      {id:'w_soda',n:'Soda Bread',from:'Irlanda',fl:'🇮🇪',e:5.09,dbl:0.93,pref:20,speed:1.33,avg:112,bio:'Semplice, genuino, sempre al suo posto.'},
      {id:'w_bagpipe',n:'Bagpipe',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',e:5.16,dbl:0.9,pref:20,speed:0.9,avg:112,bio:'Rumoroso e simpatico, il pubblico lo adora.'},
      {id:'w_roast',n:'Sunday Roast',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.83,dbl:0.86,pref:19,speed:1.26,avg:112,bio:'Gioca solo nel fine settimana, ma non lo dite agli avversari.'},
      {id:'w_teacup',n:'Teacup',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.08,dbl:0.98,pref:20,speed:1.18,avg:111,bio:'Mano delicata, mignolo alzato: ogni freccetta è una carezza.'},
      {id:'w_stroop',n:'Stroopwafel',from:'Paesi Bassi',fl:'🇳🇱',e:5.07,dbl:1.05,pref:20,speed:0.75,avg:111,bio:'Due strati di precisione con il caramello in mezzo.'},
      {id:'w_gouda',n:'Gouda',from:'Paesi Bassi',fl:'🇳🇱',e:5.35,dbl:0.82,pref:20,speed:1.27,avg:111,bio:'Stagionato al punto giusto: più passano gli anni, più è forte.'},
      {id:'w_plumber',n:'The Plumber',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.4,dbl:0.82,pref:20,speed:1.31,avg:111,bio:'Di giorno ripara tubi, la sera ripara ogni leg storta.'},
      {id:'w_lamp',n:'The Lamplighter',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:4.81,dbl:0.92,pref:19,speed:1.05,avg:111,bio:'Accende la serata con il primo 180 e non la spegne più.'},
      {id:'w_milkman',n:'The Milkman',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.05,dbl:1.06,pref:20,speed:1.23,avg:111,bio:'Si alza alle quattro da trent\'anni: la stanchezza non sa cosa sia.'},
      {id:'w_polder',n:'Polder',from:'Paesi Bassi',fl:'🇳🇱',e:5.41,dbl:0.81,pref:20,speed:0.88,avg:111,bio:'Piatto e regolare come la sua terra: mai un turno storto.'},
      {id:'w_boomerang',n:'Boomerang',from:'Australia',fl:'🇦🇺',e:5.3,dbl:0.91,pref:20,speed:0.92,avg:110,bio:'Perde una leg e torna più forte di prima.'},
      {id:'w_cab',n:'Black Cab',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.46,dbl:0.91,pref:20,speed:0.85,avg:110,bio:'Conosce ogni strada del bersaglio, anche le scorciatoie.'},
      {id:'w_pilsner',n:'Pilsner',from:'Repubblica Ceca',fl:'🇨🇿',e:5.5,dbl:0.87,pref:20,speed:1.13,avg:109,bio:'Fresco e limpido, con la schiuma giusta.'},
      {id:'w_toffee',n:'Toffee Apple',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.21,dbl:1.06,pref:20,speed:0.93,avg:109,bio:'Dolce fuori, durissimo dentro.'},
      {id:'w_forest',n:'Black Forest',from:'Germania',fl:'🇩🇪',e:5.39,dbl:0.97,pref:20,speed:0.93,avg:109,bio:'Scuro e silenzioso come i boschi da cui arriva.'},
      {id:'w_paella',n:'Paella',from:'Spagna',fl:'🇪🇸',e:5.51,dbl:0.9,pref:20,speed:0.88,avg:109,bio:'Ci mette il suo tempo, ma poi è pronta per tutti.'},
      {id:'w_bowler',n:'Bowler Hat',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.65,dbl:0.81,pref:20,speed:1.31,avg:109,bio:'Elegantissimo: non si toglie il cappello nemmeno per tirare.'},
      {id:'w_autobahn',n:'Autobahn',from:'Germania',fl:'🇩🇪',e:5.52,dbl:0.95,pref:20,speed:1.12,avg:109,bio:'Senza limiti di velocità: tira prima che tu ti sia girato.'},
      {id:'w_sweep',n:'Chimney Sweep',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.74,dbl:0.81,pref:20,speed:0.81,avg:108,bio:'Pulisce il 20 come una canna fumaria: niente resta in piedi.'},
      {id:'w_praline',n:'Praline',from:'Belgio',fl:'🇧🇪',e:5.52,dbl:0.95,pref:20,speed:1.2,avg:108,bio:'Un ripieno di doppi dentro un guscio di cioccolato.'},
      {id:'w_ceili',n:'Céilí',from:'Irlanda',fl:'🇮🇪',e:5.55,dbl:0.9,pref:20,speed:1.04,avg:108,bio:'Balla tra un turno e l\'altro: il pubblico impazzisce.'},
      {id:'w_phonebox',n:'Red Phonebox',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.52,dbl:1.01,pref:20,speed:0.71,avg:108,bio:'Sempre lì, al solito posto: non si sposta per nessuno.'},
      {id:'w_pigeon',n:'The Pigeon',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.5,dbl:0.94,pref:20,speed:1,avg:108,bio:'Gira per tutti i pub di Londra e in ognuno ha lasciato un record.'},
      {id:'w_strudel',n:'Strudel',from:'Austria',fl:'🇦🇹',e:5.37,dbl:0.98,pref:20,speed:0.74,avg:108,bio:'Strato dopo strato, avvolge l\'avversario.'},
      {id:'w_linen',n:'Linen',from:'Irlanda del Nord',fl:NIR,e:5.64,dbl:0.85,pref:20,speed:0.97,avg:108,bio:'Liscio e senza una piega: nessun errore di troppo.'},
      {id:'w_amber',n:'Amber',from:'Polonia',fl:'🇵🇱',e:5.7,dbl:0.8,pref:20,speed:0.92,avg:108,bio:'Caldo come l\'ambra del Baltico, duro come la pietra.'},
      {id:'w_crumpet',n:'Crumpet',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.38,dbl:1.04,pref:20,speed:1.03,avg:108,bio:'Burro e marmellata prima di ogni partita, guai a chi glieli tocca.'},
      {id:'w_waffle',n:'Waffle',from:'Belgio',fl:'🇧🇪',e:5.14,dbl:0.91,pref:19,speed:1.08,avg:108,bio:'A quadretti, ordinato, ogni freccetta nella sua casella.'},
      {id:'w_meatball',n:'Meatball',from:'Svezia',fl:'🇸🇪',e:5.7,dbl:0.82,pref:20,speed:1.31,avg:108,bio:'Rotondo, regolare, sempre uguale.'},
      {id:'w_lollipop',n:'Lollipop Man',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.7,dbl:0.85,pref:20,speed:1.08,avg:108,bio:'Fa attraversare le freccette una alla volta, con ordine.'},
      {id:'w_brass',n:'Brass Band',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.38,dbl:1.07,pref:20,speed:1.29,avg:108,bio:'Quando segna, il pubblico canta a tempo.'},
      {id:'w_brat',n:'Bratwurst',from:'Germania',fl:'🇩🇪',e:5.63,dbl:0.9,pref:20,speed:1.25,avg:108,bio:'Senape e triplo 20, la ricetta di famiglia.'},
      {id:'w_herring',n:'Herring',from:'Paesi Bassi',fl:'🇳🇱',e:5.78,dbl:0.81,pref:20,speed:1.11,avg:107,bio:'Si mangia l\'avversario in un boccone, alla olandese.'},
      {id:'w_allot',n:'Allotment',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.52,dbl:1.05,pref:20,speed:0.99,avg:107,bio:'Coltiva pomodori e doppi da 16 con la stessa pazienza.'},
      {id:'w_cepelinai',n:'Cepelinai',from:'Lituania',fl:'🇱🇹',e:5.56,dbl:0.99,pref:20,speed:1.06,avg:107,bio:'Pesante come i suoi canederli, e altrettanto sazio di vittorie.'},
      {id:'w_peat',n:'Peat Fire',from:'Irlanda',fl:'🇮🇪',e:5.87,dbl:0.87,pref:20,speed:1.05,avg:106,bio:'Brucia piano ma non si spegne mai.'},
      {id:'w_tuesday',n:'Rainy Tuesday',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.88,dbl:0.83,pref:20,speed:1.02,avg:106,bio:'Grigio e senza fretta, ma alla fine ti bagna.'},
      {id:'w_houseboat',n:'Houseboat',from:'Paesi Bassi',fl:'🇳🇱',e:5.78,dbl:0.85,pref:20,speed:1.22,avg:106,bio:'Vive su una barca e ha la mano ferma anche col mare mosso.'},
      {id:'w_tube',n:'Tube Driver',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.68,dbl:0.96,pref:20,speed:1.29,avg:106,bio:'Parte puntuale, si ferma solo al capolinea.'},
      {id:'w_scone',n:'Scone',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.62,dbl:0.99,pref:20,speed:0.77,avg:106,bio:'Morbido nei primi turni, croccante sulla chiusura.'},
      {id:'w_bingo',n:'Bingo Caller',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.8,dbl:0.91,pref:20,speed:1.09,avg:106,bio:'Chiama il numero prima di tirarlo. E spesso lo prende.'},
      {id:'w_haggis',n:'Haggis',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',e:5.56,dbl:1.06,pref:20,speed:0.99,avg:106,bio:'Nessuno sa cosa ci sia dentro, ma funziona.'},
      {id:'w_mist',n:'Highland Mist',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',e:5.77,dbl:0.88,pref:20,speed:1.03,avg:106,bio:'Arriva nella nebbia e quando si alza ha già vinto.'},
      {id:'w_kite',n:'Red Kite',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',e:5.73,dbl:1.01,pref:20,speed:0.97,avg:106,bio:'Volteggia sopra il bersaglio e piomba sul 20.'},
      {id:'w_pier',n:'The Pier',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.88,dbl:0.89,pref:20,speed:1.3,avg:106,bio:'Viene dal mare e porta il vento in pedana.'},
      {id:'w_kettle',n:'Kettle',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.71,dbl:0.99,pref:20,speed:0.82,avg:106,bio:'Ci mette un po\' a scaldarsi, poi fischia.'},
      {id:'w_yellow',n:'Double Yellow',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.8,dbl:0.98,pref:20,speed:0.95,avg:106,bio:'Sui doppi non si parcheggia: o lo prendi o vai via.'},
      {id:'w_harp',n:'Harp',from:'Irlanda',fl:'🇮🇪',e:5.78,dbl:0.95,pref:20,speed:1.28,avg:106,bio:'Ogni freccetta una corda pizzicata, sempre intonata.'},
      {id:'w_delft',n:'Delft Blue',from:'Paesi Bassi',fl:'🇳🇱',e:5.7,dbl:1,pref:20,speed:0.91,avg:105,bio:'Raffinato come una ceramica, ma non si rompe.'},
      {id:'w_porkpie',n:'Pork Pie',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6,dbl:0.8,pref:20,speed:0.84,avg:105,bio:'Robusto, semplice, sempre uguale.'},
      {id:'w_butler',n:'The Butler',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.76,dbl:0.96,pref:20,speed:1.34,avg:105,bio:'Serve le chiusure su un vassoio d\'argento.'},
      {id:'w_bitterbal',n:'Bitterbal',from:'Paesi Bassi',fl:'🇳🇱',e:5.67,dbl:1.04,pref:20,speed:1.03,avg:105,bio:'Piccolo, caldo, e scotta chi lo prende sotto gamba.'},
      {id:'w_balsam',n:'Black Balsam',from:'Lettonia',fl:'🇱🇻',e:5.46,dbl:0.91,pref:19,speed:1,avg:105,bio:'Forte e amaro per chi lo affronta.'},
      {id:'w_hagel',n:'Hagelslag',from:'Paesi Bassi',fl:'🇳🇱',e:6.08,dbl:0.84,pref:20,speed:0.72,avg:104,bio:'Una pioggia di freccette sul 20, come sulla colazione.'},
      {id:'w_seagull',n:'Seagull',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.78,dbl:1.03,pref:20,speed:0.81,avg:104,bio:'Ruba le leg agli altri quando meno se lo aspettano.'},
      {id:'w_dike',n:'Dike Keeper',from:'Paesi Bassi',fl:'🇳🇱',e:6.15,dbl:0.83,pref:20,speed:0.72,avg:104,bio:'Tiene la diga: da lui non passa nessuno.'},
      {id:'w_skater',n:'Speed Skater',from:'Paesi Bassi',fl:'🇳🇱',e:6.19,dbl:0.82,pref:20,speed:1.04,avg:104,bio:'Pattina sul bersaglio a tutta velocità.'},
      {id:'w_shortbread',n:'Shortbread',from:'Scozia',fl:'🏴󠁧󠁢󠁳󠁣󠁴󠁿',e:6.09,dbl:0.87,pref:20,speed:1.07,avg:104,bio:'Burroso e friabile, ma al doppio non si sbriciola.'},
      {id:'w_cuckoo',n:'Cuckoo Clock',from:'Germania',fl:'🇩🇪',e:5.62,dbl:0.89,pref:19,speed:0.78,avg:104,bio:'Preciso come un orologio della Foresta Nera.'},
      {id:'w_puppet',n:'The Puppeteer',from:'Repubblica Ceca',fl:'🇨🇿',e:6.01,dbl:0.93,pref:20,speed:1.28,avg:104,bio:'Muove le freccette come marionette appese a un filo.'},
      {id:'w_brew',n:'The Brewmaster',from:'Germania',fl:'🇩🇪',e:5.83,dbl:1.03,pref:20,speed:1.24,avg:104,bio:'Fa la birra per mestiere e le leg per passione.'},
      {id:'w_atomium',n:'Atomium',from:'Belgio',fl:'🇧🇪',e:5.82,dbl:1.06,pref:20,speed:0.8,avg:103,bio:'Nove sfere d\'acciaio, nove freccette perfette: almeno ci prova.'},
      {id:'w_mountie',n:'Mountie',from:'Canada',fl:'🇨🇦',e:5.52,dbl:1.01,pref:19,speed:0.92,avg:103,bio:'Arriva sempre dove deve arrivare.'},
      {id:'w_kooka',n:'Kookaburra',from:'Australia',fl:'🇦🇺',e:5.92,dbl:1.03,pref:20,speed:0.85,avg:103,bio:'Ride dopo ogni 180, e ne fa parecchi.'},
      {id:'w_waltz',n:'Waltz',from:'Austria',fl:'🇦🇹',e:6.17,dbl:0.89,pref:20,speed:1.27,avg:103,bio:'Un, due, tre: tre freccette a tempo di valzer.'},
      {id:'w_canalhouse',n:'Canal House',from:'Paesi Bassi',fl:'🇳🇱',e:5.98,dbl:1.03,pref:20,speed:1.05,avg:102,bio:'Stretto e alto come le case sui canali: guarda tutti dall\'alto.'},
      {id:'w_bonsai',n:'Bonsai',from:'Giappone',fl:'🇯🇵',e:5.92,dbl:1.04,pref:20,speed:1.32,avg:102,bio:'Pazienza infinita: pota ogni leg fino alla perfezione.'},
      {id:'w_bitter',n:'Pint of Bitter',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6.19,dbl:0.92,pref:20,speed:1.28,avg:102,bio:'Allenamento al pub, ogni sera, da sempre.'},
      {id:'w_conductor',n:'Bus Conductor',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6,dbl:1,pref:20,speed:1.29,avg:102,bio:'Biglietti, prego: chi non chiude scende alla prossima.'},
      {id:'w_jeepney',n:'Jeepney',from:'Filippine',fl:'🇵🇭',e:6.08,dbl:1.04,pref:20,speed:0.84,avg:102,bio:'Colorato, rumoroso e sempre pieno di energia.'},
      {id:'w_poutine',n:'Poutine',from:'Canada',fl:'🇨🇦',e:6.07,dbl:1.05,pref:20,speed:0.85,avg:101,bio:'Patatine, formaggio e un sacco di 100.'},
      {id:'w_pavlova',n:'Pavlova',from:'Nuova Zelanda',fl:'🇳🇿',e:6.21,dbl:0.99,pref:20,speed:0.92,avg:101,bio:'Leggera come una meringa, ma che dolce la chiusura.'},
      {id:'w_hedgehog',n:'Hedgehog',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6.24,dbl:1.01,pref:20,speed:0.89,avg:101,bio:'Piccolo e pieno di punte: difficile da prendere.'},
      {id:'w_bison',n:'Bison',from:'Polonia',fl:'🇵🇱',e:6.57,dbl:0.86,pref:20,speed:1.07,avg:101,bio:'Avanza a testa bassa e non si ferma.'},
      {id:'w_outback',n:'Outback',from:'Australia',fl:'🇦🇺',e:5.66,dbl:1.07,pref:19,speed:0.92,avg:101,bio:'Abituato al caldo: la pressione non lo tocca.'},
      {id:'w_saltydrop',n:'Salty Drop',from:'Paesi Bassi',fl:'🇳🇱',e:5.73,dbl:1.06,pref:19,speed:1.18,avg:101,bio:'Liquirizia salata: o lo ami o non lo sopporti.'},
      {id:'w_zeppelin',n:'Zeppelin',from:'Germania',fl:'🇩🇪',e:6.08,dbl:0.84,pref:19,speed:1.08,avg:101,bio:'Lento a decollare, poi vola sopra tutti.'},
      {id:'w_shinkansen',n:'Shinkansen',from:'Giappone',fl:'🇯🇵',e:6.07,dbl:1.04,pref:20,speed:1.12,avg:101,bio:'Puntuale al secondo e velocissimo.'},
      {id:'w_goulash',n:'Goulash',from:'Ungheria',fl:'🇭🇺',e:6.18,dbl:1.05,pref:20,speed:0.88,avg:100,bio:'Piccante: chi lo sottovaluta si brucia.'},
      {id:'w_slate',n:'Slate',from:'Galles',fl:'🏴󠁧󠁢󠁷󠁬󠁳󠁿',e:6.43,dbl:0.85,pref:20,speed:1.33,avg:100,bio:'Duro come l\'ardesia delle cave da cui viene.'},
      {id:'w_crystal',n:'Bohemian Crystal',from:'Repubblica Ceca',fl:'🇨🇿',e:6.53,dbl:0.83,pref:20,speed:0.79,avg:100,bio:'Trasparente e affilato come il vetro di Boemia.'},
      {id:'w_paperfold',n:'Origami',from:'Giappone',fl:'🇯🇵',e:6.29,dbl:0.99,pref:20,speed:1.29,avg:100,bio:'Piega ogni punteggio fino a farlo diventare una chiusura.'},
      {id:'w_vicar',n:'The Vicar',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:5.79,dbl:1.02,pref:19,speed:0.92,avg:100,bio:'Prega prima di ogni doppio. A volte funziona.'},
      {id:'w_route66',n:'Route 66',from:'Stati Uniti',fl:'🇺🇸',e:6.39,dbl:0.9,pref:20,speed:1.26,avg:100,bio:'Ha fatto tutta la strada da Chicago per essere qui.'},
      {id:'w_custard',n:'Custard',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6.52,dbl:0.84,pref:20,speed:1.26,avg:100,bio:'Morbido e caldo, ma non lasciatevi ingannare.'},
      {id:'w_vegemite',n:'Vegemite',from:'Australia',fl:'🇦🇺',e:6.06,dbl:1.08,pref:20,speed:1.1,avg:100,bio:'O lo ami o lo odi. Gli avversari lo odiano.'},
      {id:'w_lederhosen',n:'Lederhosen',from:'Germania',fl:'🇩🇪',e:6.28,dbl:0.97,pref:20,speed:0.94,avg:100,bio:'Gioca in calzoni di cuoio anche a dicembre.'},
      {id:'w_fika',n:'Fika',from:'Svezia',fl:'🇸🇪',e:6.53,dbl:0.89,pref:20,speed:0.75,avg:100,bio:'Pausa caffè tra un set e l\'altro, poi riparte.'},
      {id:'w_moose',n:'Moose',from:'Svezia',fl:'🇸🇪',e:6.5,dbl:0.89,pref:20,speed:0.84,avg:100,bio:'Grosso, tranquillo, ma non mettetevi sulla sua strada.'},
      {id:'w_dimsum',n:'Dim Sum',from:'Hong Kong',fl:'🇭🇰',e:6.35,dbl:0.94,pref:20,speed:1.3,avg:100,bio:'Tanti piccoli colpi, uno dopo l\'altro.'},
      {id:'w_dalahorse',n:'Dala Horse',from:'Svezia',fl:'🇸🇪',e:6.25,dbl:0.97,pref:20,speed:0.79,avg:100,bio:'Il cavallino rosso di legno: piccolo ma non si ferma mai.'},
      {id:'w_fado',n:'Fado',from:'Portogallo',fl:'🇵🇹',e:6.14,dbl:0.84,pref:19,speed:1.09,avg:100,bio:'Malinconico in pedana, felice quando chiude.'},
      {id:'w_pumpernickel',n:'Pumpernickel',from:'Germania',fl:'🇩🇪',e:5.83,dbl:0.99,pref:19,speed:1.01,avg:100,bio:'Scuro, compatto e difficile da mandare giù.'},
      {id:'w_fjord',n:'Fjord',from:'Norvegia',fl:'🇳🇴',e:6.28,dbl:1.02,pref:20,speed:1.31,avg:100,bio:'Profondo e calmo come le acque di casa.'},
      {id:'w_klompen',n:'Klompen',from:'Paesi Bassi',fl:'🇳🇱',e:6.01,dbl:0.97,pref:19,speed:1.09,avg:99,bio:'Zoccoli di legno ai piedi e passo pesante verso il doppio.'},
      {id:'w_morris',n:'Morris Dancer',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6.34,dbl:1.01,pref:20,speed:1.12,avg:99,bio:'Saltella in pedana tra un turno e l\'altro.'},
      {id:'w_rodeo',n:'Rodeo',from:'Stati Uniti',fl:'🇺🇸',e:6.71,dbl:0.84,pref:20,speed:0.8,avg:99,bio:'Resta in sella anche quando la leg scalcia.'},
      {id:'w_icefisher',n:'Ice Fisher',from:'Canada',fl:'🇨🇦',e:6.32,dbl:1.04,pref:20,speed:1.29,avg:99,bio:'Aspetta immobile per ore sul lago ghiacciato, poi colpisce.'},
      {id:'w_hotdog',n:'Hot Dog',from:'Stati Uniti',fl:'🇺🇸',e:6.5,dbl:0.95,pref:20,speed:1.13,avg:99,bio:'Gioca con la senape sulle dita: non chiedete.'},
      {id:'w_mango',n:'Mango',from:'Filippine',fl:'🇵🇭',e:6.6,dbl:0.92,pref:20,speed:0.91,avg:99,bio:'Dolcissimo quando è maturo: e adesso lo è.'},
      {id:'w_landlord',n:'The Landlord',from:'Inghilterra',fl:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',e:6.51,dbl:1.03,pref:20,speed:1.15,avg:99,bio:'Gestisce un pub: la pedana è casa sua.'},
      {id:'w_safari',n:'Safari',from:'Kenya',fl:'🇰🇪',e:6.35,dbl:1.07,pref:20,speed:0.98,avg:99,bio:'Dall\'Africa orientale con niente da perdere.'},
      {id:'w_starferry',n:'Star Ferry',from:'Hong Kong',fl:'🇭🇰',e:6.85,dbl:0.8,pref:20,speed:1.03,avg:98,bio:'Avanti e indietro senza sosta, sempre puntuale.'},
      {id:'w_chai',n:'Chai',from:'India',fl:'🇮🇳',e:6.67,dbl:0.92,pref:20,speed:0.72,avg:98,bio:'Speziato e bollente: si scalda turno dopo turno.'},
      {id:'w_milonga',n:'Tango',from:'Argentina',fl:'🇦🇷',e:6.87,dbl:0.87,pref:20,speed:1.06,avg:97,bio:'Passo dopo passo, con eleganza, fino al doppio.'},
      {id:'w_dumpling',n:'Dumpling',from:'Cina',fl:'🇨🇳',e:6.2,dbl:1.03,pref:19,speed:0.74,avg:97,bio:'Piccolo e pieno di sorprese.'},
      {id:'w_baklava',n:'Baklava',from:'Turchia',fl:'🇹🇷',e:6.68,dbl:1.02,pref:20,speed:0.74,avg:97,bio:'Strati sottilissimi di precisione e tanto miele.'},
      {id:'w_eggtart',n:'Egg Tart',from:'Macao',fl:'🇲🇴',e:6.58,dbl:1.05,pref:20,speed:0.71,avg:97,bio:'Il primo di Macao al Mondiale: dolce fuori, croccante dentro.'},
      {id:'w_protea',n:'Protea',from:'Sudafrica',fl:'🇿🇦',e:6.81,dbl:0.93,pref:20,speed:1.24,avg:96,bio:'Il fiore del Sudafrica: bello da vedere, duro da battere.'}
    ]
  };
  for(const o of ROSTER.reg) fitDart(o); // freccette adatte al loro stile (cpu.js)
  for(const o of [...ROSTER.naz,...ROSTER.mondo]){o.dart='laguna';o.sig=o.e/(1.2-.4*CAL_GRIP.laguna);fitDart(o)}
  const FIELD={naz:ROSTER.naz,mondo:ROSTER.mondo}; // partecipanti fissi: cambia solo il tabellone
  const ALL=[...OPP,...ROSTER.reg,...ROSTER.naz,...ROSTER.mondo];
  const own=new Set(ALL.slice(OPP.length).map(o=>o.id));
  /* turni per numero di giocatori: poche leg all'inizio, set (sempre a 3 leg) solo dove la partita è abbastanza lunga: in quelli a 2 leg
     chi non comincia vince appena 4 volte su 10. tb: set decisivo ai vantaggi, come al Mondiale vero */
  const fmt=(legs,sets,tb)=>sets>1?`al meglio di ${2*sets-1} set (set al meglio di ${2*legs-1} leg${tb?', l\'ultimo con 2 di vantaggio':''})`:`al meglio di ${2*legs-1} leg`;
  const RD=(n,sh,a,legs,sets=1,tb)=>({n,sh,a,legs,sets,tb,f:fmt(legs,sets,tb)});
  const ROUNDS={
    8:[RD('Quarti di finale','quarti','ai quarti',2),RD('Semifinale','semifinale','in semifinale',3),RD('Finale','finale','in finale',5)],
    16:[RD('Ottavi di finale','ottavi','agli ottavi',2),RD('Quarti di finale','quarti','ai quarti',3),RD('Semifinale','semifinale','in semifinale',4),RD('Finale','finale','in finale',3,2)],
    128:[RD('Primo turno','primo turno','al primo turno',2),RD('Secondo turno','secondo turno','al secondo turno',2),RD('Terzo turno','terzo turno','al terzo turno',3),
      RD('Ottavi di finale','ottavi','agli ottavi',4),RD('Quarti di finale','quarti','ai quarti',5),RD('Semifinale','semifinale','in semifinale',3,2,1),RD('Finale','finale','in finale',3,3,1)]
  };
  /* formati prima della v151 (set a 2 leg): li finisce chi aveva già un torneo in corso, e li ricorda il palmares */
  const ROUNDS1={8:[...ROUNDS[8].slice(0,2),RD('Finale','finale','in finale',2,2)],16:ROUNDS[16],
    128:[...ROUNDS[128].slice(0,4),RD('Quarti di finale','quarti','ai quarti',2,2),RD('Semifinale','semifinale','in semifinale',2,3),RD('Finale','finale','in finale',2,4)]};
  const rds=(n,fm)=>(fm?ROUNDS:ROUNDS1)[n]||(fm?ROUNDS:ROUNDS1)[8],rounds=t=>rds(t.draw.length,t.fm);
  const playIt=R=>'Gioca '+R.a.replace(/^al /,'il ').replace(/^agli /,'gli ').replace(/^ai /,'i ').replace(/^in /,'la ');
  const ME='me';
  const P=()=>Prof.get(SET.me);
  /* i personaggi del mondiale e del regionale sono cambiati: un torneo già iniziato continua con i nuovi, di forza simile */
  const OLD={w_faro:'w_roast',w_mulino:'w_marmalade',w_origami:'w_storm',w_tango:'w_locksmith',w_fiordo:'w_boomerang',w_canguro:'w_decker',
    w_ambra:'w_tulip',w_metronomo:'w_daffodil',w_postino:'w_lochness',w_orologiaio:'w_silent',w_trifoglio:'w_glacier',w_onda:'w_alien',
    r_mirko:'l_baciccia',r_lucia:'l_marinella',r_comm:'l_armatore',r_peppe:'l_ciccio',r_franca:'l_rosetta',r_gigi:'l_gianni',r_sardo:'l_faro',r_rocco:'l_tino',r_salvo:'l_comandante'}; // il regionale è diventato ligure
  function migrate(t){
    if(!t||!t.draw.some(id=>OLD[id])) return t;
    const m=id=>OLD[id]||id;
    t.draw=t.draw.map(m);for(const r of t.res) for(const x of r) x.w=m(x.w);
    Prof.save();return t;
  }
  const T=()=>migrate(P().tour||null);
  const lvl=t=>LEVELS.find(l=>l.id===t.lvl)||LEVELS[1];
  const opp=id=>ALL.find(o=>o.id===id);
  /* nomi del mondiale scelti dall'utente (Impostazioni → Personalizza il mondiale): solo su questo telefono */
  const cust=id=>(SET.wc||{})[id];
  const nameOf=id=>id===ME?SET.me:cust(id)?.n||opp(id).n;
  const flagOf=id=>id===ME?myFlag():okFlag(cust(id)?.fl)||opp(id).fl||'🇮🇹';
  // i personaggi del bar si adattano al livello del torneo; quelli dei tornei hanno già il loro
  const ai=(id,t)=>{const o=opp(id);return {...o,sig:+(o.sig*(own.has(id)?1:lvl(t).k)).toFixed(2)}};
  const aim=(id,t)=>{const o=ai(id,t);return o.sig*feel(dById(o.dart)).sm}; // mira con le sue freccette
  const stats=()=>{const p=P();return p.tours=p.tours||{played:0,won:0,finals:0,semis:0,pv:1}};

  /* chi gioca in ogni turno: la prima colonna è il sorteggio, le altre i vincitori */
  function field(t,r){
    let f=t.draw.slice();
    for(let i=0;i<r;i++) f=t.res[i].map(m=>m.w);
    return f;
  }
  function myMatch(t){
    if(t.out||t.done) return null;
    const f=field(t,t.round),i=f.indexOf(ME);
    return {r:t.round,i:i>>1,o:f[i^1]};
  }
  /* partite degli altri, leg per leg: vince più spesso chi ha la mira più ferma, e nelle partite lunghe la sorpresa è più rara */
  function sim(a,b,t,r){
    const R=rounds(t)[r],p=1/(1+Math.pow(aim(a,t)/aim(b,t),3.5)),leg=()=>Math.random()<p;
    const need=R.sets>1?R.sets:R.legs;let x=0,y=0;
    const set=()=>{const q=[{legs:0,sets:x},{legs:0,sets:y}];for(;;){const w=q[leg()?0:1];if(++w.legs>=legsNeed(R,q)) return w===q[0]}};
    while(x<need&&y<need) (R.sets>1?set():leg())?x++:y++;
    return {w:x>y?a:b,s:[x,y]};
  }
  const simRound=(t,r)=>{const f=field(t,r);t.res[r]=[];for(let i=0;i<f.length;i+=2) t.res[r].push(sim(f[i],f[i+1],t,r))};
  /* tabellone con teste di serie (un quarto dei partecipanti): i più forti non si incontrano subito,
     e dentro ogni fascia (1-2, 3-4, 5-8, 9-16, 17-32) il posto cambia a ogni torneo */
  function seeded(ids,size){
    let ord=[1,2];while(ord.length<size){const n=ord.length*2;ord=ord.flatMap(x=>[x,n+1-x])}
    const S=size/4,mix=a=>a.sort(()=>Math.random()-.5),sd=[];
    for(let a=0,b=2;a<S;a=b,b*=2) sd.push(...mix(ids.slice(a,Math.min(b,S))));
    const rest=mix([...ids.slice(S),ME]);
    return ord.map(k=>k<=S?sd[k-1]:rest.pop());
  }
  function create(level){
    const L=LEVELS.find(l=>l.id===level)||LEVELS[1],fix=FIELD[level],sd={};let draw;
    if(fix){
      const ids=fix.slice().sort((a,b)=>b.avg-a.avg).map(o=>o.id);
      draw=seeded(ids,L.size);ids.slice(0,L.size/4).forEach((id,i)=>sd[id]=i+1);
    }else{
      const pool=(ROSTER[level]||OPP).map(o=>o.id).sort(()=>Math.random()-.5).slice(0,L.size-1);
      draw=[ME,...pool].sort(()=>Math.random()-.5);
    }
    Susp.drop('tour');
    P().tour={lvl:level,fm:2,draw,sd,round:0,res:rds(draw.length,2).map(()=>[]),out:false,done:false,start:Date.now()};
    stats().played++;Prof.save();
  }
  /* fine di una tua partita: risultato, poi si completano gli altri incontri del turno
     (se sei fuori, il torneo va avanti senza di te fino al vincitore) */
  function onMatch(G){
    const t=T(),m=t&&myMatch(t);if(!m||G.cfg.tour?.r!==m.r) return null;
    const RS=rounds(t),last=RS.length-1,won=!G.P[G.winner].cpu,R=RS[m.r],me=G.P[0],op=G.P[1];
    const sc=R.sets>1?[me.sets,op.sets]:[me.legsTotal||0,op.legsTotal||0];
    const f=field(t,m.r),res=[];
    for(let i=0;i<f.length;i+=2){
      if(i>>1===m.i) res.push({w:won?ME:m.o,s:f[i]===ME?sc:[sc[1],sc[0]]});
      else res.push(sim(f[i],f[i+1],t,m.r));
    }
    t.res[m.r]=res;
    (t.my=t.my||[])[m.r]={pts:me.st.pts,td:me.st.td,t180:me.st.t180,co:me.st.hiCo}; // le tue cifre, per il riepilogo del torneo
    if(G.cfg.diff===0) t.ez=1;
    else if(won){ // imprese di torneo, per gli obiettivi
      if(t.lvl==='mondo'&&t.sd?.[m.o]===1) Ach.add(P(),'gigante');
      if(m.r===last&&t.lvl!=='bar'&&op.sets===R.sets-1&&op.legs>=R.legs-1) Ach.add(P(),'cinema');
    }
    if(m.r===last&&me.st.nine&&G.cfg.diff!==0) Ach.add(P(),'storia',me.st.nine); // vale anche se poi la finale si perde
    const st=stats(),out={round:m.r,won,lv:t.lvl,n:lvl(t).n,rn:R.n};
    if(!won){t.out=true;t.done=true;st.row=0;if(t.lvl!=='bar') st.rowUp=0;out.text='Eliminato '+R.a+'.';for(let r=m.r+1;r<=last;r++) simRound(t,r)}
    else if(m.r===last){t.done=true;t.champ=true;st.won++;out.champ=t.lvl;out.text='Hai vinto il '+lvl(t).n+'!';const k=recap(t);out.recap=expand(k);
      (st.list=st.list||[]).push({l:t.lvl,d:Date.now(),o:m.o,n:nameOf(m.o),s:sc,k,...(t.ez?{e:1}:{})}); // palmares, con il percorso (k). e: giocato anche con la mano ferma, non vale per gli obiettivi
      st.row=(st.row||0)+1;st.bestRow=Math.max(st.bestRow||0,st.row);
      if(t.lvl!=='bar'){st.rowUp=(st.rowUp||0)+1;st.bestRowUp=Math.max(st.bestRowUp||0,st.rowUp)} // il bar non conta per Bis
      const d=Prof.TOUR_DART[t.lvl];if(d&&G.cfg.diff!==0) Prof.unlock(d)} // con la mano ferma niente freccette
    else{t.round++;const n=myMatch(t);out.next=n;out.text='Passi '+RS[m.r+1].a+': ora tocca a '+nameOf(n.o)+'.'}
    if(won&&m.r===last-1) st.finals++;
    if(won&&m.r===last-2) st.semis++;
    if(out.champ) st.best=Math.max(st.best||0,BEST[t.lvl]||0);
    Prof.save();
    return out;
  }
  /* il percorso del torneo: avversari e punteggi turno per turno, più le tue cifre complessive. Si salva così, compatto, nel palmares */
  function recap(t){
    const p=[];
    for(let r=0;r<rounds(t).length&&t.res[r];r++){
      const f=field(t,r),i=f.indexOf(ME);if(i<0) break;
      const x=t.res[r][i>>1],o=f[i^1];
      p.push({o,n:nameOf(o),s:i%2?[x.s[1],x.s[0]]:x.s.slice()});
    }
    const my=(t.my||[]).filter(Boolean),sum=k=>my.reduce((a,x)=>a+(x[k]||0),0);
    return {q:t.draw.length,...(t.fm?{fm:t.fm}:{}),p,g:my.length,pts:sum('pts'),td:sum('td'),t180:sum('t180'),co:Math.max(0,...my.map(x=>x.co||0))};
  }
  /* dal formato salvato a quello da mostrare: nomi e bandiere sono quelli di adesso, come nel resto del palmares */
  function expand(k){
    const RS=rds(k.q,k.fm);
    return {path:k.p.map((x,r)=>({n:RS[r]?.n||'',o:opp(x.o)?nameOf(x.o):x.n,fl:opp(x.o)?flagOf(x.o):'',s:x.s,set:RS[r]?.sets>1})),
      n:k.g,all:k.g===k.p.length,avg:k.td?(k.pts/k.td*3).toFixed(1):'–',t180:k.t180,co:k.co,darts:k.td};
  }
  function cfgOf(t,m){
    const R=rounds(t)[m.r],o=opp(m.o);
    return {mode:'501',kind:'tour',tour:{r:m.r,sh:R.sh,ts:t.start},dout:true,legs:R.legs,sets:R.sets,...(R.tb?{tb:1}:{}),names:[SET.me,nameOf(m.o)],cpu:[false,true],darts:[Screens.myDart(),o.dart],flags:[null,flagOf(m.o)],ai:[null,ai(m.o,t)],diff:SET.diff??1};
  }
  function play(){
    const t=T(),m=t&&myMatch(t);if(!m) return;
    if(Susp.play(cfgOf(t,m))!=='new') return;
    const R=rounds(t)[m.r];
    toast(R.n,true,'contro '+nameOf(m.o)+' · tiro al centro per chi inizia'); // al posto di «Tiro al centro»
  }
  /* la partita (cfg) è quella del torneo in corso? */
  function isCur(c){const t=T(),m=t&&!t.done&&myMatch(t);return !!m&&Susp.same(cfgOf(t,m),c)}
  /* come è finito un torneo concluso */
  function fate(t){
    if(t.champ) return 'vinto';
    const RS=rounds(t);let r=0;
    while(r<RS.length-1&&t.res[r]?.some(m=>m.w===ME)) r++;
    return t.res[r]?.length&&field(t,r).includes(ME)?'eliminato '+RS[r].a:'ritirato';
  }
  /* ---------- finestra ---------- */
  let quitArm=0;
  /* precedenti con ogni avversario: vinte, perse, ultimo risultato. La prima volta si ricavano dallo storico delle partite.
     Se nel mondiale quel giocatore ha cambiato nome, è un altro: si riparte da zero */
  function book(P){
    if(P.vs&&P.vsa) return P.vs;
    const old=P.vs;P.vs=old||{};P.vsa=1; // vsa: ci sono anche punti e freccette, per la media (dalla v148)
    for(const r of P.hist||[]){
      const n=/^(.*) \(torneo\)$/.exec(r.vs||'')?.[1],o=n&&(ALL.find(o=>nameOf(o.id)===n)||ALL.find(o=>o.n===n));if(!o) continue;
      if(!old) put(P,o.id,r,n);else if(P.vs[o.id]?.n===n) sum(P.vs[o.id],r);
    }
    return P.vs;
  }
  const sum=(x,r)=>{x.p=(x.p||0)+(+r.pts||0);x.d=(x.d||0)+(+r.darts||0)};
  function put(P,id,r,n){
    let x=P.vs[id];if(!x||x.n!==n) x=P.vs[id]={n,w:0,l:0};
    r.w?x.w++:x.l++;x.r=r.w?1:0;x.s=r.s||null;x.t=r.tr||'';sum(x,r);
  }
  const addVs=(P,id,r)=>{book(P);put(P,id,r,nameOf(id))};
  /* tutti gli avversari dei tornei già incontrati, per il bilancio nel profilo */
  const balance=P=>Object.entries(book(P)).filter(([,x])=>x.w+x.l).map(([id,x])=>({...x,fl:opp(id)&&x.n===nameOf(id)?flagOf(id):''}));
  function precHTML(id){
    const x=book(P())[id];if(!x||x.n!==nameOf(id)) return '';
    return `<p class="prec">Precedenti: <b>${x.w}</b> ${x.w===1?'vinta':'vinte'}, <b>${x.l}</b> ${x.l===1?'persa':'perse'}<span>l'ultima ${x.r?'vinta':'persa'}${x.s?' '+x.s[0]+'–'+x.s[1]:''}${x.t?' · '+esc(x.t):''}</span></p>`;
  }
  /* paese e descrizione. Se l'hai rinominato, quella del personaggio non c'entra */
  function about(id){
    const o=opp(id),c=cust(id),from=!o.from?'':c?.fl||c?.n?(FLAGS.find(x=>x[0]===flagOf(id))||[,''])[1]:o.from,bio=c?.n?'':o.bio||'';
    return from||bio?`<p class="note">${from?'<b>'+esc(from)+(bio?'.':'')+'</b> ':''}${esc(bio)}</p>`:'';
  }
  /* scheda di un giocatore del tabellone: chi è, i vostri precedenti e il suo percorso nel torneo */
  function player(id){
    const t=T(),o=opp(id);if(!t||!o||!t.draw.includes(id)) return;
    const RS=rounds(t),L=[];let state='Ancora in gara';
    for(let r=0;r<RS.length;r++){
      const f=field(t,r),i=f.indexOf(id);if(i<0) break;
      const v=f[i^1],x=t.res[r]?.[i>>1],w=x&&x.w===id;
      L.push(`<div class="li"><span class="gr"><b>${RS[r].n}</b><span>${flagHTML(flagOf(v))}${esc(nameOf(v))}</span></span>`+(x?`<em class="${w?'win':'loss'}">${x.s[i&1]}–${x.s[i&1^1]}${RS[r].sets>1?' set':''}</em>`:`<em class="td">${t.done?'non giocata':'da giocare'}</em>`)+'</div>');
      if(!x){if(t.done) state='Torneo interrotto';break}
      if(!w){state='Fuori '+RS[r].a;break}
      if(r===RS.length-1) state='Ha vinto il torneo';
    }
    $('pcT').innerHTML=flagHTML(flagOf(id))+' '+esc(nameOf(id));
    $('pcBody').innerHTML=`<div class="pcf"><div><b>${o.avg}</b><span>media</span></div>${t.sd?.[id]?`<div><b>${t.sd[id]}</b><span>testa di serie</span></div>`:''}</div>${about(id)}`+
      `<h3>Tra voi</h3>${precHTML(id)||'<p class="note">Nessun precedente: non vi siete ancora incontrati.</p>'}`+
      `<h3>In questo torneo <em>${state}</em></h3><div class="lst">${L.join('')}</div>`;
    Screens.open('pcard');
  }
  function view(){
    const t=T(),run=t&&!t.done;
    $('tourNext').hidden=!run;
    $(run?'tourPal2':'tourPal').innerHTML=palmares();$(run?'tourPal':'tourPal2').innerHTML=''; // col torneo in corso prima la partita, poi il palmares
    if(!t||t.done){
      const last=t&&t.done?`<details class="achd"><summary>Ultimo torneo <em>${esc(lvl(t).n.replace('Torneo ',''))} · ${fate(t)}</em></summary>${bracket(t)}</details>`:'';
      $('tourBody').innerHTML=`<h3>Nuovo torneo</h3><p class="sub">Eliminazione diretta a 501: partite sempre più lunghe verso la finale. A set la finale nazionale e, al Mondiale, semifinale e finale.</p><div class="lst">${LEVELS.map(l=>`<button type="button" class="li" data-lv="${l.id}"><span class="gr"><b>${l.n}</b><span>${l.d}</span></span><em class="go">Inizia</em></button>`).join('')}</div>`+last;
      $('tourQuit').hidden=true;
    }else{
      const m=myMatch(t),R=rounds(t)[m.r];
      const o=opp(m.o),g=P().g;
      const side=(id,av,sub)=>`<div class="vsp${id===ME?' me':''}">${flagHTML(flagOf(id))}<b${/[^\s-]{12}/.test(nameOf(id))?' class="lng"':''}>${esc(nameOf(id))}</b><span class="av3">${av}</span><small>${sub}</small></div>`;
      $('tourVs').innerHTML=`<p class="vst"><b>${R.n}</b><span>${esc(lvl(t).n)} · ${R.f}</span></p><div class="vsr">`+
        side(ME,g.darts?(g.pts/g.darts*3).toFixed(0):'–','la tua media')+'<em aria-label="contro">vs</em>'+side(m.o,o.avg,'media'+(t.sd?.[m.o]?' · n. '+t.sd[m.o]:''))+'</div>'+precHTML(m.o);
      $('tourBio').innerHTML=about(m.o);
      $('tourBody').innerHTML=path(t,m.r)+news(t,m)+bracket(t,m.r);
      const c=cfgOf(t,m);$('tourPlay').textContent=Susp.live(c)?'Torna alla partita':Susp.peek(c)?playIt(R).replace(/^Gioca/,'Riprendi'):playIt(R);
      $('tourQuit').hidden=false;
    }
    disarm();
  }
  /* palmares: una coppa per livello (bar, regionale, nazionale, mondiale) e l'elenco dei tornei vinti */
  const CUP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5.5H4.2v1.6a3.4 3.4 0 0 0 3.6 3.4M17 5.5h2.8v1.6a3.4 3.4 0 0 1-3.6 3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 13.5v3.6" stroke="currentColor" stroke-width="2.2"/><rect x="7.8" y="17.4" width="8.4" height="3" rx="1.2" fill="currentColor"/></svg>';
  function palmares(){
    const st=stats(),L=st.list||[];
    const cups=LEVELS.map(l=>{const n=L.filter(x=>x.l===l.id).length;
      return `<div class="cup ${l.id}${n?'':' none'}">${CUP}<b>${n}</b><span>${esc(l.n.replace('Torneo ',''))}</span></div>`}).join('');
    const dt=d=>new Date(d).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'});
    const won=L.slice().reverse().map(x=>{const o=opp(x.o),nm=o?nameOf(x.o):x.n;
      const row=`<span class="gr"><b>${esc(LEVELS.find(l=>l.id===x.l)?.n||'Torneo')}</b><span>Finale contro ${o?flagHTML(flagOf(x.o)):''}${esc(nm)}</span></span><em>${x.s[0]}–${x.s[1]}<small>${dt(x.d)}</small></em>`;
      return x.k?.p?`<details class="won"><summary class="li">${row}</summary>${Screens.tourRecap(expand(x.k))}</details>`:`<div class="li">${row}</div>`}).join('');
    return `<h3>Palmares</h3><div class="cups">${cups}</div>`+
      `<p class="note">${st.played?`Tornei giocati: ${st.played} · finali: ${st.finals||0} · vinti: ${L.length}`:'Ancora nessun torneo giocato: il primo trofeo ti aspetta.'}</p>`+
      (L.length?`<details class="achd"><summary>Tornei vinti <em>${L.length}</em></summary>${L.some(x=>x.k)?'<p class="note">Tocca un torneo con la freccia per rivedere il percorso.</p>':''}<div class="lst">${won}</div></details>`:'');
  }
  /* tabellone: con 8 o 16 giocatori tutto; al Mondiale la tua partita in evidenza e gli altri incontri a scomparsa */
  /* i turni del torneo in fila: vinti con il punteggio, quello di adesso, quelli da giocare */
  const SH={'Primo turno':'1º turno','Secondo turno':'2º turno','Terzo turno':'3º turno'},shortR=(n,big)=>SH[n]||(big&&n==='Semifinale'?'Semi':n.replace(' di finale',''));
  function path(t,now){
    const RS=rounds(t),big=RS.length>4;
    return `<div class="path${big?' big':''}" role="list" aria-label="Il tuo percorso">`+RS.map((R,r)=>{
      const n=shortR(R.n,big),i=field(t,Math.min(r,now)).indexOf(ME),x=r<now&&t.res[r][i>>1],q=x&&[x.s[i&1],x.s[i&1^1]];
      const [c,b,a]=x?['ok',q.join('–'),`vinta ${q[0]} a ${q[1]}`]:r===now?['now','<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5l9 5.5-9 5.5z" fill="currentColor"/></svg>','da giocare adesso']:['',r===RS.length-1?CUP:'','da giocare'];
      return `<div role="listitem" class="${c}" aria-label="${R.n}: ${a}"><i>${b}</i>${n}</div>`}).join('')+'</div>';
  }
  /* le notizie del turno appena finito (la sorpresa più grossa, il più forte rimasto) e chi puoi trovare al prossimo.
     Al Mondiale contano le teste di serie, negli altri tornei le medie */
  function headlines(t,m){
    const big=t.draw.length>16,av=id=>+opp(id).avg||0,md=id=>` (media ${av(id)})`,RS=rounds(t),L=[],sd=id=>t.sd?.[id]||0,nm=id=>(big?flagHTML(flagOf(id)):'')+`<b>${esc(nameOf(id))}</b>`;
    if(m.r){
      const f=field(t,m.r-1),G=t.res[m.r-1].map((x,i)=>{const a=f[i*2],b=f[i*2+1],k=x.w===a?0:1;return {w:x.w,l:k?a:b,s:x.s[k]+'–'+x.s[1-k]}}).filter(g=>g.w!==ME&&g.l!==ME);
      if(!big){
        const up=G.filter(g=>av(g.l)-av(g.w)>=4).sort((a,b)=>av(b.l)-av(b.w)-av(a.l)+av(a.w))[0],top=G.slice().sort((a,b)=>av(b.w)-av(a.w))[0];
        if(up) L.push(`Sorpresa: ${nm(up.w)}${md(up.w)} elimina ${nm(up.l)}${md(up.l)} <span class="nb">${up.s}.</span>`);
        if(top&&top!==up&&RS[m.r+1]) L.push(`Tra gli altri il più forte rimasto è ${nm(top.w)}${md(top.w)}: passa <span class="nb">${top.s}.</span>`);
      }
      const up=big&&G.filter(g=>sd(g.l)&&(!sd(g.w)||sd(g.w)>sd(g.l))).sort((a,b)=>sd(a.l)-sd(b.l))[0]; // chi batte una testa di serie più alta
      const top=big&&G.filter(g=>sd(g.w)).sort((a,b)=>sd(a.w)-sd(b.w))[0];
      if(up) L.push(`Sorpresa: fuori il n. ${sd(up.l)} ${nm(up.l)}. Passa ${nm(up.w)} ${up.s}.`);
      if(top&&top!==up) L.push(sd(top.w)===1?`Il n. 1 ${nm(top.w)} passa ${top.s}.`:`Il più forte ancora in gara è il n. ${sd(top.w)} ${nm(top.w)}: passa ${top.s}.`);
    }
    const n=L.length,g=field(t,m.r),j=(m.i^1)*2,q=id=>nm(id)+(!big?md(id):sd(id)?` (n. ${sd(id)})`:'');
    if(RS[m.r+1]) L.push(`Se vinci, ${RS[m.r+1].a} trovi ${q(g[j])} o ${q(g[j+1])}.`);
    const from=m.r&&(RS[m.r-1].a==='in semifinale'?'dalle semifinali':RS[m.r-1].a.replace(/^a/,'da'));
    return {title:n?'Notizie '+from:'',ul:L.length?`<ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`:''};
  }
  function news(t,m){const h=headlines(t,m);return h.ul&&`<section class="tnw">${h.title?`<h3>${h.title}</h3>`:''}${h.ul}</section>`}
  /* «Prossima partita» dal riepilogo: prima le notizie del turno appena finito, se ce ne sono. Chiudendole si torna al riepilogo */
  function next(){
    const t=T(),m=t&&myMatch(t),h=m&&headlines(t,m);
    if(!h?.title){Screens.close('sum');return play()}
    $('tnT').textContent=h.title;$('tnBody').innerHTML=h.ul;
    $('tnPlay').innerHTML=`${playIt(rounds(t)[m.r])}<small>contro ${esc(nameOf(m.o))}</small>`;
    Screens.open('tnews');
  }
  /* now: turno in corso. Quello sta in alto, i turni già giocati sono chiusi in fondo, quelli da giocare li mostra il percorso */
  function bracket(t,now){
    const RS=rounds(t),big=t.draw.length>16;
    const sd=id=>t.sd?.[id]?`<small class="sd">${t.sd[id]}</small>`:'';
    const tm=(res,a,b)=>{const nm=(id,k)=>{const b=id!==ME;return `<${b?`button type="button" data-pl="${id}"`:'span'} class="tp${res&&res.w===id?' w':''}${b?'':' me'}"><span>${flagHTML(flagOf(id))}${esc(nameOf(id))}${sd(id)}</span>${res?' <em>'+res.s[k]+'</em>':''}</${b?'button':'span'}>`};
      return `<div class="tm">${nm(a,0)}${nm(b,1)}</div>`};
    const H=RS.map((R,r)=>{
      if(r>0&&!t.res[r-1]?.length) return '';
      const pl=field(t,r),rows=[];let mine='';
      for(let i=0;i<pl.length;i+=2){const x=tm(t.res[r][i>>1],pl[i],pl[i+1]);rows.push(x);if(pl[i]===ME||pl[i+1]===ME) mine=x}
      if(!big) return `<h3>${R.n}</h3><div class="tb">${rows.join('')}</div>`;
      return `<h3>${R.n}</h3>`+(mine?`<div class="tb">${mine}</div>`:'')+
        `<details class="achd sm tdet"><summary>${t.res[r].length?'Tutti i risultati':'Tutti gli incontri'} <em>${rows.length}</em></summary><div class="tb">${rows.join('')}</div></details>`;
    });
    if(now!=null) return H[now]+'<p class="note">Tocca un giocatore per vedere la sua scheda.</p>'+(now?`<details class="achd"><summary>Turni già giocati <em>${now}</em></summary>${H.slice(0,now).join('')}</details>`:'');
    return H.join('')+(t.done&&t.res[RS.length-1]?.length?`<p class="note">Vincitore: ${flagHTML(flagOf(t.res[RS.length-1][0].w))}<b>${esc(nameOf(t.res[RS.length-1][0].w))}</b></p>`:'');
  }
  function disarm(){clearTimeout(quitArm);quitArm=0;$('tourQuit').textContent='Ritirati'}
  function open(){view();Screens.open('tour');$('tour').querySelector('.sheet').scrollTop=0}
  $('tourBody').addEventListener('click',e=>{const q=e.target.closest('[data-pl]');if(q) return player(q.dataset.pl);const b=e.target.closest('[data-lv]');if(!b) return;create(b.dataset.lv);view()});
  $('tnPlay').addEventListener('click',()=>{Screens.close('tnews');Screens.close('sum');play()});
  $('tourPlay').addEventListener('click',()=>{Screens.close('tour');play()});
  $('tourQuit').addEventListener('click',()=>{
    if(!quitArm){$('tourQuit').textContent='Tocca ancora per ritirarti';quitArm=setTimeout(disarm,3000);return}
    Susp.drop('tour');const t=T();if(t){t.out=true;t.done=true;const st=stats();st.row=0;if(t.lvl!=='bar') st.rowUp=0;Prof.save()}
    if(S&&!S.done&&S.cfg.kind==='tour') App.defaultGame();
    view();
  });
  const status=()=>{const t=T(),m=t&&myMatch(t);return m?'In corso: '+rounds(t)[m.r].sh+' contro '+nameOf(m.o):'Dal bar al Mondiale, a eliminazione diretta'};
  /* ---------- personalizza il mondiale: nomi e bandiere scelti dall'utente, con esporta e importa ---------- */
  const W=()=>ROSTER.mondo;
  const cleanName=n=>String(n||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  const flagOpts=FLAGS.map(flagOpt).join('');
  function custom(){
    $('wcmList').innerHTML=W().map(o=>{const c=cust(o.id)||{};
      return `<div class="wcr" data-wr="${o.id}"><small>${flagHTML(o.fl)}${esc(o.n)} · media ${o.avg}</small><div class="wci">`+
        `<span class="tin wcg"><i></i><select data-wf="${o.id}" aria-label="Bandiera al posto di ${esc(o.n)}">${flagOpts}</select></span>`+
        `<input class="tin" data-wn="${o.id}" maxlength="40" autocomplete="off" spellcheck="false" placeholder="${esc(o.n)}" aria-label="Nome al posto di ${esc(o.n)}" value="${esc(c.n||'')}"></div></div>`}).join('');
    for(const o of W()){const s=$('wcmList').querySelector(`[data-wf="${o.id}"]`);s.value=okFlag(cust(o.id)?.fl)||o.fl;showFlag(s)}
    $('wcmMsg').textContent='';$('wcmCode').value='';$('wcmQ').value='';$('wcmOnly').setAttribute('aria-pressed','false');sift();
    Screens.close('settings');Screens.open('wcm');
  }
  // nella casella si vede solo la bandiera; il menu, trasparente lì sopra, si apre con i nomi dei paesi
  const showFlag=s=>{s.previousElementSibling.innerHTML=flagHTML(s.value)};
  /* ricerca (nome originale, nome scelto, paese) e filtro sui giocatori cambiati: le righe si nascondono soltanto, così «Salva» le legge tutte */
  function sift(){
    const q=key($('wcmQ').value),only=$('wcmOnly').getAttribute('aria-pressed')==='true',F=readForm();let n=0,ch=0;
    for(const o of W()){
      const x=F[o.id],nm=cleanName(x.n),mod=(nm&&nm!==o.n)||x.fl!==o.fl,land=(FLAGS.find(f=>f[0]===x.fl)||[])[1];
      const ok=(!only||mod)&&(!q||[o.n,nm,o.from,land].some(t=>t&&key(t).includes(q)));
      $('wcmList').querySelector(`[data-wr="${o.id}"]`).hidden=!ok;if(ok) n++;if(mod) ch++;
    }
    $('wcmOnly').textContent='Solo quelli cambiati'+(ch?` (${ch})`:'');
    $('wcmNone').hidden=n>0;$('wcmNone').textContent=n?'':only&&!ch?'Non hai ancora cambiato nessun giocatore.':'Nessun giocatore trovato.';
  }
  $('wcmQ').addEventListener('input',sift);
  $('wcmQ').addEventListener('keydown',e=>{if(e.key==='Enter') e.target.blur()});
  $('wcmOnly').addEventListener('click',()=>{const b=$('wcmOnly');b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');sift()});
  $('wcmList').addEventListener('change',e=>{if(e.target.matches('select')) showFlag(e.target)});
  /* salva solo ciò che è diverso dal personaggio originale */
  function setAll(list){
    const wc={};
    for(const o of W()){const x=list[o.id];if(!x) continue;
      const n=cleanName(x.n),fl=okFlag(x.fl);const e={};
      if(n&&n!==o.n) e.n=n;if(fl&&fl!==o.fl) e.fl=fl;
      if(e.n||e.fl) wc[o.id]=e;}
    SET.wc=wc;saveSet();return Object.keys(wc).length;
  }
  function readForm(){
    const list={};
    for(const o of W()) list[o.id]={n:$('wcmList').querySelector(`[data-wn="${o.id}"]`).value,fl:$('wcmList').querySelector(`[data-wf="${o.id}"]`).value};
    return list;
  }
  const b64=t=>btoa(String.fromCharCode(...new TextEncoder().encode(t)));
  const unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
  function exportCode(){
    setAll(readForm());
    const p=W().map(o=>{const c=cust(o.id);return c?[o.id.slice(2),c.n||'',c.fl||'']:null}).filter(Boolean);
    if(!p.length) return $('wcmMsg').textContent='Non hai ancora cambiato nessun nome: non c\'è niente da esportare.';
    const code='C180M'+b64(JSON.stringify({v:1,p}));
    $('wcmCode').value=code;
    const text='I miei nomi per il mondiale di Centottanta: in Opzioni → Personalizza il mondiale, incolla questo codice e tocca Importa.\n'+code;
    if(navigator.share) navigator.share({text}).catch(()=>{});
    else navigator.clipboard?.writeText(code).then(()=>toast('Codice copiato'),()=>{});
    $('wcmMsg').textContent='Ecco il codice con i tuoi nomi: mandalo a chi vuoi.';
  }
  function importCode(){
    const raw=$('wcmCode').value;let d=null;
    for(const t of [raw,raw.replace(/\s+/g,'')]){ // il codice può arrivare in mezzo a un messaggio, o spezzato su più righe
      const m=t.match(/C180M([A-Za-z0-9+/]+=*)/);if(!m) continue;
      try{d=JSON.parse(unb64(m[1]));break}catch(_){}
    }
    if(!d&&!/C180M/.test(raw)) return importList(raw);
    if(!d||d.v!==1||!Array.isArray(d.p)) return $('wcmMsg').textContent='Questo codice non va: controlla di averlo incollato tutto (inizia con C180M).';
    const list={};
    for(const x of d.p.slice(0,200)){if(!Array.isArray(x)) continue;const id='w_'+String(x[0]);if(W().some(o=>o.id===id)) list[id]={n:x[1],fl:x[2]}}
    const n=setAll(list);custom();
    $('wcmMsg').textContent=n?`Importati ${n} ${n===1?'nome':'nomi'}.`:'Nel codice non c\'erano nomi da importare.';
  }
  /* lista scritta a mano, una riga per giocatore: «The Comet = Nome 🇮🇹» oppure «The Comet = Nome (Italia)» */
  const key=t=>String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
  const FL_BY_LEN=[...FLAGS].sort((a,b)=>b[0].length-a[0].length);
  const ALIAS={nordirlanda:NIR,irlandadelnord:NIR,northernireland:NIR,ulster:NIR,inghilterra:FLAGS.find(x=>x[1]==='Inghilterra')[0],england:FLAGS.find(x=>x[1]==='Inghilterra')[0],
    scotland:FLAGS.find(x=>x[1]==='Scozia')[0],wales:FLAGS.find(x=>x[1]==='Galles')[0],olanda:FLAGS.find(x=>x[1]==='Paesi Bassi')[0],netherlands:FLAGS.find(x=>x[1]==='Paesi Bassi')[0],
    belgium:FLAGS.find(x=>x[1]==='Belgio')[0],germany:FLAGS.find(x=>x[1]==='Germania')[0],ireland:FLAGS.find(x=>x[1]==='Irlanda')[0],usa:FLAGS.find(x=>x[1]==='Stati Uniti')[0],
    uk:FLAGS.find(x=>x[1]==='Regno Unito')[0],granbretagna:FLAGS.find(x=>x[1]==='Regno Unito')[0]};
  const country=t=>{const k=key(t);return (FLAGS.find(([,cn])=>key(cn)===k)||[])[0]||ALIAS[k]||''};
  function importList(raw){
    const lines=raw.split(/\n/).map(l=>l.trim()).filter(Boolean);
    if(!lines.length) return $('wcmMsg').textContent='Incolla qui il codice o la lista dei nomi.';
    const cur={};for(const o of W()) cur[o.id]={n:cust(o.id)?.n||'',fl:cust(o.id)?.fl||''}; // si cambiano solo i giocatori nella lista
    let n=0;const bad=[],unk=[];
    for(const l of lines){
      const m=l.replace(/^[-•*\s]+|^\d+[.)]\s*/,'').match(/^(.+?)\s*(?:=|→|->|:)\s*(.*)$/);
      const left=m&&m[1].replace(/\s*\([^)]*\)\s*$/,''); // l'elenco completo ha «(Inghilterra, media 120)» dopo il nome
      const o=m&&W().find(o=>[key(o.n),key(o.n.replace(/^the\s+/i,''))].includes(key(left)));
      if(!o){bad.push(l.slice(0,30));continue}
      if(!m[2].trim()) continue; // riga lasciata vuota: resta com'è
      let name=m[2].trim(),fl='';
      const f=FL_BY_LEN.find(([e])=>name.endsWith(e));
      if(f){fl=f[0];name=name.slice(0,-f[0].length).trim()}
      else{const c=name.match(/[(,]\s*([^(),]+?)\s*\)?$/),k=c&&country(c[1]);
        if(k){fl=k;name=name.slice(0,c.index).trim()}
        else if(c&&c[0][0]==='('){unk.push(c[1]);name=name.slice(0,c.index).trim()}} // paese tra parentesi che non conosco: non finisce nel nome
      const f2=!fl&&FL_BY_LEN.find(([e])=>name.startsWith(e));if(f2){fl=f2[0];name=name.slice(f2[0].length).trim()}
      cur[o.id]={n:name||cur[o.id].n,fl:fl||cur[o.id].fl};n++;
    }
    if(n) setAll(cur);
    custom();
    $('wcmMsg').textContent=(n?`Cambiati ${n} ${n===1?'giocatore':'giocatori'}.`:'Non ho trovato nessun giocatore da cambiare.')+
      (bad.length?` Righe non riconosciute: ${bad.map(b=>'«'+b+'»').join(', ')}. Scrivi a sinistra il nome originale, come «The Comet = Nome».`:'')+
      (unk.length?` Paesi che non conosco: ${[...new Set(unk)].map(u=>'«'+u+'»').join(', ')} (lì è rimasta la bandiera di prima: scegli quella giusta dal menu).`:'');
    if(!n) $('wcmCode').value=raw;
  }
  $('wcmSave').addEventListener('click',()=>{const n=setAll(readForm());Screens.close('wcm');toast(n?'Nomi del mondiale salvati':'Mondiale con i nomi originali')});
  $('wcmReset').addEventListener('click',()=>{SET.wc={};saveSet();custom();$('wcmMsg').textContent='Tornati i nomi originali.'});
  $('wcmExp').addEventListener('click',exportCode);
  $('wcmImp').addEventListener('click',importCode);
  /* l'elenco da completare: tutti i personaggi in ordine di forza, con i nomi già scelti dopo l'uguale */
  $('wcmTpl').addEventListener('click',()=>{
    const t=W().slice().sort((a,b)=>b.avg-a.avg).map(o=>`${o.n} (${o.from}, media ${o.avg}) = ${cust(o.id)?.n||''}`).join('\n');
    $('wcmCode').value=t;
    navigator.clipboard?.writeText(t).then(()=>toast('Elenco copiato'),()=>{});
    $('wcmMsg').textContent='Ecco l\'elenco: completalo dopo l\'uguale (anche in un\'altra app), poi incollalo qui e tocca «Importa».';
  });

  const rsh=x=>x?.sh||ROUNDS[8][x?.r]?.sh||''; // nome del turno di una partita di torneo
  return {open,play,next,isCur,onMatch,status,stats,custom,rsh,LEVELS,ROSTER,CUP,shortR,addVs,balance};
})();
