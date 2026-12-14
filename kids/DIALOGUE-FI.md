# Pöllö-ope: every Finnish line

Generated from `kids/js/dialogue-fi.js` and `kids/js/lessons.js` by
`node tools/kids/dialogue-script.js`. Do not edit by hand: change the data and run it again.

Only the owl speaks. The pieces never talk; the owl introduces them.
Each line is `id<TAB>text`. The id is also the name for a recorded voice file
(`kids/assets/audio/fi/<id>.mp3`). When several lines share a moment, the owl picks one
at random and avoids repeating itself. Notes in [brackets] say which piece or
situation a line is for.

Total: 166 lines.

## Greetings and starting a game

**welcome**: Home screen, when the app opens. The first line on the very first visit, the second on later visits.

```
welcome_1	Hei! Minä olen Pöllö-ope. Opitaan yhdessä shakkia!
welcome_2	Huhuu! Kiva nähdä sinua taas!
```

**home**: Home screen, when the child comes back to it from another screen.

```
home_1	Mitä tehdään? Opitaanko uusi nappula vai pelataanko?
home_2	Valitse iso nappi, niin lähdetään!
```

**game_start**: A new game starts. The "friend" line is for two children playing on one device.

```
game_start_1	Sinä olet valkoinen. Valkoinen aloittaa!
game_start_2	Uusi peli! Sinä aloitat valkoisilla.
game_start_friend	Kaveripeli! Valkoinen aloittaa, sitten vuorotellen.   [when: friend]
```

**your_turn**: Not used yet (reserved for announcing whose turn it is).

```
your_turn_1	Sinun vuorosi!
your_turn_white	Valkoisen vuoro!   [when: w]
your_turn_black	Mustan vuoro!   [when: b]
```

## Touching pieces

**piece_touched**: The child picks up one of their own pieces: the owl names it. In lessons only the first time; in games less often as the child gets more experienced. Also when the child taps the big piece picture on a lesson's "meet" screen.

```
pawn_touched_1	Tämä on sotilas!   [pawn (sotilas)]
pawn_touched_2	Sotilas! Se kävelee eteenpäin.   [pawn (sotilas)]
knight_touched_1	Hei, tämä on ratsu!   [knight (ratsu)]
knight_touched_2	Ratsu! Se hyppää L-kirjaimen muotoisesti.   [knight (ratsu)]
bishop_touched_1	Tämä on lähetti!   [bishop (lähetti)]
bishop_touched_2	Lähetti! Se liukuu vinottain.   [bishop (lähetti)]
rook_touched_1	Tämä on torni!   [rook (torni)]
rook_touched_2	Torni! Se kulkee suoraan.   [rook (torni)]
queen_touched_1	Kuningatar! Laudan vahvin nappula.   [queen (kuningatar)]
queen_touched_2	Tämä on kuningatar!   [queen (kuningatar)]
king_touched_1	Kuningas! Pidä siitä hyvää huolta.   [king (kuningas)]
king_touched_2	Tämä on kuningas. Se on tärkein!   [king (kuningas)]
```

**piece_moves**: Explains how the selected piece moves: after the hint button with a piece selected, and sometimes in games instead of just the name.

```
pawn_moves	Sotilas kulkee suoraan eteenpäin. Ensimmäisellä kerralla se voi mennä kaksi ruutua.   [pawn (sotilas)]
pawn_moves_capture	Sotilas syö vinottain, yhden ruudun eteenpäin.   [pawn (sotilas), when: capture]
knight_moves	Ratsu hyppää: kaksi ruutua suoraan ja yksi sivulle. Kuin L-kirjain!   [knight (ratsu)]
bishop_moves	Lähetti liukuu vinottain niin pitkälle kuin pääsee.   [bishop (lähetti)]
rook_moves	Torni kulkee suoraan: ylös, alas ja sivuille.   [rook (torni)]
queen_moves	Kuningatar kulkee suoraan ja vinottain, niin pitkälle kuin haluaa.   [queen (kuningatar)]
king_moves	Kuningas ottaa yhden askeleen mihin suuntaan tahansa.   [king (kuningas)]
```

**opponent_touched**: The child taps an opponent's piece while it is their turn.

```
opp_touched_p	Tuo on vastustajan sotilas.   [pawn (sotilas)]
opp_touched_n	Tuo on vastustajan ratsu. Varo sen hyppyjä!   [knight (ratsu)]
opp_touched_b	Tuo on vastustajan lähetti.   [bishop (lähetti)]
opp_touched_r	Tuo on vastustajan torni.   [rook (torni)]
opp_touched_q	Tuo on vastustajan kuningatar!   [queen (kuningatar)]
opp_touched_k	Tuo on vastustajan kuningas.   [king (kuningas)]
opp_touched_generic	Tuo on vastustajan nappula. Siirrä omiasi!
```

