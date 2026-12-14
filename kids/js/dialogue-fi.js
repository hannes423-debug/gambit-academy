/* ============================================================================
   FINNISH DIALOGUE — Pöllö-ope's lines.
   Only the owl speaks. The pieces never talk: the owl introduces them
   ("Tässä on torni! Se kulkee…"), so every line suits the owl's face and voice.
   Data only. Each line has a unique id so that a recorded voice file can be
   attached later (Dialogue.audioManifest[id] = 'fi/<id>.mp3') without
   changing anything else. Keep lines short: a child of 4–8 should be able to
   hear one in a breath.
   Expressions (all head-and-shoulders busts): neutral, explain (finger up), listen,
   happy, celebrate, giggle, wow, think, wink, sad (gentle "oops"), sleepy. ('teach' is the full-body owl.)
   ========================================================================== */
"use strict";
(function(){
  const L = (id, trigger, text, expression, extra) =>
    Object.assign({ id, trigger, text, expression: expression || 'explain' }, extra || {});
  const P = (piece, o) => Object.assign({ piece }, o || {});
  const R = (reason, o) => Object.assign({ reason }, o || {});

  Dialogue.register('fi', [
    /* ---------- greetings ---------- */
    L('welcome_1', 'welcome', 'Hei! Minä olen Pöllö-ope. Opitaan yhdessä shakkia!', 'celebrate', { priority: 4 }),
    L('welcome_2', 'welcome', 'Huhuu! Kiva nähdä sinua taas!', 'wink', { priority: 4 }),
    L('home_1', 'home', 'Mitä tehdään? Opitaanko uusi nappula vai pelataanko?', 'explain'),
    L('home_2', 'home', 'Valitse iso nappi, niin lähdetään!', 'happy'),
    L('game_start_1', 'game_start', 'Sinä olet valkoinen. Valkoinen aloittaa!', 'neutral', { priority: 3 }),
    L('game_start_2', 'game_start', 'Uusi peli! Sinä aloitat valkoisilla.', 'wink', { priority: 3 }),
    L('game_start_friend', 'game_start', 'Kaveripeli! Valkoinen aloittaa, sitten vuorotellen.', 'happy', { reason: 'friend', priority: 3 }),
    L('your_turn_1', 'your_turn', 'Sinun vuorosi!', 'neutral'),
    L('your_turn_white', 'your_turn', 'Valkoisen vuoro!', 'neutral', { reason: 'w' }),
    L('your_turn_black', 'your_turn', 'Mustan vuoro!', 'neutral', { reason: 'b' }),

    /* ---------- touching a piece: its name, and what it does ---------- */
    L('pawn_touched_1', 'piece_touched', 'Tämä on sotilas!', 'happy', P('p')),
    L('pawn_touched_2', 'piece_touched', 'Sotilas! Se kävelee eteenpäin.', 'explain', P('p')),
    L('knight_touched_1', 'piece_touched', 'Hei, tämä on ratsu!', 'happy', P('n')),
    L('knight_touched_2', 'piece_touched', 'Ratsu! Se hyppää L-kirjaimen muotoisesti.', 'explain', P('n')),
    L('bishop_touched_1', 'piece_touched', 'Tämä on lähetti!', 'happy', P('b')),
    L('bishop_touched_2', 'piece_touched', 'Lähetti! Se liukuu vinottain.', 'explain', P('b')),
    L('rook_touched_1', 'piece_touched', 'Tämä on torni!', 'happy', P('r')),
    L('rook_touched_2', 'piece_touched', 'Torni! Se kulkee suoraan.', 'explain', P('r')),
    L('queen_touched_1', 'piece_touched', 'Kuningatar! Laudan vahvin nappula.', 'wow', P('q')),
    L('queen_touched_2', 'piece_touched', 'Tämä on kuningatar!', 'happy', P('q')),
    L('king_touched_1', 'piece_touched', 'Kuningas! Pidä siitä hyvää huolta.', 'explain', P('k')),
    L('king_touched_2', 'piece_touched', 'Tämä on kuningas. Se on tärkein!', 'wow', P('k')),

    L('pawn_moves', 'piece_moves', 'Sotilas kulkee suoraan eteenpäin. Ensimmäisellä kerralla se voi mennä kaksi ruutua.', 'explain', P('p')),
    L('pawn_moves_capture', 'piece_moves', 'Sotilas syö vinottain, yhden ruudun eteenpäin.', 'explain', P('p', { reason: 'capture' })),
    L('knight_moves', 'piece_moves', 'Ratsu hyppää: kaksi ruutua suoraan ja yksi sivulle. Kuin L-kirjain!', 'explain', P('n')),
    L('bishop_moves', 'piece_moves', 'Lähetti liukuu vinottain niin pitkälle kuin pääsee.', 'explain', P('b')),
    L('rook_moves', 'piece_moves', 'Torni kulkee suoraan: ylös, alas ja sivuille.', 'explain', P('r')),
    L('queen_moves', 'piece_moves', 'Kuningatar kulkee suoraan ja vinottain, niin pitkälle kuin haluaa.', 'explain', P('q')),
    L('king_moves', 'piece_moves', 'Kuningas ottaa yhden askeleen mihin suuntaan tahansa.', 'explain', P('k')),

    L('opp_touched_p', 'opponent_touched', 'Tuo on vastustajan sotilas.', 'neutral', P('p')),
    L('opp_touched_n', 'opponent_touched', 'Tuo on vastustajan ratsu. Varo sen hyppyjä!', 'wow', P('n')),
    L('opp_touched_b', 'opponent_touched', 'Tuo on vastustajan lähetti.', 'neutral', P('b')),
    L('opp_touched_r', 'opponent_touched', 'Tuo on vastustajan torni.', 'neutral', P('r')),
    L('opp_touched_q', 'opponent_touched', 'Tuo on vastustajan kuningatar!', 'wow', P('q')),
    L('opp_touched_k', 'opponent_touched', 'Tuo on vastustajan kuningas.', 'neutral', P('k')),
    L('opp_touched_generic', 'opponent_touched', 'Tuo on vastustajan nappula. Siirrä omiasi!', 'wink'),
    L('not_your_turn_1', 'not_your_turn', 'Odota hetki, vastustaja miettii.', 'listen'),
    L('lesson_wrong_piece_1', 'lesson_wrong_piece', 'Nyt harjoitellaan tällä nappulalla!', 'wink'),

    /* ---------- moves ---------- */
    L('move_good_1', 'move_good', 'Hyvä siirto!', 'happy', { priority: 1 }),
    L('move_good_2', 'move_good', 'Hienosti!', 'happy', { priority: 1 }),
    L('move_good_3', 'move_good', 'Jes! Juuri noin.', 'giggle', { priority: 1 }),
    L('move_good_4', 'move_good', 'Mahtavaa!', 'celebrate', { priority: 1 }),
    L('move_explain_center', 'move_explain', 'Hyvä! Keskusta on tärkeä paikka.', 'explain', { reason: 'center', priority: 1 }),
    L('move_explain_develop', 'move_explain', 'Hienoa, sait nappulan liikkeelle!', 'happy', { reason: 'develop', priority: 1 }),
    L('move_explain_pawn2', 'move_explain', 'Sotilas hyppäsi kaksi ruutua. Se saa tehdä niin vain kerran!', 'explain', { reason: 'pawn2', priority: 2 }),
    L('capture_1', 'capture', 'Nam! Söit nappulan!', 'giggle', { priority: 2 }),
    L('capture_2', 'capture', 'Hienoa, nappula kiinni!', 'giggle', { priority: 2 }),
    L('capture_q', 'capture', 'Vau! Söit kuningattaren!', 'wow', P('q', { priority: 3 })),
    L('captured_by_opp_1', 'captured_by_opponent', 'Hups, vastustaja söi nappulasi. Ei haittaa, jatketaan!', 'sad', { priority: 2 }),
    L('captured_by_opp_2', 'captured_by_opponent', 'Oho! Nappula meni. Katsotaan, mitä nyt tehdään.', 'sad', { priority: 2 }),
    L('check_given_1', 'check_given', 'Shakki! Uhkaat vastustajan kuningasta!', 'wow', { priority: 4 }),
    L('check_received_1', 'check_received', 'Shakki! Kuninkaasi on vaarassa. Pelasta se!', 'wow', { priority: 5 }),
    L('check_received_2', 'check_received', 'Varo! Kuninkaasi on uhattuna. Etsitään turvallinen siirto.', 'wow', { priority: 5 }),
    L('checkmate_win_1', 'checkmate_win', 'Shakkimatti! Sinä voitit! Huhuu, hienoa!', 'celebrate', { priority: 5 }),
    L('checkmate_friend', 'checkmate_win', 'Shakkimatti! Peli on ohi. Hienoa peliä molemmat!', 'celebrate', { reason: 'friend', priority: 5 }),
    L('checkmate_loss_1', 'checkmate_loss', 'Matti. Tällä kertaa vastustaja voitti. Pelataanko uudestaan?', 'sad', { priority: 5 }),
    L('stalemate_1', 'stalemate', 'Patti! Kukaan ei voi siirtää, peli päättyi tasan.', 'think', { priority: 5 }),
    L('promotion_1', 'promotion', 'Vau! Sotilas pääsi perille ja muuttui kuningattareksi!', 'celebrate', { priority: 4 }),
    L('castle_1', 'castle', 'Linnoitus! Kuningas meni turvaan tornin taakse.', 'wow', { priority: 3 }),
    L('game_over_draw', 'game_over', 'Peli päättyi. Hyvää peliä!', 'happy', { priority: 4 }),

    /* ---------- illegal moves: say WHY, never scold ---------- */
    L('ill_blocked_own', 'illegal', 'Tuossa on oma nappulasi tiellä!', 'think', R('blocked_own', { priority: 3 })),
    L('ill_blocked_opp', 'illegal', 'Vastustajan nappula on tiellä. Sen yli ei voi hypätä.', 'think', R('blocked_opp', { priority: 3 })),
    L('ill_own_piece', 'illegal', 'Siinä ruudussa on jo oma nappulasi.', 'think', R('own_piece', { priority: 3 })),
    L('ill_knight', 'illegal', 'Ratsu liikkuu L-kirjaimen muotoisesti!', 'explain', R('knight_shape', { priority: 3 })),
    L('ill_bishop', 'illegal', 'Lähetti kulkee vain vinottain!', 'explain', R('bishop_diagonal', { priority: 3 })),
    L('ill_rook', 'illegal', 'Torni kulkee vain suoraan!', 'explain', R('rook_straight', { priority: 3 })),
    L('ill_queen', 'illegal', 'Kuningatar kulkee suoraan tai vinottain, ei mutkitellen.', 'explain', R('queen_lines', { priority: 3 })),
    L('ill_king_far', 'illegal', 'Kuningas ottaa vain yhden askeleen kerrallaan.', 'explain', R('king_too_far', { priority: 3 })),
    L('ill_pawn_back', 'illegal', 'Sotilas ei koskaan peräänny. Se kulkee vain eteenpäin!', 'explain', R('pawn_backwards', { priority: 3 })),
    L('ill_pawn_side', 'illegal', 'Sotilas ei kulje sivuttain. Vain eteenpäin!', 'explain', R('pawn_sideways', { priority: 3 })),
    L('ill_pawn_double', 'illegal', 'Kaksi ruutua saa hypätä vain sotilaan ensimmäisellä siirrolla.', 'explain', R('pawn_double_not_start', { priority: 3 })),
    L('ill_pawn_far', 'illegal', 'Sotilas kulkee yhden ruudun kerrallaan.', 'explain', R('pawn_too_far', { priority: 3 })),
    L('ill_pawn_blocked', 'illegal', 'Sotilaan edessä on nappula. Suoraan se ei voi syödä.', 'think', R('pawn_blocked', { priority: 3 })),
    L('ill_pawn_diag', 'illegal', 'Sotilas menee vinoon vain syödessään.', 'explain', R('pawn_capture_empty', { priority: 3 })),
    L('ill_king_attacked', 'illegal', 'Et voi siirtää kuningasta uhattuun ruutuun!', 'wow', R('king_attacked_square', { priority: 4 })),
    L('ill_pinned', 'illegal', 'Varo! Kuninkaasi jäisi vaaraan!', 'wow', R('pinned', { priority: 4 })),
    L('ill_in_check', 'illegal', 'Kuninkaasi on shakissa! Pelasta ensin kuningas.', 'wow', R('in_check', { priority: 4 })),
    L('ill_castle_rights', 'illegal', 'Linnoitus ei enää käy, koska kuningas tai torni on jo liikkunut.', 'think', R('castle_no_rights', { priority: 3 })),
    L('ill_castle_blocked', 'illegal', 'Linnoitukseen tarvitaan tyhjät ruudut kuninkaan ja tornin väliin.', 'think', R('castle_blocked', { priority: 3 })),
    L('ill_castle_check', 'illegal', 'Shakissa ei saa linnoittautua.', 'think', R('castle_in_check', { priority: 3 })),
    L('ill_castle_through', 'illegal', 'Kuningas ei saa kulkea uhatun ruudun yli.', 'think', R('castle_through_attack', { priority: 3 })),
    L('ill_generic', 'illegal', 'Tuonne ei pääse. Katso vihreitä pisteitä!', 'wink', { priority: 2 }),

    /* ---------- a piece that cannot move at all ---------- */
    L('stuck_blocked', 'stuck', 'Tämä nappula on jumissa: muut nappulat ovat tiellä. Kokeile toista!', 'think', R('blocked')),
    L('stuck_pawn', 'stuck', 'Sotilaan edessä on nappula, joten se ei pääse nyt liikkumaan.', 'think', R('pawn_blocked')),
    L('stuck_own', 'stuck', 'Omat nappulat ovat tiellä. Valitse toinen nappula!', 'think', R('own_piece')),
    L('stuck_pinned', 'stuck', 'Jos tämä liikkuisi, kuninkaasi jäisi vaaraan. Se ei siksi voi liikkua.', 'wow', R('pinned', { priority: 3 })),
    L('stuck_check', 'stuck', 'Kuninkaasi on shakissa, eikä tämä nappula voi auttaa. Kokeile toista!', 'wow', R('in_check', { priority: 3 })),
    L('stuck_king', 'stuck', 'Kuninkaan kaikki ruudut ovat uhattuja tai täynnä.', 'think', R('king_attacked_square')),
    L('stuck_generic', 'stuck', 'Tämä nappula ei pääse nyt liikkumaan. Kokeile toista!', 'think'),

    /* ---------- the hint button ---------- */
    L('hint_select_1', 'hint_select', 'Valitse ensin jokin oma nappulasi! Hohtavat nappulat pääsevät liikkumaan.', 'explain', { priority: 3 }),
    L('hint_select_2', 'hint_select', 'Nämä hohtavat nappulat voivat liikkua. Kosketa yhtä!', 'wink', { priority: 3 }),
    L('hint_select_check', 'hint_select', 'Kuningas on shakissa! Vain hohtavat nappulat voivat pelastaa sen.', 'wow', { reason: 'check', priority: 4 }),
    L('hint_selected_1', 'hint_selected', 'Vihreät pisteet näyttävät, minne {name} pääsee. Kosketa yhtä!', 'explain', { priority: 3 }),
    L('hint_selected_capture', 'hint_selected', 'Renkaassa oleva nappula voidaan syödä!', 'wow', { reason: 'capture', priority: 3 }),
    L('hint_illegal_1', 'hint_illegal', 'Punaiset ruudut näyttävät, minne ei pääse. Katso miksi!', 'think', { priority: 3 }),
    L('hint_demo_1', 'hint_demo', 'Katso, näin se voisi liikkua!', 'explain', { priority: 3 }),

    /* ---------- inactivity ---------- */
    L('idle_none_1', 'idle_none', 'Mietitkö? Kosketa jotain omaa nappulaasi!', 'listen'),
    L('idle_none_2', 'idle_none', 'Paina vilkkuvaa vinkkinappia, niin näytän, mitkä nappulat voivat liikkua!', 'wink'),
    L('idle_none_3', 'idle_none', 'Ei kiirettä! Kun olet valmis, valitse nappula.', 'sleepy'),
    L('idle_sel_p', 'idle_selected', 'Muistatko, miten sotilas liikkuu? Paina vilkkuvaa vinkkinappia!', 'think', P('p')),
    L('idle_sel_n', 'idle_selected', 'Muistatko, miten ratsu liikkuikaan? Paina vilkkuvaa vinkkinappia, niin näet sallitut liikkeet!', 'think', P('n')),
    L('idle_sel_b', 'idle_selected', 'Lähetti liukuu vinottain. Vinkkinappi näyttää reitit!', 'think', P('b')),
    L('idle_sel_r', 'idle_selected', 'Torni kulkee suoraan. Kosketa vihreää pistettä!', 'think', P('r')),
    L('idle_sel_q', 'idle_selected', 'Kuningatar pääsee moneen paikkaan. Valitse yksi vihreistä pisteistä!', 'think', P('q')),
    L('idle_sel_k', 'idle_selected', 'Kuningas ottaa yhden askeleen. Minne se menisi?', 'think', P('k')),
    L('idle_after_illegal_1', 'idle_after_illegal', 'Ei haittaa! Kokeillaan uudestaan. Vinkkinappi auttaa.', 'sad'),

    /* ---------- lessons: generic reactions ---------- */
    L('star_1', 'star_collected', 'Tähti!', 'happy', { priority: 1 }),
    L('star_2', 'star_collected', 'Jee, tähti kerätty!', 'giggle', { priority: 1 }),
    L('star_3', 'star_collected', 'Hienoa! Seuraava tähti!', 'wink', { priority: 1 }),
    L('stars_done_1', 'stars_done', 'Kaikki tähdet kerätty! Mahtavaa!', 'celebrate', { priority: 4 }),
    L('stars_done_2', 'stars_done', 'Huhuu! Teit sen!', 'celebrate', { priority: 4 }),
    L('test_help_1', 'test_help', 'Autetaan vähän! Katso pisteitä: niihin nappula voi mennä.', 'explain', { priority: 4 }),
    L('test_help_2', 'test_help', 'Ei haittaa! Näytän, minne nappula pääsee.', 'explain', { priority: 4 }),
    L('test_done_1', 'test_done', 'Osasit kokeen ihan itse! Kolmas tähti on sinun!', 'celebrate', { priority: 5 }),
    L('test_done_help', 'test_done', 'Koe tehty! Ensi kerralla osaat sen ehkä ihan itse.', 'happy', { priority: 5, reason: 'help' }),
    L('test_idle_1', 'test_idle', 'Mieti rauhassa. Miten tämä nappula liikkuu?', 'think'),
    L('test_idle_2', 'test_idle', 'Kokeile vain! Jos siirto ei käy, kerron miksi.', 'listen'),
    L('tap_right_1', 'tap_right', 'Oikein!', 'happy', { priority: 1 }),
    L('tap_right_2', 'tap_right', 'Jes!', 'giggle', { priority: 1 }),
    L('tap_wrong_1', 'tap_wrong', 'Melkein! Kokeile toista.', 'sad', { priority: 2 }),
    L('lesson_done_1', 'lesson_done', 'Oppitunti valmis! Sait tähtiä ja uuden tarran!', 'celebrate', { priority: 5 }),
    L('sticker_1', 'sticker', 'Uusi tarra tarrakirjaan!', 'celebrate', { priority: 4 }),

    /* ---------- LESSON 1: the board ---------- */
    L('l1_intro', 'lesson', 'Tämä on shakkilauta. Sillä pelataan!', 'explain', { priority: 5 }),
    L('l1_squares', 'lesson', 'Laudalla on paljon ruutuja: vaaleita ja tummia, vuorotellen.', 'explain', { priority: 5 }),
    L('l1_tap_light', 'lesson', 'Kosketa kolmea vaaleaa ruutua!', 'explain', { priority: 5 }),
    L('l1_tap_light_done', 'lesson', 'Hienoa! Ne olivat vaaleita ruutuja.', 'happy', { priority: 5 }),
    L('l1_tap_dark', 'lesson', 'Nyt kosketa kolmea tummaa ruutua!', 'explain', { priority: 5 }),
    L('l1_tap_dark_done', 'lesson', 'Oikein! Tummat ruudut löytyivät.', 'happy', { priority: 5 }),
    L('l1_setup', 'lesson', 'Katso! Nappulat menevät paikoilleen. Valkoiset alas, mustat ylös.', 'wow', { priority: 5 }),
    L('l1_kings', 'lesson', 'Etsi molemmat kuninkaat! Kuninkaan kruunussa on risti.', 'explain', { priority: 5 }),
    L('l1_kings_done', 'lesson', 'Löysit kuninkaat! Ne ovat pelin tärkeimmät nappulat.', 'celebrate', { priority: 5 }),

    /* ---------- LESSON 2: the pawn ---------- */
    L('l2_meet', 'lesson', 'Tässä on sotilas! Se kävelee aina eteenpäin, ei koskaan taaksepäin.', 'happy', { priority: 5 }),
    L('l2_demo', 'lesson', 'Ensimmäisellä siirrolla sotilas voi hypätä kaksi ruutua. Sen jälkeen yhden kerrallaan.', 'explain', { priority: 5 }),
    L('l2_try', 'lesson', 'Nyt sinä! Vie sotilas tähtien luo.', 'explain', { priority: 5 }),
    L('l2_capture_demo', 'lesson', 'Sotilas syö vinottain: yksi ruutu eteenpäin ja sivulle.', 'explain', { priority: 5 }),
    L('l2_capture_try', 'lesson', 'Syö tähdillä merkityt nappulat! Suoraan edessä oleva on tiellä.', 'explain', { priority: 5 }),

    /* ---------- LESSON 3: the rook ---------- */
    L('l3_meet', 'lesson', 'Tässä on torni! Se kulkee suoraan: ylös, alas ja sivuille.', 'happy', { priority: 5 }),
    L('l3_demo', 'lesson', 'Torni voi liukua pitkän matkan yhdellä siirrolla.', 'explain', { priority: 5 }),
    L('l3_try', 'lesson', 'Kerää tähdet tornilla!', 'explain', { priority: 5 }),
    L('l3_blocked', 'lesson', 'Torni ei voi hypätä. Jos oma nappula on tiellä, matka pysähtyy. Kerää tähdet!', 'think', { priority: 5 }),
    L('l3_capture', 'lesson', 'Torni syö samalla tavalla kuin kulkee. Syö kaikki tähtinappulat!', 'explain', { priority: 5 }),

    /* ---------- LESSON 4: the bishop ---------- */
    L('l4_meet', 'lesson', 'Tässä on lähetti. Se liukuu vinottain, kuin liukumäessä!', 'happy', { priority: 5 }),
    L('l4_demo', 'lesson', 'Huomaa: lähetti pysyy aina samanvärisillä ruuduilla.', 'explain', { priority: 5 }),
    L('l4_try', 'lesson', 'Kerää tähdet lähetillä!', 'explain', { priority: 5 }),
    L('l4_blocked', 'lesson', 'Oma sotilas on yhdellä reitillä tiellä. Löydätkö toisen reitin?', 'think', { priority: 5 }),
    L('l4_capture', 'lesson', 'Syö tähtinappulat lähetillä!', 'explain', { priority: 5 }),

    /* ---------- LESSON 5: the knight ---------- */
    L('l5_meet', 'lesson', 'Tässä on ratsu! Se hyppää kuin hevonen: kaksi suoraan ja yksi sivulle.', 'happy', { priority: 5 }),
    L('l5_demo', 'lesson', 'Katso: hyppy on L-kirjaimen muotoinen.', 'explain', { priority: 5 }),
    L('l5_try', 'lesson', 'Kerää tähdet ratsulla!', 'explain', { priority: 5 }),
    L('l5_jump', 'lesson', 'Ratsu on ainoa, joka osaa hypätä muiden nappuloiden yli!', 'wow', { priority: 5 }),
    L('l5_capture', 'lesson', 'Ratsu syö sinne, minne se hyppää. Syö tähtinappulat!', 'explain', { priority: 5 }),

    /* ---------- LESSON 6: the queen ---------- */
    L('l6_meet', 'lesson', 'Tässä on kuningatar, laudan vahvin nappula! Se kulkee suoraan ja vinottain.', 'happy', { priority: 5 }),
    L('l6_demo', 'lesson', 'Kuningatar on kuin torni ja lähetti yhdessä.', 'explain', { priority: 5 }),
    L('l6_try', 'lesson', 'Kerää tähdet kuningattarella!', 'explain', { priority: 5 }),
    L('l6_capture', 'lesson', 'Syö kaikki tähtinappulat!', 'explain', { priority: 5 }),

    /* ---------- LESSON 7: the king ---------- */
    L('l7_meet', 'lesson', 'Tässä on kuningas, pelin tärkein nappula. Se ottaa yhden askeleen kerrallaan.', 'happy', { priority: 5 }),
    L('l7_demo', 'lesson', 'Kuningas voi astua mihin suuntaan tahansa, mutta vain yhden ruudun.', 'explain', { priority: 5 }),
    L('l7_try', 'lesson', 'Vie kuningas tähtien luo!', 'explain', { priority: 5 }),
    L('l7_danger', 'lesson', 'Kuningas ei saa mennä ruutuun, jota vastustaja uhkaa. Musta torni vartioi omaa linjaansa!', 'wow', { priority: 5 }),
    L('l7_capture', 'lesson', 'Kuningaskin voi syödä, jos ruutu on turvallinen. Kokeile!', 'explain', { priority: 5 }),
    L('l2_test', 'lesson', 'Koe! Nyt en näytä pisteitä. Muistatko, miten sotilas liikkuu ja syö?', 'teach', { priority: 5 }),
    L('l3_test', 'lesson', 'Koe! Kerää tähdet tornilla. Pisteitä ei näytetä, mutta sinä osaat!', 'teach', { priority: 5 }),
    L('l4_test', 'lesson', 'Koe! Lähetti kulkee vinottain. Löydätkö tien tähtien luo ilman pisteitä?', 'teach', { priority: 5 }),
    L('l5_test', 'lesson', 'Koe! Ratsu hyppää L-kirjaimen muotoisesti. Kerää tähdet ilman pisteitä!', 'teach', { priority: 5 }),
    L('l6_test', 'lesson', 'Koe! Kuningatar liikkuu suoraan ja vinottain. Kerää tähdet ilman pisteitä!', 'teach', { priority: 5 }),
    L('l7_test', 'lesson', 'Koe! Vie kuningas tähtien luo, mutta varo ruutuja, joita vastustaja uhkaa!', 'teach', { priority: 5 })
  ]);
})();
