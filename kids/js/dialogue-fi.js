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
    L('welcome_1', 'welcome', 'Hei! Minä olen Pöllö-ope! Huhuu! Tervetuloa oppimaan shakkia kanssani!', 'celebrate', { priority: 4 }),
    L('welcome_2', 'welcome', 'Huhuu! Siellähän sinä olet! Onpa mukava nähdä sinua taas!', 'wink', { priority: 4 }),
    L('home_1', 'home', 'Mitäs tänään tehtäisiin? Opetellaanko uusi nappula vai pelataanko pieni peli?', 'explain'),
    L('home_2', 'home', 'Valitse vain iso nappi, niin päästään seikkailuun!', 'happy'),
    L('game_start_1', 'game_start', 'Sinä pelaat valkoisilla! Ja tiedätkö mitä? Valkoinen aloittaa aina!', 'neutral', { priority: 3 }),
    L('game_start_2', 'game_start', 'Uusi peli alkaa! Sinä saat aloittaa valkoisilla!', 'wink', { priority: 3 }),
    L('game_start_friend', 'game_start', 'Kaveripeli! Nyt pelataan yhdessä. Valkoinen aloittaa, ja sitten vuorotellaan!', 'happy', { reason: 'friend', priority: 3 }),
    L('your_turn_1', 'your_turn', 'Sinun vuorosi! Mietitäänpä hyvä siirto.', 'neutral'),
    L('your_turn_white', 'your_turn', 'Valkoisen vuoro.', 'neutral', { reason: 'w' }),
    L('your_turn_black', 'your_turn', 'Mustan vuoro.', 'neutral', { reason: 'b' }),

    /* ---------- touching a piece: its name, and what it does ---------- */
    L('pawn_touched_1', 'piece_touched', 'Tämä on sotilas! Pieni mutta tärkeä nappula!', 'happy', P('p')),
    L('pawn_touched_2', 'piece_touched', 'Sotilas! Se kävelee eteenpäin, askel kerrallaan.', 'explain', P('p')),
    L('knight_touched_1', 'piece_touched', 'Hei! Tämä on ratsu! Se on melkoinen hyppymestari!', 'happy', P('n')),
    L('knight_touched_2', 'piece_touched', 'Ratsu! Se hyppää L-kirjaimen muotoisesti. Hups vaan!', 'explain', P('n')),
    L('bishop_touched_1', 'piece_touched', 'Tämä on lähetti! Se tykkää kulkea vinoja teitä.', 'happy', P('b')),
    L('bishop_touched_2', 'piece_touched', 'Lähetti! Se liukuu vinottain pitkin lautaa.', 'explain', P('b')),
    L('rook_touched_1', 'piece_touched', 'Tämä on torni! Se on vahva ja vakaa.', 'happy', P('r')),
    L('rook_touched_2', 'piece_touched', 'Torni! Se kulkee suoraan, aivan kuin juna raiteillaan!', 'explain', P('r')),
    L('queen_touched_1', 'piece_touched', 'Vau! Tässä on kuningatar! Hän on laudan vahvin nappula!', 'wow', P('q')),
    L('queen_touched_2', 'piece_touched', 'Tämä on kuningatar. Hän osaa kulkea melkein joka suuntaan!', 'happy', P('q')),
    L('king_touched_1', 'piece_touched', 'Tässä on kuningas. Hänestä täytyy pitää erityisen hyvää huolta!', 'explain', P('k')),
    L('king_touched_2', 'piece_touched', 'Kuningas! Hän on koko pelin tärkein nappula.', 'wow', P('k')),

    L('pawn_moves', 'piece_moves', 'Sotilas kulkee suoraan eteenpäin, yhden ruudun kerrallaan. Mutta ensimmäisellä siirrollaan se saa halutessaan hypätä kaksi ruutua!', 'explain', P('p')),
    L('pawn_moves_capture', 'piece_moves', 'Sotilas nappaa vastustajan nappulan vinottain. Yhden ruudun eteen ja sivulle!', 'explain', P('p', { reason: 'capture' })),
    L('knight_moves', 'piece_moves', 'Ratsu hyppää! Ensin kaksi ruutua suoraan, sitten yksi sivulle. Näin syntyy L-kirjain!', 'explain', P('n')),
    L('bishop_moves', 'piece_moves', 'Lähetti liukuu vinottain niin pitkälle kuin tie on vapaa.', 'explain', P('b')),
    L('rook_moves', 'piece_moves', 'Torni kulkee suoraan! Ylös, alas ja sivuille. Minne vain, kunhan tie on vapaa!', 'explain', P('r')),
    L('queen_moves', 'piece_moves', 'Kuningatar osaa kulkea sekä suoraan että vinottain. Hän on melkoinen moniosaaja!', 'explain', P('q')),
    L('king_moves', 'piece_moves', 'Kuningas ottaa yhden pienen askeleen kerrallaan. Hän voi mennä mihin suuntaan tahansa.', 'explain', P('k')),

    L('opp_touched_p', 'opponent_touched', 'Tuo on vastustajan sotilas.', 'neutral', P('p')),
    L('opp_touched_n', 'opponent_touched', 'Kas vain, vastustajan ratsu! Muista varoa sen yllätyshyppyjä!', 'wow', P('n')),
    L('opp_touched_b', 'opponent_touched', 'Tuo on vastustajan lähetti.', 'neutral', P('b')),
    L('opp_touched_r', 'opponent_touched', 'Tuo on vastustajan torni.', 'neutral', P('r')),
    L('opp_touched_q', 'opponent_touched', 'Oho! Tuo on vastustajan kuningatar. Pidetäänpä häntä silmällä!', 'wow', P('q')),
    L('opp_touched_k', 'opponent_touched', 'Tuo on vastustajan kuningas.', 'neutral', P('k')),
    L('opp_touched_generic', 'opponent_touched', 'Tuo on vastustajan nappula. Keskitytäänpä nyt sinun nappuloihisi!', 'wink'),
    L('not_your_turn_1', 'not_your_turn', 'Odota pieni hetki. Vastustajasi miettii vielä siirtoaan.', 'listen'),
    L('lesson_wrong_piece_1', 'lesson_wrong_piece', 'Hups! Nyt harjoitellaan juuri tällä nappulalla. Etsitäänpä se laudalta!', 'wink'),

    /* ---------- moves ---------- */
    L('move_good_1', 'move_good', 'Hyvä siirto!', 'happy', { priority: 1 }),
    L('move_good_2', 'move_good', 'Hienosti tehty!', 'happy', { priority: 1 }),
    L('move_good_3', 'move_good', 'Jes! Juuri noin!', 'giggle', { priority: 1 }),
    L('move_good_4', 'move_good', 'Mahtavaa! Huhuu!', 'celebrate', { priority: 1 }),
    L('move_explain_center', 'move_explain', 'Hyvä! Huomasitko, että keskustassa on paljon tärkeitä ruutuja?', 'explain', { reason: 'center', priority: 1 }),
    L('move_explain_develop', 'move_explain', 'Hienoa! Sait nappulan liikkeelle. Nyt se pääsee mukaan peliin!', 'happy', { reason: 'develop', priority: 1 }),
    L('move_explain_pawn2', 'move_explain', 'Katso, sotilas hyppäsi kaksi ruutua! Se saa tehdä niin vain ensimmäisellä siirrollaan.', 'explain', { reason: 'pawn2', priority: 2 }),
    L('capture_1', 'capture', 'Nam! Sait napattua vastustajan nappulan!', 'giggle', { priority: 2 }),
    L('capture_2', 'capture', 'Hienosti napattu! Yksi vastustajan nappula vähemmän!', 'giggle', { priority: 2 }),
    L('capture_q', 'capture', 'Vau! Sinä nappasit kuningattaren! Aikamoinen saalis!', 'wow', P('q', { priority: 3 })),
    L('captured_by_opp_1', 'captured_by_opponent', 'Hups! Vastustaja nappasi sinun nappulasi. Ei se mitään, peli jatkuu!', 'sad', { priority: 2 }),
    L('captured_by_opp_2', 'captured_by_opponent', 'Oho! Yksi nappula meni. Mutta älä huoli, meillä on vielä monta siirtoa edessä!', 'sad', { priority: 2 }),
    L('check_given_1', 'check_given', 'Shakki! Sinun siirtosi uhkaa vastustajan kuningasta!', 'wow', { priority: 4 }),
    L('check_received_1', 'check_received', 'Shakki! Voi ei, sinun kuninkaasi on vaarassa! Etsitään sille turvallinen paikka!', 'wow', { priority: 5 }),
    L('check_received_2', 'check_received', 'Varo! Kuninkaasi on uhattuna. Mietitään yhdessä, miten sen saa turvaan.', 'wow', { priority: 5 }),
    L('checkmate_win_1', 'checkmate_win', 'Shakkimatti! Sinä voitit! Huhuu! Aivan mahtavaa!', 'celebrate', { priority: 5 }),
    L('checkmate_friend', 'checkmate_win', 'Shakkimatti! Peli päättyi. Hienosti pelattu teiltä molemmilta!', 'celebrate', { reason: 'friend', priority: 5 }),
    L('checkmate_loss_1', 'checkmate_loss', 'Shakkimatti. Tällä kertaa vastustaja voitti. Mutta tiedätkö mitä? Voimme aina pelata uuden pelin!', 'sad', { priority: 5 }),
    L('stalemate_1', 'stalemate', 'Patti! Kumpikaan ei pääse siirtämään. Tällä kertaa peli päättyi tasan!', 'think', { priority: 5 }),
    L('promotion_1', 'promotion', 'Vau! Sotilas pääsi perille asti ja muuttui kuningattareksi! Mikä upea muodonmuutos!', 'celebrate', { priority: 4 }),
    L('castle_1', 'castle', 'Linnoitus! Kuningas ja torni tekivät yhteistyötä. Nyt kuningas pääsee turvallisempaan paikkaan!', 'wow', { priority: 3 }),
    L('game_over_draw', 'game_over', 'Peli päättyi tasapeliin. Hienosti pelattu!', 'happy', { priority: 4 }),

    /* ---------- illegal moves: say WHY, never scold ---------- */
    L('ill_blocked_own', 'illegal', 'Hups! Tuossa on oma nappulasi tiellä. Kokeillaan toista reittiä!', 'think', R('blocked_own', { priority: 3 })),
    L('ill_blocked_opp', 'illegal', 'Vastustajan nappula on tiellä. Nappulat eivät voi hypätä toistensa yli, paitsi ratsu!', 'think', R('blocked_opp', { priority: 3 })),
    L('ill_own_piece', 'illegal', 'Tuossa ruudussa on jo oma nappulasi. Etsitäänpä toinen paikka!', 'think', R('own_piece', { priority: 3 })),
    L('ill_knight', 'illegal', 'Ratsu ei kulje suoraan! Sen pitää hypätä L-kirjaimen muotoisesti!', 'explain', R('knight_shape', { priority: 3 })),
    L('ill_bishop', 'illegal', 'Lähetti kulkee vain vinottain. Kokeile jotakin vinoa reittiä!', 'explain', R('bishop_diagonal', { priority: 3 })),
    L('ill_rook', 'illegal', 'Torni kulkee vain suoraan. Ylös, alas tai sivuille!', 'explain', R('rook_straight', { priority: 3 })),
    L('ill_queen', 'illegal', 'Kuningatar kulkee suoraan tai vinottain. Se ei kuitenkaan voi mutkitella!', 'explain', R('queen_lines', { priority: 3 })),
    L('ill_king_far', 'illegal', 'Kuningas ottaa vain yhden askeleen kerrallaan. Ei siis liian pitkiä loikkia!', 'explain', R('king_too_far', { priority: 3 })),
    L('ill_pawn_back', 'illegal', 'Hups! Sotilas ei osaa kävellä taaksepäin. Se kulkee aina eteenpäin!', 'explain', R('pawn_backwards', { priority: 3 })),
    L('ill_pawn_side', 'illegal', 'Sotilas ei kulje sivuttain. Se menee vain eteenpäin!', 'explain', R('pawn_sideways', { priority: 3 })),
    L('ill_pawn_double', 'illegal', 'Muistatko? Sotilas saa hypätä kaksi ruutua vain aivan ensimmäisellä siirrollaan.', 'explain', R('pawn_double_not_start', { priority: 3 })),
    L('ill_pawn_far', 'illegal', 'Sotilas ottaa vain yhden askeleen kerrallaan. Paitsi ensimmäisellä siirrollaan se voi mennä kaksi!', 'explain', R('pawn_too_far', { priority: 3 })),
    L('ill_pawn_blocked', 'illegal', 'Sotilaan edessä on toinen nappula. Se ei voi syödä suoraan eteenpäin!', 'think', R('pawn_blocked', { priority: 3 })),
    L('ill_pawn_diag', 'illegal', 'Sotilas kulkee suoraan, mutta syö vinottain. Hassu pieni nappula!', 'explain', R('pawn_capture_empty', { priority: 3 })),
    L('ill_king_attacked', 'illegal', 'Voi ei! Et voi siirtää kuningasta tuohon ruutuun. Vastustaja uhkaa sitä siellä!', 'wow', R('king_attacked_square', { priority: 4 })),
    L('ill_pinned', 'illegal', 'Varo! Jos siirrät tämän nappulan, oma kuninkaasi jää vaaraan. Etsitään toinen siirto!', 'wow', R('pinned', { priority: 4 })),
    L('ill_in_check', 'illegal', 'Kuninkaasi on shakissa! Nyt meidän täytyy ensin pelastaa se!', 'wow', R('in_check', { priority: 4 })),
    L('ill_castle_rights', 'illegal', 'Tällä kertaa linnoitus ei onnistu, koska kuningas tai torni on jo liikkunut.', 'think', R('castle_no_rights', { priority: 3 })),
    L('ill_castle_blocked', 'illegal', 'Linnoitusta varten kuninkaan ja tornin välissä pitää olla tyhjää tilaa!', 'think', R('castle_blocked', { priority: 3 })),
    L('ill_castle_check', 'illegal', 'Hups! Shakissa ei voi linnoittautua. Pelastetaan ensin kuningas!', 'think', R('castle_in_check', { priority: 3 })),
    L('ill_castle_through', 'illegal', 'Kuningas ei saa kulkea uhatun ruudun yli. Sen täytyy pysyä turvassa koko matkan!', 'think', R('castle_through_attack', { priority: 3 })),
    L('ill_generic', 'illegal', 'Tuonne ei tällä kertaa pääse. Katso vihreitä pisteitä! Ne näyttävät sallitut siirrot.', 'wink', { priority: 2 }),

    /* ---------- a piece that cannot move at all ---------- */
    L('stuck_blocked', 'stuck', 'Voi voi, tämä nappula on vähän jumissa! Muut nappulat ovat sen tiellä. Kokeillaan toista!', 'think', R('blocked')),
    L('stuck_pawn', 'stuck', 'Sotilaan edessä on toinen nappula. Se ei pääse nyt eteenpäin.', 'think', R('pawn_blocked')),
    L('stuck_own', 'stuck', 'Omat nappulat ovat vähän tiellä. Valitaanpa toinen nappula, jolla pääsee liikkeelle!', 'think', R('own_piece')),
    L('stuck_pinned', 'stuck', 'Jos tämä nappula liikkuisi, oma kuninkaasi jäisi vaaraan. Siksi sen täytyy pysyä paikallaan.', 'wow', R('pinned', { priority: 3 })),
    L('stuck_check', 'stuck', 'Kuninkaasi on shakissa, eikä tämä nappula pysty pelastamaan sitä. Etsitään toinen vaihtoehto!', 'wow', R('in_check', { priority: 3 })),
    L('stuck_king', 'stuck', 'Kuninkaan ympärillä on vaarallisia ruutuja. Katsotaan, löytyisikö toinen turvallinen siirto!', 'think', R('king_attacked_square')),
    L('stuck_generic', 'stuck', 'Tämä nappula ei pääse nyt liikkumaan. Kokeillaanpa jotakin toista!', 'think'),

    /* ---------- the hint button ---------- */
    L('hint_select_1', 'hint_select', 'Valitse ensin jokin oma nappulasi! Näetkö, miten jotkin nappulat hohtavat? Ne pääsevät liikkumaan!', 'explain', { priority: 3 }),
    L('hint_select_2', 'hint_select', 'Katso! Nämä hohtavat nappulat voivat liikkua. Kosketa yhtä ja katsotaan, mitä tapahtuu!', 'wink', { priority: 3 }),
    L('hint_select_check', 'hint_select', 'Voi ei, kuninkaasi on shakissa! Vain tietyt siirrot voivat pelastaa sen. Hohtavat nappulat näyttävät vaihtoehdot!', 'wow', { reason: 'check', priority: 4 }),
    L('hint_selected_1', 'hint_selected', 'Vihreät pisteet näyttävät, mihin tämä nappula voi mennä. Valitse niistä yksi!', 'explain', { priority: 3 }),
    L('hint_selected_capture', 'hint_selected', 'Huomaatko renkaan? Siinä oleva vastustajan nappula voidaan napata!', 'wow', { reason: 'capture', priority: 3 }),
    L('hint_illegal_1', 'hint_illegal', 'Punaiset ruudut näyttävät, minne ei voi mennä. Katsotaanpa, miksi!', 'think', { priority: 3 }),
    L('hint_demo_1', 'hint_demo', 'Katso tarkkaan! Näin tämä nappula voisi liikkua!', 'explain', { priority: 3 }),

    /* ---------- inactivity ---------- */
    L('idle_none_1', 'idle_none', 'Hmm... mietitkö seuraavaa siirtoa? Kosketa jotakin omaa nappulaasi, niin katsotaan yhdessä!', 'listen'),
    L('idle_none_2', 'idle_none', 'Tarvitsetko pienen vinkin? Paina vilkkuvaa vinkkinappia, niin näytän, mitkä nappulat voivat liikkua!', 'wink'),
    L('idle_none_3', 'idle_none', 'Ei ole mikään kiire! Mieti rauhassa. Valitse nappula, kun olet valmis.', 'sleepy'),
    L('idle_sel_p', 'idle_selected', 'Muistatko, miten sotilas liikkuu? Vinkkinappi näyttää, mihin se pääsee!', 'think', P('p')),
    L('idle_sel_n', 'idle_selected', 'Hmm... miten ratsu hyppäsikään? Paina vilkkuvaa vinkkinappia, niin näytän!', 'think', P('n')),
    L('idle_sel_b', 'idle_selected', 'Lähetti tykkää vinoista reiteistä! Paina vinkkinappia, niin näytän, minne se voi liukua.', 'think', P('b')),
    L('idle_sel_r', 'idle_selected', 'Torni kulkee suoraan. Katso vihreitä pisteitä ja valitse yksi!', 'think', P('r')),
    L('idle_sel_q', 'idle_selected', 'Kuningatar pääsee moneen paikkaan! Valitse jokin vihreistä ruuduista.', 'think', P('q')),
    L('idle_sel_k', 'idle_selected', 'Kuningas ottaa vain yhden askeleen. Mikähän olisi turvallinen suunta?', 'think', P('k')),
    L('idle_after_illegal_1', 'idle_after_illegal', 'Ei se mitään! Kokeillaan uudestaan. Vinkkinappi auttaa sinua!', 'sad'),

    /* ---------- lessons: generic reactions ---------- */
    L('star_1', 'star_collected', 'Tähti! Hienosti kerätty!', 'happy', { priority: 1 }),
    L('star_2', 'star_collected', 'Jee! Sait uuden tähden!', 'giggle', { priority: 1 }),
    L('star_3', 'star_collected', 'Hienoa! Vielä yksi tähti odottaa!', 'wink', { priority: 1 }),
    L('stars_done_1', 'stars_done', 'Kaikki tähdet kerätty! Vau, sinä olet taitava!', 'celebrate', { priority: 4 }),
    L('stars_done_2', 'stars_done', 'Huhuu! Sinä teit sen! Olenpa ylpeä sinusta!', 'celebrate', { priority: 4 }),
    L('test_help_1', 'test_help', 'Autetaanpa vähän! Katso vihreitä pisteitä. Niihin tämä nappula voi liikkua.', 'explain', { priority: 4 }),
    L('test_help_2', 'test_help', 'Ei hätää! Näytän sinulle, mihin nappula pääsee.', 'explain', { priority: 4 }),
    L('test_done_1', 'test_done', 'Vau! Osasit koko kokeen ihan itse! Ansaitsit kolmannen tähden!', 'celebrate', { priority: 5 }),
    L('test_done_help', 'test_done', 'Koe suoritettu! Hienosti tehty. Ensi kerralla osaat tämän ehkä vieläkin paremmin!', 'happy', { priority: 5, reason: 'help' }),
    L('test_idle_1', 'test_idle', 'Mieti ihan rauhassa. Miten tämä nappula liikkuikaan?', 'think'),
    L('test_idle_2', 'test_idle', 'Kokeile vain! Jos siirto ei käy, minä kerron miksi.', 'listen'),
    L('tap_right_1', 'tap_right', 'Oikein! Löysit sen!', 'happy', { priority: 1 }),
    L('tap_right_2', 'tap_right', 'Jes! Juuri oikea ruutu!', 'giggle', { priority: 1 }),
    L('tap_wrong_1', 'tap_wrong', 'Melkein! Ei haittaa. Kokeillaan vielä kerran!', 'sad', { priority: 2 }),
    L('deadend_pawn', 'dead_end', 'Hups, sotilas käveli tähden ohi! Sotilas ei voi palata takaisin, joten aloitetaan alusta.', 'think', { piece: 'p', priority: 3 }),
    L('deadend_1', 'dead_end', 'Hups, tähteen ei enää pääse. Aloitetaan alusta!', 'think', { priority: 3 }),
    L('lesson_done_1', 'lesson_done', 'Oppitunti valmis! Katso, sait tähtiä ja uuden tarran! Hienoa työtä!', 'celebrate', { priority: 5 }),
    L('sticker_1', 'sticker', 'Huhuu! Uusi tarra tarrakirjaan! Siitä tulee vielä upea kokoelma!', 'celebrate', { priority: 4 }),

    /* ---------- the menus: lesson map, game choice, sticker book ---------- */
    L('map_1', 'map', 'Tässä on oppituntien kartta! Kosketa hohtavaa ympyrää, niin aloitetaan.', 'teach', { priority: 3 }),
    L('map_2', 'map', 'Mihin seikkailuun lähdetään tänään? Valitse oppitunti!', 'happy', { priority: 3 }),
    L('map_soon_1', 'map_soon', 'Tämä oppitunti on vielä tulossa. Kokeillaan ensin muita!', 'wink', { priority: 3 }),
    L('setup_1', 'setup', 'Kenen kanssa pelataan? Voit pelata tietokonetta vastaan tai kaverin kanssa.', 'teach', { priority: 3 }),
    L('album_1', 'album', 'Tässä on sinun tarrakirjasi! Katso, miten monta tarraa olet jo kerännyt!', 'happy', { priority: 3 }),
    L('album_empty', 'album', 'Tarrakirja on vielä tyhjä. Oppitunneista saat tarroja!', 'wink', { priority: 3, reason: 'empty' }),
    L('master_1', 'master', 'Osaat nyt kaikki nappulat! Sait Shakkimestari-tarran!', 'celebrate', { priority: 5 }),


    /* ---------- LESSON 1: the board ---------- */
    L('l1_intro', 'lesson', 'Tämä on shakkilauta! Sen päällä pelataan shakkia.', 'explain', { priority: 5 }),
    L('l1_squares', 'lesson', 'Katso tarkkaan! Laudalla on monta ruutua. Osa on vaaleita ja osa tummia. Ne vuorottelevat kuin shakkiruudullinen matto!', 'explain', { priority: 5 }),
    L('l1_tap_light', 'lesson', 'Etsitäänpä kolme vaaleaa ruutua! Kosketa niitä!', 'explain', { priority: 5 }),
    L('l1_tap_light_done', 'lesson', 'Hienoa! Löysit vaaleat ruudut!', 'happy', { priority: 5 }),
    L('l1_tap_dark', 'lesson', 'Entäpä nyt? Löydätkö kolme tummaa ruutua? Kosketa niitä!', 'explain', { priority: 5 }),
    L('l1_tap_dark_done', 'lesson', 'Aivan oikein! Löysit kaikki tummat ruudut!', 'happy', { priority: 5 }),
    L('l1_setup', 'lesson', 'Vau! Katso, nappulat asettuvat paikoilleen! Valkoiset tulevat tänne alas ja mustat tuonne ylös.', 'wow', { priority: 5 }),
    L('l1_kings', 'lesson', 'Löydätkö molemmat kuninkaat? Katso niiden kruunuja. Niiden päällä on pieni risti!', 'explain', { priority: 5 }),
    L('l1_kings_done', 'lesson', 'Hienoa! Löysit molemmat kuninkaat! Ne ovat koko pelin tärkeimmät nappulat!', 'celebrate', { priority: 5 }),

    /* ---------- LESSON 2: the pawn ---------- */
    L('l2_meet', 'lesson', 'Tässä on sotilas! Se on pieni mutta urhea. Se kulkee aina eteenpäin, ei koskaan taaksepäin!', 'happy', { priority: 5 }),
    L('l2_demo', 'lesson', 'Katso! Ensimmäisellä siirrollaan sotilas voi hypätä kaksi ruutua. Sen jälkeen se kävelee yhden ruudun kerrallaan.', 'explain', { priority: 5 }),
    L('l2_try', 'lesson', 'Nyt on sinun vuorosi! Ohjaa sotilas tähtien luo. Minä kannustan täältä!', 'explain', { priority: 5 }),
    L('l2_capture_demo', 'lesson', 'Mutta tiesitkö, että sotilas syö eri tavalla kuin se kävelee? Se nappaa vinottain, yhden ruudun eteenpäin ja sivulle!', 'explain', { priority: 5 }),
    L('l2_capture_try', 'lesson', 'Nyt päästään syömään! Nappaa tähtien merkitsemät nappulat. Muista: suoraan edessä oleva nappula on tiellä!', 'explain', { priority: 5 }),

    /* ---------- LESSON 3: the rook ---------- */
    L('l3_meet', 'lesson', 'Tässä on torni! Se kulkee suoraan: ylös, alas ja sivuille.', 'happy', { priority: 5 }),
    L('l3_demo', 'lesson', 'Katso, miten pitkälle torni osaa liukua! Se voi kulkea vaikka koko laudan halki yhdellä siirrolla!', 'explain', { priority: 5 }),
    L('l3_try', 'lesson', 'Nyt kerätään tähtiä! Kokeile, miten pitkälle tornilla pääsee.', 'explain', { priority: 5 }),
    L('l3_blocked', 'lesson', 'Hups! Torni ei osaa hypätä muiden nappuloiden yli. Jos joku on tiellä, täytyy löytää toinen reitti. Etsitäänpä tähdet!', 'think', { priority: 5 }),
    L('l3_capture', 'lesson', 'Torni nappaa samalla tavalla kuin se liikkuu. Suoraan vaan! Nappaa kaikki tähtinappulat!', 'explain', { priority: 5 }),

    /* ---------- LESSON 4: the bishop ---------- */
    L('l4_meet', 'lesson', 'Tässä on lähetti! Se tykkää kulkea vinottain, aivan kuin laskisi liukumäkeä!', 'happy', { priority: 5 }),
    L('l4_demo', 'lesson', 'Huomasitko jotain hauskaa? Lähetti pysyy aina samanvärisillä ruuduilla. Se aloittaa vaalealla ja kulkee vaaleilla, tai tummalla ja kulkee tummilla!', 'explain', { priority: 5 }),
    L('l4_try', 'lesson', 'Kerätäänpä tähdet lähetillä! Etsi sopiva vino reitti!', 'explain', { priority: 5 }),
    L('l4_blocked', 'lesson', 'Voi! Oma sotilas on yhdellä reitillä tiellä. Löydätkö toisen tien tähtien luo?', 'think', { priority: 5 }),
    L('l4_capture', 'lesson', 'Nyt napataan tähtinappulat! Lähetti liukuu vinottain ja nappaa matkallaan!', 'explain', { priority: 5 }),

    /* ---------- LESSON 5: the knight ---------- */
    L('l5_meet', 'lesson', 'Tässä on ratsu! Se on shakin melkoinen hyppymestari!', 'happy', { priority: 5 }),
    L('l5_demo', 'lesson', 'Katso tuota hyppyä! Kaksi ruutua suoraan ja yksi sivulle. Näin syntyy L-kirjain!', 'explain', { priority: 5 }),
    L('l5_try', 'lesson', 'Nyt ratsu pääsee tositoimiin! Kerää kaikki tähdet!', 'explain', { priority: 5 }),
    L('l5_jump', 'lesson', 'Tiesitkö, että ratsu on ainoa nappula, joka osaa hypätä muiden nappuloiden yli? Hups vaan, esteistä viis!', 'wow', { priority: 5 }),
    L('l5_capture', 'lesson', 'Ratsu nappaa siellä, minne se hyppää! Hypi tähtinappuloiden luo ja nappaa ne!', 'explain', { priority: 5 }),

    /* ---------- LESSON 6: the queen ---------- */
    L('l6_meet', 'lesson', 'Tässä on kuningatar! Hän on koko laudan vahvin nappula!', 'happy', { priority: 5 }),
    L('l6_demo', 'lesson', 'Kuningatar on melkoinen supernappula. Se osaa kulkea sekä suoraan että vinottain, aivan kuin torni ja lähetti yhdessä!', 'explain', { priority: 5 }),
    L('l6_try', 'lesson', 'Nyt kuningatar lähtee keräämään tähtiä! Katsotaan, miten pitkälle hän pääsee!', 'explain', { priority: 5 }),
    L('l6_capture', 'lesson', 'Kuningatar osaa napata nappuloita sekä suoraan että vinottain. Kerää kaikki tähtinappulat!', 'explain', { priority: 5 }),

    /* ---------- LESSON 7: the king ---------- */
    L('l7_meet', 'lesson', 'Tässä on kuningas! Hän on koko pelin tärkein nappula, joten hänestä täytyy pitää hyvää huolta.', 'happy', { priority: 5 }),
    L('l7_demo', 'lesson', 'Kuningas voi astua mihin suuntaan tahansa, mutta vain yhden ruudun kerrallaan. Pienin askelin!', 'explain', { priority: 5 }),
    L('l7_try', 'lesson', 'Nyt on kuninkaan vuoro! Vie hänet tähtien luo ja pidä hänet turvassa.', 'explain', { priority: 5 }),
    L('l7_danger', 'lesson', 'Katso tarkkaan! Kuningas ei saa mennä ruutuun, jota vastustaja uhkaa. Musta torni vartioi omaa linjaansa. Meidän täytyy löytää turvallinen reitti!', 'wow', { priority: 5 }),
    L('l7_capture', 'lesson', 'Kuningaskin osaa napata nappuloita! Mutta vain silloin, kun ruutu on turvallinen. Kokeilepa!', 'explain', { priority: 5 }),
    L('l2_test', 'lesson', 'Pieni koe! Nyt en näytä vihreitä pisteitä. Muistatko vielä, miten sotilas liikkuu ja nappaa?', 'teach', { priority: 5 }),
    L('l3_test', 'lesson', 'Nyt on tornin koe! Kerää tähdet. En näytä tällä kertaa vihreitä pisteitä, mutta sinä osaat kyllä!', 'teach', { priority: 5 }),
    L('l4_test', 'lesson', 'Lähetin koe alkaa! Löydätkö tien tähtien luo ilman vihreitä pisteitä? Minä uskon sinuun!', 'teach', { priority: 5 }),
    L('l5_test', 'lesson', 'Ratsun koe! Muistatko L-kirjaimen muotoisen hypyn? Kerää tähdet ilman vihreitä pisteitä!', 'teach', { priority: 5 }),
    L('l6_test', 'lesson', 'Kuningattaren koe alkaa! Muista: suoraan ja vinottain. Löydätkö kaikki tähdet ilman apua?', 'teach', { priority: 5 }),
    L('l7_test', 'lesson', 'Viimeinen koe! Vie kuningas tähtien luo, mutta varo vastustajan uhkaamia ruutuja. Sinä pystyt siihen!', 'teach', { priority: 5 })
  ]);
})();