**not_your_turn**: The child taps or asks for a hint while the computer is thinking.

```
not_your_turn_1	Odota hetki, vastustaja miettii.
```

**lesson_wrong_piece**: In a lesson exercise, the child tries to move a different piece than the one being practised.

```
lesson_wrong_piece_1	Nyt harjoitellaan tällä nappulalla!
```

## During a game

**move_good**: Sometimes after a good move (games only, less often over time).

```
move_good_1	Hyvä siirto!
move_good_2	Hienosti!
move_good_3	Jes! Juuri noin.
move_good_4	Mahtavaa!
```

**move_explain**: Sometimes after a move, explaining why it was good: center = a move to the middle squares, develop = a knight or bishop leaves its starting row, pawn2 = the first time a pawn jumps two squares.

```
move_explain_center	Hyvä! Keskusta on tärkeä paikka.   [when: center]
move_explain_develop	Hienoa, sait nappulan liikkeelle!   [when: develop]
move_explain_pawn2	Sotilas hyppäsi kaksi ruutua. Se saa tehdä niin vain kerran!   [when: pawn2]
```

**capture**: The child captures a piece (games and lessons). The queen line is for capturing a queen.

```
capture_1	Nam! Söit nappulan!
capture_2	Hienoa, nappula kiinni!
capture_q	Vau! Söit kuningattaren!   [queen (kuningatar)]
```

**captured_by_opponent**: The computer captures one of the child's pieces.

```
captured_by_opp_1	Hups, vastustaja söi nappulasi. Ei haittaa, jatketaan!
captured_by_opp_2	Oho! Nappula meni. Katsotaan, mitä nyt tehdään.
```

**check_given**: The child gives check.

```
check_given_1	Shakki! Uhkaat vastustajan kuningasta!
```

**check_received**: The child's king is in check (also repeated as an idle nudge while in check).

```
check_received_1	Shakki! Kuninkaasi on vaarassa. Pelasta se!
check_received_2	Varo! Kuninkaasi on uhattuna. Etsitään turvallinen siirto.
```

**checkmate_win**: Checkmate, the child wins. The "friend" line ends a two-player game.

```
checkmate_win_1	Shakkimatti! Sinä voitit! Huhuu, hienoa!
checkmate_friend	Shakkimatti! Peli on ohi. Hienoa peliä molemmat!   [when: friend]
```

**checkmate_loss**: Checkmate, the computer wins.

```
checkmate_loss_1	Matti. Tällä kertaa vastustaja voitti. Pelataanko uudestaan?
```

**stalemate**: Stalemate.

```
stalemate_1	Patti! Kukaan ei voi siirtää, peli päättyi tasan.
```

**game_over**: Another kind of draw (for example only kings left).

```
game_over_draw	Peli päättyi. Hyvää peliä!
```

**promotion**: A pawn reaches the last row and becomes a queen.

```
promotion_1	Vau! Sotilas pääsi perille ja muuttui kuningattareksi!
```

**castle**: The child castles.

```
castle_1	Linnoitus! Kuningas meni turvaan tornin taakse.
```

## Explaining a move that is not allowed

**illegal**: The child tries a move that is not allowed. The owl says WHY (the reason is also drawn on the board). Also used by the hint button to explain the red "not here" squares.

```
ill_blocked_own	Tuossa on oma nappulasi tiellä!   [when: blocked_own]
ill_blocked_opp	Vastustajan nappula on tiellä. Sen yli ei voi hypätä.   [when: blocked_opp]
ill_own_piece	Siinä ruudussa on jo oma nappulasi.   [when: own_piece]
ill_knight	Ratsu liikkuu L-kirjaimen muotoisesti!   [when: knight_shape]
ill_bishop	Lähetti kulkee vain vinottain!   [when: bishop_diagonal]
ill_rook	Torni kulkee vain suoraan!   [when: rook_straight]
ill_queen	Kuningatar kulkee suoraan tai vinottain, ei mutkitellen.   [when: queen_lines]
ill_king_far	Kuningas ottaa vain yhden askeleen kerrallaan.   [when: king_too_far]
ill_pawn_back	Sotilas ei koskaan peräänny. Se kulkee vain eteenpäin!   [when: pawn_backwards]
ill_pawn_side	Sotilas ei kulje sivuttain. Vain eteenpäin!   [when: pawn_sideways]
ill_pawn_double	Kaksi ruutua saa hypätä vain sotilaan ensimmäisellä siirrolla.   [when: pawn_double_not_start]
ill_pawn_far	Sotilas kulkee yhden ruudun kerrallaan.   [when: pawn_too_far]
ill_pawn_blocked	Sotilaan edessä on nappula. Suoraan se ei voi syödä.   [when: pawn_blocked]
ill_pawn_diag	Sotilas menee vinoon vain syödessään.   [when: pawn_capture_empty]
ill_king_attacked	Et voi siirtää kuningasta uhattuun ruutuun!   [when: king_attacked_square]
ill_pinned	Varo! Kuninkaasi jäisi vaaraan!   [when: pinned]
ill_in_check	Kuninkaasi on shakissa! Pelasta ensin kuningas.   [when: in_check]
ill_castle_rights	Linnoitus ei enää käy, koska kuningas tai torni on jo liikkunut.   [when: castle_no_rights]
ill_castle_blocked	Linnoitukseen tarvitaan tyhjät ruudut kuninkaan ja tornin väliin.   [when: castle_blocked]
ill_castle_check	Shakissa ei saa linnoittautua.   [when: castle_in_check]
ill_castle_through	Kuningas ei saa kulkea uhatun ruudun yli.   [when: castle_through_attack]
ill_generic	Tuonne ei pääse. Katso vihreitä pisteitä!
```

## A piece that cannot move at all

**stuck**: The child selects a piece that has no legal moves; the owl explains why.

```
stuck_blocked	Tämä nappula on jumissa: muut nappulat ovat tiellä. Kokeile toista!   [when: blocked]
stuck_pawn	Sotilaan edessä on nappula, joten se ei pääse nyt liikkumaan.   [when: pawn_blocked]
stuck_own	Omat nappulat ovat tiellä. Valitse toinen nappula!   [when: own_piece]
stuck_pinned	Jos tämä liikkuisi, kuninkaasi jäisi vaaraan. Se ei siksi voi liikkua.   [when: pinned]
stuck_check	Kuninkaasi on shakissa, eikä tämä nappula voi auttaa. Kokeile toista!   [when: in_check]
stuck_king	Kuninkaan kaikki ruudut ovat uhattuja tai täynnä.   [when: king_attacked_square]
stuck_generic	Tämä nappula ei pääse nyt liikkumaan. Kokeile toista!
```

## The hint button

**hint_select**: Hint pressed with no piece selected: the movable pieces glow.

```
hint_select_1	Valitse ensin jokin oma nappulasi! Hohtavat nappulat pääsevät liikkumaan.
hint_select_2	Nämä hohtavat nappulat voivat liikkua. Kosketa yhtä!
hint_select_check	Kuningas on shakissa! Vain hohtavat nappulat voivat pelastaa sen.   [when: check]
```

**hint_demo**: Hint pressed a second time: a ghost piece shows one possible move.

```
hint_demo_1	Katso, näin se voisi liikkua!
```

**hint_selected**: Not used yet (the piece_moves lines are used instead).

```
hint_selected_1	Vihreät pisteet näyttävät, minne {name} pääsee. Kosketa yhtä!
hint_selected_capture	Renkaassa oleva nappula voidaan syödä!   [when: capture]
```

**hint_illegal**: Not used yet (the illegal lines are used instead).

```
hint_illegal_1	Punaiset ruudut näyttävät, minne ei pääse. Katso miksi!
```

## When the child has not done anything for a while

**idle_none**: About 13–20 seconds without a move, no piece selected. At most 3 nudges, further apart each time.

```
idle_none_1	Mietitkö? Kosketa jotain omaa nappulaasi!
idle_none_2	Paina vilkkuvaa vinkkinappia, niin näytän, mitkä nappulat voivat liikkua!
idle_none_3	Ei kiirettä! Kun olet valmis, valitse nappula.
```

**idle_selected**: The same, but a piece is selected.

```
idle_sel_p	Muistatko, miten sotilas liikkuu? Paina vilkkuvaa vinkkinappia!   [pawn (sotilas)]
idle_sel_n	Muistatko, miten ratsu liikkuikaan? Paina vilkkuvaa vinkkinappia, niin näet sallitut liikkeet!   [knight (ratsu)]
idle_sel_b	Lähetti liukuu vinottain. Vinkkinappi näyttää reitit!   [bishop (lähetti)]
idle_sel_r	Torni kulkee suoraan. Kosketa vihreää pistettä!   [rook (torni)]
idle_sel_q	Kuningatar pääsee moneen paikkaan. Valitse yksi vihreistä pisteistä!   [queen (kuningatar)]
idle_sel_k	Kuningas ottaa yhden askeleen. Minne se menisi?   [king (kuningas)]
```

**idle_after_illegal**: The same, shortly after a move that was not allowed.

```
idle_after_illegal_1	Ei haittaa! Kokeillaan uudestaan. Vinkkinappi auttaa.
```

## Lesson exercises

**star_collected**: A star is collected in a lesson exercise.

```
star_1	Tähti!
star_2	Jee, tähti kerätty!
star_3	Hienoa! Seuraava tähti!
```

**stars_done**: All stars of an exercise are collected (when the exercise has no line of its own).

```
stars_done_1	Kaikki tähdet kerätty! Mahtavaa!
stars_done_2	Huhuu! Teit sen!
```

**tap_right**: Lesson 1 tap exercises: the right kind of square.

```
tap_right_1	Oikein!
tap_right_2	Jes!
```

**tap_wrong**: Lesson 1 tap exercises: the wrong kind of square.

```
tap_wrong_1	Melkein! Kokeile toista.
```

**lesson_done**: A lesson is finished (with the reward screen).

```
lesson_done_1	Oppitunti valmis! Sait tähtiä ja uuden tarran!
```

**sticker**: Not used yet (the reward screen shows the sticker text).

```
sticker_1	Uusi tarra tarrakirjaan!
```

## Quizzes (the last step of each piece lesson, with no dots)

**test_help**: The child made 3 wrong tries in a row (or sat still through 2 nudges): the dots come back.

```
test_help_1	Autetaan vähän! Katso pisteitä: niihin nappula voi mennä.
test_help_2	Ei haittaa! Näytän, minne nappula pääsee.
```

**test_idle**: Idle nudge during a quiz while the dots are still hidden.

```
test_idle_1	Mieti rauhassa. Miten tämä nappula liikkuu?
test_idle_2	Kokeile vain! Jos siirto ei käy, kerron miksi.
```

**test_done**: The quiz is finished. The first line when done without help (3rd star), the "help" line when the dots had to be shown.

```
test_done_1	Osasit kokeen ihan itse! Kolmas tähti on sinun!
test_done_help	Koe tehty! Ensi kerralla osaat sen ehkä ihan itse.   [when: help]
```

## Lessons, step by step

In the order the child hears them. Lines said at the start of a step stay on screen; "done" lines are said when the step is completed.

### Lesson 1: Shakkilauta

```
l1_intro	Tämä on shakkilauta. Sillä pelataan!   [step 1: The owl explains; the child presses Jatka]
l1_squares	Laudalla on paljon ruutuja: vaaleita ja tummia, vuorotellen.   [step 2: The owl explains; the child presses Jatka]
l1_tap_light	Kosketa kolmea vaaleaa ruutua!   [step 3: Tap exercise]
l1_tap_light_done	Hienoa! Ne olivat vaaleita ruutuja.   [step 3: step completed]
l1_tap_dark	Nyt kosketa kolmea tummaa ruutua!   [step 4: Tap exercise]
l1_tap_dark_done	Oikein! Tummat ruudut löytyivät.   [step 4: step completed]
l1_setup	Katso! Nappulat menevät paikoilleen. Valkoiset alas, mustat ylös.   [step 5: The pieces walk to their starting squares]
l1_kings	Etsi molemmat kuninkaat! Kuninkaan kruunussa on risti.   [step 6: Tap exercise]
l1_kings_done	Löysit kuninkaat! Ne ovat pelin tärkeimmät nappulat.   [step 6: step completed]
```

### Lesson 2: Sotilas

```
l2_meet	Tässä on sotilas! Se kävelee aina eteenpäin, ei koskaan taaksepäin.   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l2_demo	Ensimmäisellä siirrolla sotilas voi hypätä kaksi ruutua. Sen jälkeen yhden kerrallaan.   [step 2: Animated example (can be replayed)]
l2_try	Nyt sinä! Vie sotilas tähtien luo.   [step 3: Exercise: move the piece to the stars]
l2_capture_demo	Sotilas syö vinottain: yksi ruutu eteenpäin ja sivulle.   [step 4: Animated example (can be replayed)]
l2_capture_try	Syö tähdillä merkityt nappulat! Suoraan edessä oleva on tiellä.   [step 5: Exercise: move the piece to the stars]
l2_test	Koe! Nyt en näytä pisteitä. Muistatko, miten sotilas liikkuu ja syö?   [step 6: QUIZ: collect the stars without the dots]
```

### Lesson 3: Torni

```
l3_meet	Tässä on torni! Se kulkee suoraan: ylös, alas ja sivuille.   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l3_demo	Torni voi liukua pitkän matkan yhdellä siirrolla.   [step 2: Animated example (can be replayed)]
l3_try	Kerää tähdet tornilla!   [step 3: Exercise: move the piece to the stars]
l3_blocked	Torni ei voi hypätä. Jos oma nappula on tiellä, matka pysähtyy. Kerää tähdet!   [step 4: Exercise: move the piece to the stars]
l3_capture	Torni syö samalla tavalla kuin kulkee. Syö kaikki tähtinappulat!   [step 5: Exercise: move the piece to the stars]
l3_test	Koe! Kerää tähdet tornilla. Pisteitä ei näytetä, mutta sinä osaat!   [step 6: QUIZ: collect the stars without the dots]
```

### Lesson 4: Lähetti

```
l4_meet	Tässä on lähetti. Se liukuu vinottain, kuin liukumäessä!   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l4_demo	Huomaa: lähetti pysyy aina samanvärisillä ruuduilla.   [step 2: Animated example (can be replayed)]
l4_try	Kerää tähdet lähetillä!   [step 3: Exercise: move the piece to the stars]
l4_blocked	Oma sotilas on yhdellä reitillä tiellä. Löydätkö toisen reitin?   [step 4: Exercise: move the piece to the stars]
l4_capture	Syö tähtinappulat lähetillä!   [step 5: Exercise: move the piece to the stars]
l4_test	Koe! Lähetti kulkee vinottain. Löydätkö tien tähtien luo ilman pisteitä?   [step 6: QUIZ: collect the stars without the dots]
```

### Lesson 5: Ratsu

```
l5_meet	Tässä on ratsu! Se hyppää kuin hevonen: kaksi suoraan ja yksi sivulle.   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l5_demo	Katso: hyppy on L-kirjaimen muotoinen.   [step 2: Animated example (can be replayed)]
l5_try	Kerää tähdet ratsulla!   [step 3: Exercise: move the piece to the stars]
l5_jump	Ratsu on ainoa, joka osaa hypätä muiden nappuloiden yli!   [step 4: Exercise: move the piece to the stars]
l5_capture	Ratsu syö sinne, minne se hyppää. Syö tähtinappulat!   [step 5: Exercise: move the piece to the stars]
l5_test	Koe! Ratsu hyppää L-kirjaimen muotoisesti. Kerää tähdet ilman pisteitä!   [step 6: QUIZ: collect the stars without the dots]
```

### Lesson 6: Kuningatar

```
l6_meet	Tässä on kuningatar, laudan vahvin nappula! Se kulkee suoraan ja vinottain.   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l6_demo	Kuningatar on kuin torni ja lähetti yhdessä.   [step 2: Animated example (can be replayed)]
l6_try	Kerää tähdet kuningattarella!   [step 3: Exercise: move the piece to the stars]
l6_capture	Syö kaikki tähtinappulat!   [step 4: Exercise: move the piece to the stars]
l6_test	Koe! Kuningatar liikkuu suoraan ja vinottain. Kerää tähdet ilman pisteitä!   [step 5: QUIZ: collect the stars without the dots]
```

### Lesson 7: Kuningas

```
l7_meet	Tässä on kuningas, pelin tärkein nappula. Se ottaa yhden askeleen kerrallaan.   [step 1: Meet the piece: its big picture fills the screen and the owl introduces it]
l7_demo	Kuningas voi astua mihin suuntaan tahansa, mutta vain yhden ruudun.   [step 2: Animated example (can be replayed)]
l7_try	Vie kuningas tähtien luo!   [step 3: Exercise: move the piece to the stars]
l7_danger	Kuningas ei saa mennä ruutuun, jota vastustaja uhkaa. Musta torni vartioi omaa linjaansa!   [step 4: Exercise: move the piece to the stars]
l7_capture	Kuningaskin voi syödä, jos ruutu on turvallinen. Kokeile!   [step 5: Exercise: move the piece to the stars]
l7_test	Koe! Vie kuningas tähtien luo, mutta varo ruutuja, joita vastustaja uhkaa!   [step 6: QUIZ: collect the stars without the dots]
```

