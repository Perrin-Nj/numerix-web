// Real medecine seed questions (copied from the content repo), routed by the medecine rules. Used by stories, the evidence script and tests.
import { routeQuestion, type RawQuestion } from '../../route';
import type { PilotScene } from '../../fixtures/pilot';

const RAW: Record<string, RawQuestion> = {
 "tapis_005": {"quest":"medecine.tapis","skill":"MES-B01b","type":"word","grade":4,"difficulty":4,"story":{"fr":"Le sol de la salle d’attente a 8 rangées de 7 carreaux.","en":"The waiting room floor has 8 rows of 7 tiles."},"prompt":{"fr":"Un tapis de 3 rangées de 4 carreaux le recouvre en partie. Combien de carreaux restent visibles ?","en":"A mat of 3 rows of 4 tiles covers part of it. How many tiles stay visible?"},"hint":{"fr":"Aire du sol, puis aire du tapis.","en":"Area of the floor, then area of the mat."},"explain":{"fr":"Sol : 8 × 7 = 56. Tapis : 3 × 4 = 12. Visibles : 56 - 12 = 44.","en":"Floor: 8 × 7 = 56. Mat: 3 × 4 = 12. Visible: 56 - 12 = 44."},"tags":["area","two-steps","subtract-area"],"media":[{"role":"scene","criteria":{"world":"medecine","topic":"waiting-room-floor","object":"floor-and-mat","mood":"warm","kind":"illustration","setting":"waiting-room"}}],"status":"published","author":"numerix-content-medecine","version":1,"answer":{"kind":"numeric","value":44,"calc":"8*7-3*4"},"common_errors":[{"value":56,"misconception":"mis_partial_result","feedback":{"fr":"Tu as trouvé tout le sol. Il faut enlever le tapis.","en":"You found the whole floor. Take away the mat."}},{"value":12,"misconception":"mis_partial_result","feedback":{"fr":"Tu as trouvé l’aire du tapis. Que reste-t-il du sol ?","en":"You found the mat area. What is left of the floor?"}}],"id":"medecine.tapis.005","visual":{"kind":"grid","data":{"cols":7,"rows":8,"cells":[{"x":1,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":1,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":2,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":3,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":4,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":5,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":6,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":7,"label":{"fr":"img:tile","en":"img:tile"}},{"x":1,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":2,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":3,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":4,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":5,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":6,"y":8,"label":{"fr":"img:tile","en":"img:tile"}},{"x":7,"y":8,"label":{"fr":"img:tile","en":"img:tile"}}]}},"reaction":{"right":{"fr":"Bravo ! Sol : 8 × 7 = 56. Tapis : 3 × 4 = 12. Visibles : 56 - 12 = 44.","en":"Well done! Floor: 8 × 7 = 56. Mat: 3 × 4 = 12. Visible: 56 - 12 = 44."},"wrong":{"fr":"Presque ! Aire du sol, puis aire du tapis.","en":"Almost! Area of the floor, then area of the mat."}}},
 "tapis_007": {"quest":"medecine.tapis","skill":"MES-B01b","type":"word","grade":4,"difficulty":5,"story":{"fr":"Le grand tapis de la clinique couvre 9 rangées de 8 carreaux. Chaque carreau est bleu ou jaune.","en":"The clinic’s big mat covers 9 rows of 8 tiles. Each tile is blue or yellow."},"prompt":{"fr":"Il y a 25 carreaux jaunes. Combien de carreaux sont bleus ?","en":"There are 25 yellow tiles. How many tiles are blue?"},"hint":{"fr":"Trouve tous les carreaux, puis enlève les jaunes.","en":"Find all the tiles, then take away the yellow ones."},"explain":{"fr":"Tous les carreaux : 9 × 8 = 72. Bleus : 72 - 25 = 47.","en":"All the tiles: 9 × 8 = 72. Blue: 72 - 25 = 47."},"tags":["area","two-steps","colors"],"media":[{"role":"scene","criteria":{"world":"medecine","topic":"waiting-room-floor","object":"blue-yellow-mat","mood":"warm","kind":"illustration","setting":"waiting-room"}}],"status":"published","author":"numerix-content-medecine","version":1,"answer":{"kind":"numeric","value":47,"calc":"9*8-25"},"common_errors":[{"value":72,"misconception":"mis_partial_result","feedback":{"fr":"Tu as trouvé tous les carreaux. Enlève les jaunes.","en":"You found all the tiles. Take away the yellow ones."}},{"value":34,"misconception":"mis_add_instead_of_multiply","feedback":{"fr":"Les rangées sont égales : multiplie d’abord.","en":"The rows are equal: multiply first."}}],"id":"medecine.tapis.007","visual":{"kind":"grid","data":{"cols":8,"rows":9,"cells":[{"x":1,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":2,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":3,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":4,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":5,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":6,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":7,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":8,"y":1,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":1,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":2,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":3,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":4,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":5,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":6,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":7,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":8,"y":2,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":1,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":2,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":3,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":4,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":5,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":6,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":7,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":8,"y":3,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":1,"y":4,"label":{"fr":"img:tile-yellow","en":"img:tile-yellow"}},{"x":2,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":4,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":1,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":2,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":5,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":1,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":2,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":6,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":1,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":2,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":7,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":1,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":2,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":8,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":1,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":2,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":3,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":4,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":5,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":6,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":7,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}},{"x":8,"y":9,"label":{"fr":"img:tile-blue","en":"img:tile-blue"}}]}},"reaction":{"right":{"fr":"Bravo ! Tous les carreaux : 9 × 8 = 72. Bleus : 72 - 25 = 47.","en":"Well done! All the tiles: 9 × 8 = 72. Blue: 72 - 25 = 47."},"wrong":{"fr":"Presque ! Trouve tous les carreaux, puis enlève les jaunes.","en":"Almost! Find all the tiles, then take away the yellow ones."}}},
 "doses_012": {"id":"medecine.doses.012","quest":"medecine.doses","skill":"ARI-OPE-A05","type":"estimate","grade":2,"difficulty":3,"story":{"fr":"Léa a préparé deux flacons de gouttes.","en":"Lea prepared two bottles of drops."},"prompt":{"fr":"Le premier a 48 gouttes et le deuxième en a 31. Environ combien de gouttes en tout ?","en":"The first has 48 drops and the second has 31. About how many drops in all?"},"answer":{"kind":"range","min":74,"max":86,"exact_for_check":79,"calc":"48+31"},"common_errors":[{"value":17,"misconception":"mis_subtract_instead_of_add","feedback":{"fr":"On réunit les deux flacons : on additionne.","en":"We put both bottles together, so we add."}}],"hint":{"fr":"Arrondis chaque nombre à la dizaine.","en":"Round each number to the nearest ten."},"explain":{"fr":"48 devient 50 et 31 devient 30. 50 + 30 = 80, donc environ 80.","en":"48 becomes 50 and 31 becomes 30. 50 + 30 = 80, so about 80."},"tags":["doses","estimation","rounding"],"status":"published","author":"numerix-p4b","version":1,"media":[{"role":"scene","asset":"a_1052c940a2ad9c143cdc"}],"visual":{"kind":"bars","data":{"title":{"fr":"Gouttes","en":"Drops"},"bars":[{"label":{"fr":"flacon 1","en":"bottle 1"},"value":48,"icon":"water-drop"},{"label":{"fr":"flacon 2","en":"bottle 2"},"value":31,"icon":"water-drop"}],"max":50}},"reaction":{"right":{"fr":"48 et 31 font environ 80 gouttes. Belle estimation !","en":"48 and 31 make about 80 drops. A fine estimate!"},"wrong":{"fr":"Arrondis 48 à 50 et 31 à 30, puis additionne.","en":"Round 48 to 50 and 31 to 30, then add."}},"style":"drill"},
 "peluches_007": {"quest":"medecine.peluches","skill":"ARI-OPE-A02a","type":"choice","grade":1,"difficulty":1,"story":{"fr":"Léa soigne une girafe en peluche. Elle a 5 pansements.","en":"Lea looks after a toy giraffe. She has 5 bandages."},"prompt":{"fr":"Léa en colle 3 de plus. Combien en tout ?","en":"Lea sticks on 3 more. How many in all?"},"visual":{"kind":"pictograph","data":{"title":{"fr":"Pansements","en":"Bandages"},"each":1,"rows":[{"label":{"fr":"déjà posés","en":"already on"},"count":5,"icon":"bandage"},{"label":{"fr":"à ajouter","en":"to add"},"count":3,"icon":"bandage"}]}},"hint":{"fr":"Pars de 5 et compte encore 3.","en":"Start at 5 and count 3 more."},"explain":{"fr":"5 et 3 font 8 : la girafe a 8 pansements.","en":"5 and 3 make 8: the giraffe has 8 bandages."},"tags":["addition","bandages","giraffe"],"media":[{"role":"scene","criteria":{"world":"medecine","topic":"toy-clinic","object":"giraffe-bandages","mood":"warm","kind":"illustration","setting":"clinic"}}],"status":"published","author":"numerix-content-medecine","version":1,"choices":[{"id":"a","text":{"fr":"2","en":"2"},"misconception":"mis_subtract_instead_of_add"},{"id":"b","text":{"fr":"8","en":"8"}},{"id":"c","text":{"fr":"15","en":"15"},"misconception":"mis_multiply_instead_of_add"},{"id":"d","text":{"fr":"7","en":"7"},"misconception":"mis_off_by_one"}],"answer":{"kind":"choice","correct":"b","calc_choice":{"b":"5+3"}},"id":"medecine.peluches.007","reaction":{"right":{"fr":"Bravo ! 5 et 3 font 8 : la girafe a 8 pansements.","en":"Well done! 5 and 3 make 8: the giraffe has 8 bandages."},"wrong":{"fr":"Presque ! Pars de 5 et compte encore 3.","en":"Almost! Start at 5 and count 3 more."}},"style":"drill"},
 "horaire_004": {"id":"medecine.horaire.004","quest":"medecine.horaire","skill":"MES-G01","type":"numeric","grade":2,"difficulty":1,"story":{"fr":"Le rendez-vous de Noah est à 2 h.","en":"Noah’s appointment is at 2 o’clock."},"prompt":{"fr":"Il dure 1 heure : à quelle heure finit-il ? Écris seulement l’heure.","en":"It lasts 1 hour: at what time does it end? Write only the hour."},"answer":{"kind":"numeric","value":3,"calc":"2+1"},"common_errors":[{"value":1,"misconception":"mis_subtract_instead_of_add","feedback":{"fr":"La visite continue : on avance sur l’horloge.","en":"The visit goes on, so we move forward on the clock."}},{"value":4,"misconception":"mis_off_by_one","feedback":{"fr":"Presque ! Avance d’une seule heure.","en":"Close! Move forward just one hour."}}],"hint":{"fr":"Avance d’une heure sur l’horloge.","en":"Move forward one hour on the clock."},"explain":{"fr":"2 h + 1 h = 3 h. La visite finit à 3 h.","en":"2:00 + 1 hour = 3:00. The visit ends at 3:00."},"tags":["time","duration","hours"],"status":"published","author":"numerix-p4b","version":1,"media":[{"role":"scene","asset":"a_9ad2d33dcc8c509dde96"}],"visual":{"kind":"clock","data":{"hour":2,"minute":0}},"reaction":{"right":{"fr":"2 h plus 1 heure : le rendez-vous de Noah finit à 3 h.","en":"2 o’clock plus 1 hour: Noah’s appointment ends at 3 o’clock."},"wrong":{"fr":"Avance d’une heure sur l’horloge à partir de 2 h.","en":"Move forward one hour on the clock from 2 o’clock."}}},
 "horaire_009": {"id":"medecine.horaire.009","quest":"medecine.horaire","skill":"MES-G01","type":"word","grade":2,"difficulty":4,"story":{"fr":"Le docteur reçoit un patient après l’autre.","en":"The doctor sees one patient after another."},"prompt":{"fr":"Noah a rendez-vous à 3 h 30. Le suivant a lieu 1 heure plus tard : à quelle heure ?","en":"Noah’s appointment is at 3:30. The next one is 1 hour later: at what time?"},"choices":[{"id":"a","text":{"fr":"5 h 30","en":"5:30"},"misconception":"mis_off_by_one"},{"id":"b","text":{"fr":"4 h","en":"4:00"},"misconception":"mis_partial_result"},{"id":"c","text":{"fr":"2 h 30","en":"2:30"},"misconception":"mis_subtract_instead_of_add"},{"id":"d","text":{"fr":"4 h 30","en":"4:30"}}],"answer":{"kind":"choice","correct":"d"},"hint":{"fr":"Ajoute l’heure, et garde les 30 minutes.","en":"Add the hour and keep the 30 minutes."},"explain":{"fr":"3 h 30 + 1 h = 4 h 30.","en":"3:30 + 1 hour = 4:30."},"tags":["time","add-hours","word-problem"],"status":"published","author":"numerix-p4b","version":1,"media":[{"role":"scene","asset":"a_9ad2d33dcc8c509dde96"}],"visual":{"kind":"clock","data":{"hour":3,"minute":30}},"reaction":{"right":{"fr":"3 h 30 plus une heure. Le patient suivant vient à 4 h 30.","en":"3:30 plus one hour: the next patient comes at 4:30."},"wrong":{"fr":"Ajoute une heure et garde les 30 minutes.","en":"Add one hour and keep the 30 minutes."}}},
 "horaire_011": {"id":"medecine.horaire.011","quest":"medecine.horaire","skill":"MES-G01","type":"order","grade":2,"difficulty":2,"story":{"fr":"Quatre rendez-vous sont notés pour la matinée.","en":"Four appointments are written down for the morning."},"prompt":{"fr":"Range les rendez-vous du plus tôt au plus tard.","en":"Put the appointments in order, earliest to latest."},"items":[{"id":"a","text":{"fr":"10 h 15","en":"10:15"},"key":"1015"},{"id":"b","text":{"fr":"7 h 45","en":"7:45"},"key":"745"},{"id":"c","text":{"fr":"9 h","en":"9:00"},"key":"900"},{"id":"d","text":{"fr":"8 h 30","en":"8:30"},"key":"830"}],"answer":{"kind":"order","sequence":["b","d","c","a"],"by":"asc","misconception":"mis_order_partial"},"hint":{"fr":"Regarde d’abord l’heure, puis les minutes.","en":"Look at the hour first, then the minutes."},"explain":{"fr":"7 h 45, 8 h 30, 9 h puis 10 h 15.","en":"7:45, 8:30, 9:00 then 10:15."},"tags":["time","ordering"],"status":"published","author":"numerix-p4b","version":1,"media":[{"role":"scene","asset":"a_9ad2d33dcc8c509dde96"}],"visual":{"kind":"grid","data":{"cols":4,"rows":1,"cells":[{"x":1,"y":1,"label":{"fr":"10 h 15","en":"10:15"}},{"x":2,"y":1,"label":{"fr":"7 h 45","en":"7:45"}},{"x":3,"y":1,"label":{"fr":"9 h","en":"9:00"}},{"x":4,"y":1,"label":{"fr":"8 h 30","en":"8:30"}}]}},"reaction":{"right":{"fr":"7 h 45, 8 h 30, 9 h, 10 h 15. Tes rendez-vous sont bien rangés.","en":"7:45, 8:30, 9:00, 10:15: your appointments are in order."},"wrong":{"fr":"Compare d’abord les heures, puis les minutes.","en":"Compare the hours first, then the minutes."}}},
 "horaire_012": {"id":"medecine.horaire.012","quest":"medecine.horaire","skill":"MES-G01","type":"match","grade":2,"difficulty":3,"story":{"fr":"Léa lit l’heure de deux façons.","en":"Lea reads the time in two ways."},"prompt":{"fr":"Relie chaque heure à ses mots.","en":"Match each time to its words."},"items":{"left":[{"id":"l1","text":{"fr":"3 h 30","en":"3:30"}},{"id":"l2","text":{"fr":"6 h 15","en":"6:15"}},{"id":"l3","text":{"fr":"9 h 45","en":"9:45"}}],"right":[{"id":"r1","text":{"fr":"six heures et quart","en":"quarter past six"}},{"id":"r2","text":{"fr":"dix heures moins le quart","en":"quarter to ten"}},{"id":"r3","text":{"fr":"trois heures et demie","en":"half past three"}}]},"answer":{"kind":"match","pairs":[["l1","r3"],["l2","r1"],["l3","r2"]],"misconception":"mis_match"},"hint":{"fr":"Pense à une demi-heure, un quart, un quart avant.","en":"Think of half past, quarter past, quarter to."},"explain":{"fr":"3 h 30 est trois heures et demie. 6 h 15 est six heures et quart. 9 h 45 est dix heures moins le quart.","en":"3:30 is half past three. 6:15 is quarter past six. 9:45 is quarter to ten."},"tags":["time","matching","words"],"status":"published","author":"numerix-p4b","version":1,"media":[{"role":"scene","asset":"a_9ad2d33dcc8c509dde96"}],"visual":{"kind":"grid","data":{"cols":3,"rows":1,"cells":[{"x":1,"y":1,"label":{"fr":"3 h 30","en":"3 h 30"}},{"x":2,"y":1,"label":{"fr":"6 h 15","en":"6 h 15"}},{"x":3,"y":1,"label":{"fr":"9 h 45","en":"9 h 45"}}]}},"reaction":{"right":{"fr":"Chaque heure a trouvé ses mots. Tu lis l’horloge de deux façons !","en":"Each time found its words. You can read the clock two ways!"},"wrong":{"fr":"Pense à 15 minutes pour un quart et 30 pour une demie.","en":"Think 15 minutes for a quarter and 30 for a half."}}},
 "rations_007": {"quest":"medecine.rations","skill":"ARI-OPE-A06a","type":"word","grade":4,"difficulty":5,"story":{"fr":"La clinique a 6 sacs de 25 croquettes. Trois chatons à adopter n’en reçoivent pas.","en":"The clinic has 6 bags of 25 pieces of kibble. Three kittens up for adoption get none."},"prompt":{"fr":"Elle donne 7 croquettes à chacun de ses 9 patients. Combien lui en reste-t-il ?","en":"She gives 7 pieces to each of her 9 patients. How many are left?"},"hint":{"fr":"Trouve le départ, puis ce qui est donné.","en":"Find the start, then what is given."},"explain":{"fr":"Départ : 6 × 25 = 150. Donné : 9 × 7 = 63. Reste : 150 - 63 = 87.","en":"Start: 6 × 25 = 150. Given: 9 × 7 = 63. Left: 150 - 63 = 87."},"tags":["multiplication","multi-step","extra-number"],"media":[{"role":"scene","criteria":{"world":"medecine","topic":"pet-meals","object":"storeroom-shelf","mood":"warm","kind":"illustration","setting":"clinic"}}],"status":"published","author":"numerix-content-medecine","version":1,"answer":{"kind":"numeric","value":87,"calc":"6*25-7*9"},"common_errors":[{"value":150,"misconception":"mis_partial_result","feedback":{"fr":"Tu as trouvé le total du départ. Il faut enlever ce qui est donné.","en":"You found the starting total. Take away what was given."}},{"value":63,"misconception":"mis_partial_result","feedback":{"fr":"Tu as trouvé ce qui est donné. Que reste-t-il ?","en":"You found what was given. What is left?"}}],"id":"medecine.rations.007","visual":{"kind":"pictograph","data":{"title":{"fr":"Sacs","en":"Bags"},"each":1,"rows":[{"label":{"fr":"sacs","en":"bags"},"count":6,"icon":"bag"}]}},"reaction":{"right":{"fr":"Bravo ! Départ : 6 × 25 = 150. Donné : 9 × 7 = 63. Reste : 150 - 63 = 87.","en":"Well done! Start: 6 × 25 = 150. Given: 9 × 7 = 63. Left: 150 - 63 = 87."},"wrong":{"fr":"Presque ! Trouve le départ, puis ce qui est donné.","en":"Almost! Find the start, then what is given."}}},
 "doses_002": {
  "id": "medecine.doses.002",
  "quest": "medecine.doses",
  "skill": "ARI-OPE-A05",
  "type": "numeric",
  "grade": 2,
  "difficulty": 2,
  "story": {
   "fr": "Noah remplit la boîte de friandises du chat.",
   "en": "Noah fills the cat’s treat box."
  },
  "prompt": {
   "fr": "La boîte doit contenir 15 friandises et en contient 9. Combien faut-il en ajouter ?",
   "en": "The box must hold 15 treats and holds 9. How many must be added?"
  },
  "math_text": "9 + ? = 15",
  "answer": {
   "kind": "numeric",
   "value": 6,
   "calc": "15-9"
  },
  "common_errors": [
   {
    "value": 24,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "On cherche ce qui manque : on ne réunit pas 15 et 9.",
     "en": "We look for what is missing, so we do not add 15 and 9."
    }
   },
   {
    "value": 5,
    "misconception": "mis_off_by_one",
    "feedback": {
     "fr": "Presque ! Recompte à partir de 9.",
     "en": "Close! Count again from 9."
    }
   }
  ],
  "hint": {
   "fr": "Avance de 9 jusqu’à 15 en comptant tes pas.",
   "en": "Hop from 9 up to 15 and count your hops."
  },
  "explain": {
   "fr": "9 + 6 = 15. Il manque donc 6 friandises.",
   "en": "9 + 6 = 15. So 6 treats are missing."
  },
  "tags": [
   "doses",
   "missing-term",
   "tablets"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_b8cfe25fe19da1d4904d"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "visual": {
   "kind": "numberline",
   "data": {
    "style": "vial",
    "max": 15,
    "segments": [
     {
      "value": 9,
      "tone": "a"
     }
    ],
    "unit": {
     "fr": "friandises",
     "en": "treats"
    },
    "after": {
     "segments": [
      {
       "value": 6,
       "tone": "good"
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "Il manque 6 friandises pour arriver à 15. Noah peut compléter la boîte !",
    "en": "6 treats are missing to reach 15. Noah can fill the box!"
   },
   "wrong": {
    "fr": "Pars de 9 et compte jusqu’à 15.",
    "en": "Start at 9 and count up to 15."
   }
  },
  "style": "drill"
 },
 "doses_003": {
  "id": "medecine.doses.003",
  "quest": "medecine.doses",
  "skill": "ARI-OPE-A05",
  "type": "numeric",
  "grade": 2,
  "difficulty": 3,
  "story": {
   "fr": "Un chat se fait soigner pendant la journée.",
   "en": "A cat is being cared for during the day."
  },
  "prompt": {
   "fr": "Il doit recevoir 30 gouttes en tout. Il en a eu 14 le matin : combien de gouttes le soir ?",
   "en": "He must get 30 drops in all. He got 14 in the morning: how many drops in the evening?"
  },
  "math_text": "14 + ? = 30",
  "answer": {
   "kind": "numeric",
   "value": 16,
   "calc": "30-14"
  },
  "common_errors": [
   {
    "value": 44,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "Il faut trouver le reste, pas le total plus grand.",
     "en": "We need what is left, not a bigger total."
    }
   },
   {
    "value": 24,
    "misconception": "mis_forgot_borrow",
    "feedback": {
     "fr": "Attention à l’emprunt : 30 - 14 demande de défaire une dizaine.",
     "en": "Watch the borrowing: 30 - 14 means breaking a ten."
    }
   }
  ],
  "hint": {
   "fr": "Passe par 20 : de 14 à 20, puis de 20 à 30.",
   "en": "Go through 20: from 14 to 20, then from 20 to 30."
  },
  "explain": {
   "fr": "De 14 à 20, il y a 6. De 20 à 30, il y a 10. 6 + 10 = 16.",
   "en": "From 14 to 20 is 6. From 20 to 30 is 10. 6 + 10 = 16."
  },
  "tags": [
   "doses",
   "missing-term",
   "regroup"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_1052c940a2ad9c143cdc"
   }
  ],
  "visual": {
   "kind": "numberline",
   "data": {
    "style": "vial",
    "max": 30,
    "segments": [
     {
      "value": 14,
      "tone": "a"
     }
    ],
    "unit": {
     "fr": "gouttes",
     "en": "drops"
    },
    "after": {
     "segments": [
      {
       "value": 16,
       "tone": "good"
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "14 le matin, 16 le soir : le chat a ses 30 gouttes.",
    "en": "14 in the morning, 16 in the evening: the cat gets its 30 drops."
   },
   "wrong": {
    "fr": "Cherche ce qui manque à 14 pour arriver à 30.",
    "en": "Find what 14 needs to reach 30."
   }
  },
  "style": "drill"
 },
 "doses_004": {
  "id": "medecine.doses.004",
  "quest": "medecine.doses",
  "skill": "ARI-OPE-A05",
  "type": "choice",
  "grade": 2,
  "difficulty": 2,
  "story": {
   "fr": "Léa remplit la fiche du chiot.",
   "en": "Lea fills in the puppy’s card."
  },
  "prompt": {
   "fr": "Le chiot doit recevoir 40 gouttes et en a eu 25. Combien de gouttes manquent-elles ?",
   "en": "The puppy must get 40 drops and had 25. How many drops are missing?"
  },
  "choices": [
   {
    "id": "a",
    "text": {
     "fr": "65",
     "en": "65"
    },
    "misconception": "mis_add_instead_of_subtract"
   },
   {
    "id": "b",
    "text": {
     "fr": "15",
     "en": "15"
    }
   },
   {
    "id": "c",
    "text": {
     "fr": "25",
     "en": "25"
    },
    "misconception": "mis_missing_term"
   },
   {
    "id": "d",
    "text": {
     "fr": "14",
     "en": "14"
    },
    "misconception": "mis_off_by_one"
   }
  ],
  "answer": {
   "kind": "choice",
   "correct": "b",
   "calc_choice": {
    "b": "40-25"
   }
  },
  "hint": {
   "fr": "Cherche ce qu’il faut ajouter à 25 pour avoir 40.",
   "en": "Find what to add to 25 to get 40."
  },
  "explain": {
   "fr": "25 + 15 = 40. Il manque 15 gouttes.",
   "en": "25 + 15 = 40. So 15 drops are missing."
  },
  "tags": [
   "doses",
   "missing-term"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_b8cfe25fe19da1d4904d"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "visual": {
   "kind": "numberline",
   "data": {
    "style": "vial",
    "max": 40,
    "segments": [
     {
      "value": 25,
      "tone": "a"
     }
    ],
    "unit": {
     "fr": "gouttes",
     "en": "drops"
    },
    "after": {
     "segments": [
      {
       "value": 15,
       "tone": "good"
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "Il manque 15 gouttes pour arriver à 40. La fiche du chiot est juste !",
    "en": "15 drops are missing to reach 40. The puppy’s chart is right!"
   },
   "wrong": {
    "fr": "Le chiot a eu 25 gouttes. Compte combien il faut pour arriver à 40.",
    "en": "The puppy had 25 drops. Count how many more reach 40."
   }
  },
  "style": "drill"
 },
 "doses_007": {
  "id": "medecine.doses.007",
  "quest": "medecine.doses",
  "skill": "ARI-OPE-A05",
  "type": "word",
  "grade": 2,
  "difficulty": 4,
  "story": {
   "fr": "Léa soigne un lapin enrhumé pendant trois jours.",
   "en": "Lea cares for a rabbit with a cold for three days."
  },
  "prompt": {
   "fr": "Sur 70 gouttes, Léa en donne 30, puis 25. Combien de gouttes reste-t-il ?",
   "en": "Out of 70 drops, Lea gives 30, then 25. How many drops are left?"
  },
  "answer": {
   "kind": "numeric",
   "value": 15,
   "calc": "70-30-25"
  },
  "common_errors": [
   {
    "value": 40,
    "misconception": "mis_partial_result",
    "feedback": {
     "fr": "Tu t’es arrêté à la première étape. Retire aussi les 25.",
     "en": "You stopped at the first step. Take away the 25 too."
    }
   },
   {
    "value": 125,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "Les gouttes données sont enlevées du total.",
     "en": "The drops given are taken away from the total."
    }
   }
  ],
  "hint": {
   "fr": "Enlève 30, puis enlève 25 du reste.",
   "en": "Take away 30, then take 25 from what is left."
  },
  "explain": {
   "fr": "70 - 30 = 40, puis 40 - 25 = 15.",
   "en": "70 - 30 = 40, then 40 - 25 = 15."
  },
  "tags": [
   "doses",
   "word-problem",
   "two-steps"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_1052c940a2ad9c143cdc"
   }
  ],
  "visual": {
   "kind": "numberline",
   "data": {
    "style": "vial",
    "max": 70,
    "segments": [
     {
      "value": 30,
      "tone": "a"
     },
     {
      "value": 25,
      "tone": "b"
     }
    ],
    "unit": {
     "fr": "gouttes",
     "en": "drops"
    },
    "after": {
     "segments": [
      {
       "value": 15,
       "tone": "good"
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "70 moins 30, puis moins 25 : il reste 15 gouttes pour le lapin.",
    "en": "70 minus 30, then minus 25: 15 drops are left for the rabbit."
   },
   "wrong": {
    "fr": "Enlève 30 gouttes, puis enlève encore 25.",
    "en": "Take away 30 drops, then take away 25 more."
   }
  },
  "style": "context"
 },
 "doses_008": {
  "id": "medecine.doses.008",
  "quest": "medecine.doses",
  "skill": "ARI-OPE-A05",
  "type": "truefalse",
  "grade": 2,
  "difficulty": 2,
  "story": {
   "fr": "Le chat a reçu 24 gouttes sur 30.",
   "en": "The cat has had 24 drops out of 30."
  },
  "prompt": {
   "fr": "Noah dit qu’il en manque 6. A-t-il raison ?",
   "en": "Noah says 6 are missing. Is he right?"
  },
  "math_text": "24 + ? = 30",
  "answer": {
   "kind": "truefalse",
   "value": true
  },
  "hint": {
   "fr": "Ajoute 6 à 24 et regarde si tu atteins 30.",
   "en": "Add 6 to 24 and see if you reach 30."
  },
  "explain": {
   "fr": "24 + 6 = 30, donc Noah a raison.",
   "en": "24 + 6 = 30, so Noah is right."
  },
  "tags": [
   "doses",
   "true-false"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_1052c940a2ad9c143cdc"
   }
  ],
  "visual": {
   "kind": "numberline",
   "data": {
    "style": "vial",
    "max": 30,
    "segments": [
     {
      "value": 24,
      "tone": "a"
     }
    ],
    "unit": {
     "fr": "gouttes",
     "en": "drops"
    },
    "after": {
     "segments": [
      {
       "value": 6,
       "tone": "good"
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "24 et 6 font 30. Noah a raison : il manque 6 gouttes.",
    "en": "24 and 6 make 30. Noah is right: 6 drops are missing."
   },
   "wrong": {
    "fr": "Ajoute 6 à 24. Arrives-tu à 30 ?",
    "en": "Add 6 to 24. Do you reach 30?"
   }
  },
  "style": "drill"
 },
 "poids_001": {
  "id": "medecine.poids.001",
  "quest": "medecine.poids",
  "skill": "MES-F03",
  "type": "numeric",
  "grade": 3,
  "difficulty": 1,
  "story": {
   "fr": "Léa pèse le chiot sur la balance de la clinique.",
   "en": "Lea weighs the puppy on the clinic scale."
  },
  "prompt": {
   "fr": "Le chiot pèse 3 kg. Combien de grammes cela fait-il ? (1 kg = 1000 g)",
   "en": "The puppy weighs 3 kg. How many grams is that? (1 kg = 1000 g)"
  },
  "answer": {
   "kind": "numeric",
   "value": 3000,
   "calc": "3*1000"
  },
  "common_errors": [
   {
    "value": 300,
    "misconception": "mis_place_value",
    "feedback": {
     "fr": "Un kilogramme vaut 1000 g, pas 100 g.",
     "en": "One kilogram is 1000 g, not 100 g."
    }
   },
   {
    "value": 3,
    "misconception": "mis_unit_ignored",
    "feedback": {
     "fr": "Il faut convertir les kilogrammes en grammes.",
     "en": "You need to change kilograms into grams."
    }
   }
  ],
  "hint": {
   "fr": "Chaque kilogramme vaut 1000 g. Compte 3 fois.",
   "en": "Each kilogram is worth 1000 g. Count 3 times."
  },
  "explain": {
   "fr": "1000 + 1000 + 1000 = 3000. Le chiot pèse 3000 g.",
   "en": "1000 + 1000 + 1000 = 3000. The puppy weighs 3000 g."
  },
  "tags": [
   "mass",
   "kg-to-g",
   "conversion"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_b8cfe25fe19da1d4904d"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Masse (kg)",
     "en": "Mass (kg)"
    },
    "bars": [
     {
      "label": {
       "fr": "chiot",
       "en": "puppy"
      },
      "value": 3,
      "icon": "dog"
     }
    ],
    "max": 4
   }
  },
  "reaction": {
   "right": {
    "fr": "3 kg, c’est 3000 g. Le chiot pèse bien ça sur la balance.",
    "en": "3 kg is 3000 g. The puppy weighs that much on the scale."
   },
   "wrong": {
    "fr": "Un kilogramme, c’est 1000 grammes. Compte 1000 trois fois.",
    "en": "One kilogram is 1000 grams. Count 1000 three times."
   }
  }
 },
 "poids_003": {
  "id": "medecine.poids.003",
  "quest": "medecine.poids",
  "skill": "MES-F03",
  "type": "numeric",
  "grade": 3,
  "difficulty": 3,
  "story": {
   "fr": "Un hamster et un cochon d’Inde sont pesés à la clinique.",
   "en": "A hamster and a guinea pig are weighed at the clinic."
  },
  "prompt": {
   "fr": "Le hamster pèse 150 g et le cochon d’Inde 900 g. Quelle masse en tout, en grammes ?",
   "en": "The hamster weighs 150 g and the guinea pig 900 g. What is the total mass in grams?"
  },
  "answer": {
   "kind": "numeric",
   "value": 1050,
   "calc": "150+900"
  },
  "common_errors": [
   {
    "value": 750,
    "misconception": "mis_subtract_instead_of_add",
    "feedback": {
     "fr": "On réunit les deux animaux : on additionne.",
     "en": "We put both animals together, so we add."
    }
   },
   {
    "value": 1005,
    "misconception": "mis_place_value",
    "feedback": {
     "fr": "Attention à la valeur de position des chiffres.",
     "en": "Watch the place value of the digits."
    }
   }
  ],
  "hint": {
   "fr": "Additionne les centaines, puis les dizaines.",
   "en": "Add the hundreds, then the tens."
  },
  "explain": {
   "fr": "150 + 900 = 1050. Les deux ensemble pèsent 1050 g.",
   "en": "150 + 900 = 1050. Together they weigh 1050 g."
  },
  "tags": [
   "mass",
   "add-grams"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_b8cfe25fe19da1d4904d"
   },
   {
    "role": "object",
    "asset": "a_26ab9c51f217a85473f7"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Masse (g)",
     "en": "Mass (g)"
    },
    "bars": [
     {
      "label": {
       "fr": "hamster",
       "en": "hamster"
      },
      "value": 150
     },
     {
      "label": {
       "fr": "cochon d’Inde",
       "en": "guinea pig"
      },
      "value": 900
     }
    ],
    "max": 1000
   }
  },
  "reaction": {
   "right": {
    "fr": "150 et 900 font 1050 g pour le hamster et le cochon d’Inde.",
    "en": "150 and 900 make 1050 g for the hamster and the guinea pig."
   },
   "wrong": {
    "fr": "Additionne les deux masses en grammes.",
    "en": "Add the two masses in grams."
   }
  }
 },
 "poids_006": {
  "id": "medecine.poids.006",
  "quest": "medecine.poids",
  "skill": "MES-F03",
  "type": "choice",
  "grade": 3,
  "difficulty": 3,
  "story": {
   "fr": "Quatre animaux attendent sur la balance.",
   "en": "Four animals wait on the scale."
  },
  "prompt": {
   "fr": "Quel animal est le plus lourd ?",
   "en": "Which animal is the heaviest?"
  },
  "choices": [
   {
    "id": "a",
    "text": {
     "fr": "Le chaton : 850 g",
     "en": "The kitten: 850 g"
    },
    "misconception": "mis_unit_ignored"
   },
   {
    "id": "b",
    "text": {
     "fr": "Le cochon d’Inde : 900 g",
     "en": "The guinea pig: 900 g"
    },
    "misconception": "mis_unit_ignored"
   },
   {
    "id": "c",
    "text": {
     "fr": "Le furet : 1500 g",
     "en": "The ferret: 1500 g"
    },
    "misconception": "mis_unit_ignored"
   },
   {
    "id": "d",
    "text": {
     "fr": "Le lapin : 2 kg",
     "en": "The rabbit: 2 kg"
    }
   }
  ],
  "answer": {
   "kind": "choice",
   "correct": "d"
  },
  "hint": {
   "fr": "Mets toutes les masses dans la même unité.",
   "en": "Put all the masses in the same unit."
  },
  "explain": {
   "fr": "2 kg = 2000 g. C’est plus que 1500 g, 900 g et 850 g.",
   "en": "2 kg = 2000 g. That is more than 1500 g, 900 g and 850 g."
  },
  "tags": [
   "mass",
   "compare",
   "units"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_1d3a33d8827b6969ec93"
   }
  ],
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Masse (g)",
     "en": "Mass (g)"
    },
    "bars": [
     {
      "label": {
       "fr": "chaton",
       "en": "kitten"
      },
      "value": 850,
      "icon": "cat"
     },
     {
      "label": {
       "fr": "lapin",
       "en": "rabbit"
      },
      "value": 2000,
      "icon": "rabbit"
     },
     {
      "label": {
       "fr": "furet",
       "en": "ferret"
      },
      "value": 1500
     },
     {
      "label": {
       "fr": "cochon d’Inde",
       "en": "guinea pig"
      },
      "value": 900
     }
    ],
    "max": 2000
   }
  },
  "reaction": {
   "right": {
    "fr": "Le lapin est le plus lourd : 2 kg, plus que les autres.",
    "en": "The rabbit is the heaviest: 2 kg, more than the others."
   },
   "wrong": {
    "fr": "Mets toutes les masses dans la même unité avant de comparer.",
    "en": "Put all the masses in the same unit before comparing."
   }
  }
 },
 "poids_014": {
  "id": "medecine.poids.014",
  "quest": "medecine.poids",
  "skill": "MES-F03",
  "type": "visual",
  "grade": 3,
  "difficulty": 3,
  "story": {
   "fr": "Le diagramme montre la masse de trois animaux, en kg.",
   "en": "The chart shows the mass of three animals, in kg."
  },
  "prompt": {
   "fr": "Combien de kg de plus le chat pèse-t-il que le lapin ?",
   "en": "How many more kg does the cat weigh than the rabbit?"
  },
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Masse en kg",
     "en": "Mass in kg"
    },
    "bars": [
     {
      "label": {
       "fr": "chiot",
       "en": "puppy"
      },
      "value": 3,
      "icon": "dog"
     },
     {
      "label": {
       "fr": "chat",
       "en": "cat"
      },
      "value": 4,
      "icon": "cat"
     },
     {
      "label": {
       "fr": "lapin",
       "en": "rabbit"
      },
      "value": 2,
      "icon": "rabbit"
     }
    ],
    "max": 5
   }
  },
  "answer": {
   "kind": "numeric",
   "value": 2,
   "calc": "4-2"
  },
  "common_errors": [
   {
    "value": 6,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "On compare : on cherche l’écart.",
     "en": "We compare, so we look for the gap."
    }
   },
   {
    "value": 4,
    "misconception": "mis_read_wrong_bar",
    "feedback": {
     "fr": "4 est la masse du chat. Cherche l’écart avec le lapin.",
     "en": "4 is the cat’s mass. Find the gap with the rabbit."
    }
   }
  ],
  "hint": {
   "fr": "Lis la barre du chat et celle du lapin.",
   "en": "Read the cat’s bar and the rabbit’s bar."
  },
  "explain": {
   "fr": "Le chat pèse 4 kg et le lapin 2 kg. 4 - 2 = 2.",
   "en": "The cat weighs 4 kg and the rabbit 2 kg. 4 - 2 = 2."
  },
  "tags": [
   "mass",
   "bar-chart",
   "compare"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_1d3a33d8827b6969ec93"
   }
  ],
  "reaction": {
   "right": {
    "fr": "Le chat pèse 4 kg et le lapin 2 kg. 2 kg de plus.",
    "en": "The cat weighs 4 kg and the rabbit 2 kg: 2 kg more."
   },
   "wrong": {
    "fr": "Regarde les barres du chat et du lapin et trouve l’écart.",
    "en": "Look at the cat and rabbit bars and find the gap."
   }
  }
 },
 "courbes_001": {
  "quest": "medecine.courbes",
  "skill": "STA-03b",
  "type": "visual",
  "grade": 4,
  "difficulty": 1,
  "story": {
   "fr": "Le thermomètre mural de la clinique est noté à chaque heure.",
   "en": "The clinic’s wall thermometer is noted every hour."
  },
  "prompt": {
   "fr": "Quelle est la température de la salle à 10 h ?",
   "en": "What is the room temperature at 10 o’clock?"
  },
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Température de la salle (°C)",
     "en": "Room temperature (°C)"
    },
    "bars": [
     {
      "label": {
       "fr": "8 h",
       "en": "8:00"
      },
      "value": 20
     },
     {
      "label": {
       "fr": "9 h",
       "en": "9:00"
      },
      "value": 21
     },
     {
      "label": {
       "fr": "10 h",
       "en": "10:00"
      },
      "value": 22
     },
     {
      "label": {
       "fr": "11 h",
       "en": "11:00"
      },
      "value": 24
     }
    ],
    "max": 26
   }
  },
  "hint": {
   "fr": "Va à 10 h sur le bas, puis monte jusqu’au haut de la barre.",
   "en": "Go to 10 on the bottom, then climb to the top of the bar."
  },
  "explain": {
   "fr": "À 10 h, la barre monte jusqu’à 22 degrés.",
   "en": "At 10 o’clock, the bar reaches 22 degrees."
  },
  "tags": [
   "line-graph",
   "temperature",
   "reading"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "room-thermometer",
     "object": "wall-thermometer",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 22,
   "calc": "22"
  },
  "common_errors": [
   {
    "value": 10,
    "misconception": "mis_read_scale",
    "feedback": {
     "fr": "10 est l’heure, pas la température. Lis la hauteur de la barre.",
     "en": "10 is the hour, not the temperature. Read the height of the bar."
    }
   }
  ],
  "id": "medecine.courbes.001",
  "reaction": {
   "right": {
    "fr": "Bravo ! À 10 h, la barre monte jusqu’à 22 degrés.",
    "en": "Well done! At 10 o’clock, the bar reaches 22 degrees."
   },
   "wrong": {
    "fr": "Presque ! Va à 10 h sur le bas, puis monte jusqu’au haut de la barre.",
    "en": "Almost! Go to 10 on the bottom, then climb to the top of the bar."
   }
  }
 },
 "courbes_003": {
  "quest": "medecine.courbes",
  "skill": "STA-03b",
  "type": "visual",
  "grade": 4,
  "difficulty": 3,
  "story": {
   "fr": "Léa pèse un chaton chaque semaine et note sa masse en grammes.",
   "en": "Lea weighs a kitten every week and notes the mass in grams."
  },
  "prompt": {
   "fr": "De combien de grammes a-t-il grandi entre la semaine 2 et la semaine 4 ?",
   "en": "By how many grams did he grow between week 2 and week 4?"
  },
  "visual": {
   "kind": "bars",
   "data": {
    "title": {
     "fr": "Masse du chaton (g)",
     "en": "Kitten mass (g)"
    },
    "bars": [
     {
      "label": {
       "fr": "semaine 1",
       "en": "week 1"
      },
      "value": 300
     },
     {
      "label": {
       "fr": "semaine 2",
       "en": "week 2"
      },
      "value": 380
     },
     {
      "label": {
       "fr": "semaine 3",
       "en": "week 3"
      },
      "value": 470
     },
     {
      "label": {
       "fr": "semaine 4",
       "en": "week 4"
      },
      "value": 560
     }
    ],
    "max": 600
   }
  },
  "hint": {
   "fr": "Lis la masse de la semaine 4, puis celle de la semaine 2.",
   "en": "Read the mass of week 4, then of week 2."
  },
  "explain": {
   "fr": "Semaine 4 : 560 g. Semaine 2 : 380 g. 560 - 380 = 180 g.",
   "en": "Week 4: 560 g. Week 2: 380 g. 560 - 380 = 180 g."
  },
  "tags": [
   "line-graph",
   "difference",
   "kitten"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "kitten-growth",
     "object": "kitten-scale",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 180,
   "calc": "560-380"
  },
  "common_errors": [
   {
    "value": 940,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "On cherche l’écart entre deux semaines : on soustrait.",
     "en": "We look for the gap between two weeks, so we subtract."
    }
   },
   {
    "value": 90,
    "misconception": "mis_partial_result",
    "feedback": {
     "fr": "Tu as comparé deux semaines qui se suivent. Regarde les semaines 2 et 4.",
     "en": "You compared two weeks in a row. Look at weeks 2 and 4."
    }
   }
  ],
  "id": "medecine.courbes.003",
  "reaction": {
   "right": {
    "fr": "Bravo ! Semaine 4 : 560 g. Semaine 2 : 380 g. 560 - 380 = 180 g.",
    "en": "Well done! Week 4: 560 g. Week 2: 380 g. 560 - 380 = 180 g."
   },
   "wrong": {
    "fr": "Presque ! Lis la masse de la semaine 4, puis celle de la semaine 2.",
    "en": "Almost! Read the mass of week 4, then of week 2."
   }
  }
 },
 "horaire_005": {
  "id": "medecine.horaire.005",
  "quest": "medecine.horaire",
  "skill": "MES-G01",
  "type": "numeric",
  "grade": 2,
  "difficulty": 2,
  "story": {
   "fr": "Léa écoute les consignes du docteur.",
   "en": "Lea listens to the doctor’s instructions."
  },
  "prompt": {
   "fr": "Combien de minutes y a-t-il dans une demi-heure ?",
   "en": "How many minutes are there in half an hour?"
  },
  "answer": {
   "kind": "numeric",
   "value": 30,
   "calc": "60/2"
  },
  "common_errors": [
   {
    "value": 50,
    "misconception": "mis_time_base",
    "feedback": {
     "fr": "Une heure vaut 60 minutes, pas 100.",
     "en": "An hour is 60 minutes, not 100."
    }
   },
   {
    "value": 60,
    "misconception": "mis_unit_confusion",
    "feedback": {
     "fr": "60 minutes, c’est une heure entière.",
     "en": "60 minutes is a whole hour."
    }
   }
  ],
  "hint": {
   "fr": "Une heure vaut 60 minutes. Prends-en la moitié.",
   "en": "An hour is 60 minutes. Take half of it."
  },
  "explain": {
   "fr": "60 ÷ 2 = 30. Une demi-heure dure 30 minutes.",
   "en": "60 ÷ 2 = 30. Half an hour is 30 minutes."
  },
  "tags": [
   "time",
   "minutes",
   "half-hour"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_9ad2d33dcc8c509dde96"
   }
  ],
  "visual": {
   "kind": "numberline",
   "data": {
    "min": 0,
    "max": 60,
    "step": 10,
    "labels": [
     0,
     60
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "Une demi-heure, c’est 30 minutes. La moitié de 60 !",
    "en": "Half an hour is 30 minutes. Half of 60!"
   },
   "wrong": {
    "fr": "Une heure a 60 minutes. Prends-en la moitié.",
    "en": "An hour has 60 minutes. Take half of it."
   }
  }
 },
 "horaire_008": {
  "id": "medecine.horaire.008",
  "quest": "medecine.horaire",
  "skill": "MES-G01",
  "type": "choice",
  "grade": 2,
  "difficulty": 3,
  "story": {
   "fr": "La clinique des animaux ouvre le matin.",
   "en": "The animal clinic opens in the morning."
  },
  "prompt": {
   "fr": "Elle ouvre à 9 h et ferme à 12 h. Combien d’heures est-elle ouverte ?",
   "en": "It opens at 9:00 and closes at 12:00. For how many hours is it open?"
  },
  "choices": [
   {
    "id": "a",
    "text": {
     "fr": "21",
     "en": "21"
    },
    "misconception": "mis_add_instead_of_subtract"
   },
   {
    "id": "b",
    "text": {
     "fr": "4",
     "en": "4"
    },
    "misconception": "mis_off_by_one"
   },
   {
    "id": "c",
    "text": {
     "fr": "3",
     "en": "3"
    }
   },
   {
    "id": "d",
    "text": {
     "fr": "2",
     "en": "2"
    },
    "misconception": "mis_off_by_one"
   }
  ],
  "answer": {
   "kind": "choice",
   "correct": "c",
   "calc_choice": {
    "c": "12-9"
   }
  },
  "hint": {
   "fr": "Compte les heures de 9 h jusqu’à 12 h.",
   "en": "Count the hours from 9:00 up to 12:00."
  },
  "explain": {
   "fr": "De 9 h à 12 h : 10 h, 11 h, 12 h. Cela fait 3 heures.",
   "en": "From 9:00 to 12:00: 10, 11, 12. That is 3 hours."
  },
  "tags": [
   "time",
   "duration",
   "word-problem"
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "media": [
   {
    "role": "scene",
    "asset": "a_9ad2d33dcc8c509dde96"
   }
  ],
  "visual": {
   "kind": "numberline",
   "data": {
    "min": 8,
    "max": 13,
    "step": 1,
    "labels": [
     9,
     10,
     11,
     12
    ],
    "pins": [
     {
      "value": 9,
      "icon": "sun",
      "label": {
       "fr": "ouverture",
       "en": "opens"
      }
     },
     {
      "value": 12,
      "label": {
       "fr": "fermeture",
       "en": "closes"
      }
     }
    ],
    "after": {
     "hops": [
      {
       "from": 9,
       "to": 10,
       "label": {
        "fr": "+1 h",
        "en": "+1 h"
       }
      },
      {
       "from": 10,
       "to": 11,
       "label": {
        "fr": "+1 h",
        "en": "+1 h"
       }
      },
      {
       "from": 11,
       "to": 12,
       "label": {
        "fr": "+1 h",
        "en": "+1 h"
       }
      }
     ]
    }
   }
  },
  "reaction": {
   "right": {
    "fr": "De 9 h à 12 h, la clinique est ouverte 3 heures.",
    "en": "From 9 to 12, the clinic is open 3 hours."
   },
   "wrong": {
    "fr": "Compte les heures de 9 jusqu’à 12 sur la ligne.",
    "en": "Count the hours from 9 up to 12 on the line."
   }
  }
 },
 "bonds_002": {
  "quest": "medecine.bonds",
  "skill": "ARI-SEN-A01c",
  "type": "choice",
  "grade": 1,
  "difficulty": 2,
  "story": {
   "fr": "Noah colle des étoiles de courage, 5 à la fois.",
   "en": "Noah sticks courage stars on a chart, 5 at a time."
  },
  "prompt": {
   "fr": "Il compte 5, 10, 15, 20. Quel nombre suit ?",
   "en": "He counts 5, 10, 15, 20. Which number follows?"
  },
  "hint": {
   "fr": "Chaque bond ajoute 5.",
   "en": "Each jump adds 5."
  },
  "explain": {
   "fr": "On ajoute 5 à chaque fois : après 20 vient 25.",
   "en": "We add 5 each time: after 20 comes 25."
  },
  "tags": [
   "skip-count",
   "fives",
   "stars"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "supply-shelf",
     "object": "star-chart",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "choices": [
   {
    "id": "a",
    "text": {
     "fr": "25",
     "en": "25"
    }
   },
   {
    "id": "b",
    "text": {
     "fr": "22",
     "en": "22"
    },
    "misconception": "mis_pattern_wrong_rule"
   },
   {
    "id": "c",
    "text": {
     "fr": "21",
     "en": "21"
    },
    "misconception": "mis_off_by_one"
   },
   {
    "id": "d",
    "text": {
     "fr": "30",
     "en": "30"
    },
    "misconception": "mis_skip_count"
   }
  ],
  "answer": {
   "kind": "choice",
   "correct": "a",
   "calc_choice": {
    "a": "20+5"
   }
  },
  "id": "medecine.bonds.002",
  "visual": {
   "kind": "numberline",
   "data": {
    "min": 0,
    "max": 30,
    "step": 5,
    "labels": [
     5,
     10,
     15,
     20
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "Bravo ! On ajoute 5 à chaque fois : après 20 vient 25.",
    "en": "Well done! We add 5 each time: after 20 comes 25."
   },
   "wrong": {
    "fr": "Presque ! Chaque bond ajoute 5.",
    "en": "Almost! Each jump adds 5."
   }
  }
 },
 "bonds_004": {
  "quest": "medecine.bonds",
  "skill": "ARI-SEN-A01c",
  "type": "truefalse",
  "grade": 1,
  "difficulty": 3,
  "story": {
   "fr": "Léa compte de 2 en 2 devant les gants.",
   "en": "Lea counts by 2s in front of the gloves."
  },
  "prompt": {
   "fr": "Léa compte : 2, 4, 6, 9, 10. Vrai ou faux : c’est juste.",
   "en": "Lea counts: 2, 4, 6, 9, 10. True or false: that is right."
  },
  "hint": {
   "fr": "Chaque nombre est 2 de plus que le précédent.",
   "en": "Each number is 2 more than the one before."
  },
  "explain": {
   "fr": "Après 6 vient 8, pas 9. Il faut compter 2, 4, 6, 8, 10.",
   "en": "After 6 comes 8, not 9. We must count 2, 4, 6, 8, 10."
  },
  "tags": [
   "skip-count",
   "true-false",
   "twos"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "supply-shelf",
     "object": "counting-gloves",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "truefalse",
   "value": false,
   "misconception": "mis_skip_count"
  },
  "id": "medecine.bonds.004",
  "visual": {
   "kind": "numberline",
   "data": {
    "min": 0,
    "max": 12,
    "step": 2,
    "labels": [
     2,
     4,
     6
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "Bravo ! Après 6 vient 8, pas 9. Il faut compter 2, 4, 6, 8, 10.",
    "en": "Well done! After 6 comes 8, not 9. We must count 2, 4, 6, 8, 10."
   },
   "wrong": {
    "fr": "Presque ! Chaque nombre est 2 de plus que le précédent.",
    "en": "Almost! Each number is 2 more than the one before."
   }
  }
 },
 "bonds_008": {
  "quest": "medecine.bonds",
  "skill": "ARI-SEN-A01c",
  "type": "numeric",
  "grade": 1,
  "difficulty": 3,
  "story": {
   "fr": "Léa range des gants de la clinique.",
   "en": "Lea tidies the clinic gloves."
  },
  "prompt": {
   "fr": "Un gant a 5 doigts. Combien de doigts pour 4 gants ?",
   "en": "A glove has 5 fingers. How many fingers for 4 gloves?"
  },
  "visual": {
   "kind": "pictograph",
   "data": {
    "title": {
     "fr": "Gants",
     "en": "Gloves"
    },
    "each": 1,
    "rows": [
     {
      "label": {
       "fr": "gants",
       "en": "gloves"
      },
      "count": 4,
      "icon": "glove"
     }
    ]
   }
  },
  "hint": {
   "fr": "Compte de 5 en 5, un bond par gant.",
   "en": "Count by 5s, one jump for each glove."
  },
  "explain": {
   "fr": "5, 10, 15, 20 : quatre gants ont 20 doigts.",
   "en": "5, 10, 15, 20: four gloves have 20 fingers."
  },
  "tags": [
   "skip-count",
   "fives",
   "gloves"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "supply-shelf",
     "object": "glove-fingers",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 20,
   "calc": "5+5+5+5"
  },
  "common_errors": [
   {
    "value": 9,
    "misconception": "mis_add_instead_of_multiply",
    "feedback": {
     "fr": "Chaque gant compte 5 doigts : compte de 5 en 5.",
     "en": "Each glove has 5 fingers: count by 5s."
    }
   },
   {
    "value": 15,
    "misconception": "mis_skip_count",
    "feedback": {
     "fr": "Il manque un bond de 5. Recompte les gants.",
     "en": "One jump of 5 is missing. Count the gloves again."
    }
   }
  ],
  "id": "medecine.bonds.008",
  "reaction": {
   "right": {
    "fr": "Bravo ! 5, 10, 15, 20 : quatre gants ont 20 doigts.",
    "en": "Well done! 5, 10, 15, 20: four gloves have 20 fingers."
   },
   "wrong": {
    "fr": "Presque ! Compte de 5 en 5, un bond par gant.",
    "en": "Almost! Count by 5s, one jump for each glove."
   }
  }
 },
 "salle_002": {
  "quest": "medecine.salle",
  "skill": "MES-G01",
  "type": "visual",
  "grade": 1,
  "difficulty": 1,
  "story": {
   "fr": "Léa regarde la grande horloge de la salle d’attente.",
   "en": "Lea looks at the big waiting room clock."
  },
  "prompt": {
   "fr": "Quelle heure est-il ? Écris l’heure, sans les minutes.",
   "en": "What time is it? Write the hour, without minutes."
  },
  "visual": {
   "kind": "clock",
   "data": {
    "hour": 7,
    "minute": 0
   }
  },
  "hint": {
   "fr": "La petite aiguille dit l’heure.",
   "en": "The short hand tells the hour."
  },
  "explain": {
   "fr": "La petite aiguille est sur le 7 : il est 7 h.",
   "en": "The short hand is on 7: it is 7 o’clock."
  },
  "tags": [
   "clock",
   "hour",
   "numeric"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "waiting-room-clock",
     "object": "wall-clock-seven",
     "mood": "warm",
     "kind": "illustration",
     "setting": "waiting-room"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 7,
   "calc": "7"
  },
  "common_errors": [
   {
    "value": 12,
    "misconception": "mis_clock_hands",
    "feedback": {
     "fr": "La grande aiguille est sur le 12. L’heure se lit sur la petite aiguille.",
     "en": "The long hand is on 12. The hour is read on the short hand."
    }
   }
  ],
  "id": "medecine.salle.002",
  "reaction": {
   "right": {
    "fr": "Bravo ! La petite aiguille est sur le 7 : il est 7 h.",
    "en": "Well done! The short hand is on 7: it is 7 o’clock."
   },
   "wrong": {
    "fr": "Presque ! La petite aiguille dit l’heure.",
    "en": "Almost! The short hand tells the hour."
   }
  }
 },
 "horaire_013": {
  "id": "medecine.horaire.013",
  "quest": "medecine.horaire",
  "skill": "MES-G01",
  "type": "visual",
  "grade": 2,
  "difficulty": 3,
  "story": {
   "fr": "Léa attend l’heure de son rendez-vous.",
   "en": "Lea waits for the time of her appointment."
  },
  "prompt": {
   "fr": "Combien de minutes après l’heure la grande aiguille montre-t-elle ?",
   "en": "How many minutes past the hour does the long hand show?"
  },
  "visual": {
   "kind": "clock",
   "data": {
    "hour": 7,
    "minute": 30
   }
  },
  "answer": {
   "kind": "numeric",
   "value": 30,
   "calc": "6*5"
  },
  "common_errors": [
   {
    "value": 6,
    "misconception": "mis_clock_hands",
    "feedback": {
     "fr": "6 est le nombre sous l’aiguille. Compte de 5 en 5.",
     "en": "6 is the number under the hand. Count by 5s."
    }
   },
   {
    "value": 7,
    "misconception": "mis_clock_hands",
    "feedback": {
     "fr": "7 est l’heure, montrée par la petite aiguille.",
     "en": "7 is the hour, shown by the short hand."
    }
   }
  ],
  "hint": {
   "fr": "La grande aiguille montre les minutes. Compte par 5.",
   "en": "The long hand shows the minutes. Count by 5s."
  },
  "explain": {
   "fr": "La grande aiguille est sur le 6. 6 fois 5 minutes, ça fait 30 minutes.",
   "en": "The long hand is on the 6. 6 times 5 minutes is 30 minutes."
  },
  "tags": [
   "clock",
   "minutes",
   "skip-count"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_ac1857d889a14047cef5"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "reaction": {
   "right": {
    "fr": "La grande aiguille montre 30 minutes après l’heure.",
    "en": "The long hand shows 30 minutes past the hour."
   },
   "wrong": {
    "fr": "Chaque nombre vaut 5 minutes. Compte de 5 en 5 depuis le 12.",
    "en": "Each number is 5 minutes. Count in 5s from the 12."
   }
  }
 },
 "rations_005": {
  "quest": "medecine.rations",
  "skill": "ARI-OPE-A06a",
  "type": "estimate",
  "grade": 4,
  "difficulty": 4,
  "story": {
   "fr": "La clinique reçoit une livraison de croquettes pour le mois.",
   "en": "The clinic gets a monthly delivery of kibble."
  },
  "prompt": {
   "fr": "Il y a 9 sacs de 48 croquettes. Environ combien de croquettes en tout ?",
   "en": "There are 9 bags of 48 pieces. About how many pieces in all?"
  },
  "hint": {
   "fr": "Arrondis 48 à 50, puis multiplie.",
   "en": "Round 48 to 50, then multiply."
  },
  "explain": {
   "fr": "48 est proche de 50. 9 × 50 = 450, donc environ 450 croquettes.",
   "en": "48 is near 50. 9 × 50 = 450, so about 450 pieces."
  },
  "tags": [
   "multiplication",
   "estimate",
   "kibble"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "pet-meals",
     "object": "delivery-pallet",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "range",
   "min": 400,
   "max": 480,
   "exact_for_check": 432,
   "calc": "9*48"
  },
  "common_errors": [
   {
    "value": 57,
    "misconception": "mis_add_instead_of_multiply",
    "feedback": {
     "fr": "Neuf sacs égaux : on multiplie, on n’ajoute pas.",
     "en": "Nine equal bags: we multiply, we do not add."
    }
   }
  ],
  "id": "medecine.rations.005",
  "visual": {
   "kind": "pictograph",
   "data": {
    "title": {
     "fr": "Sacs",
     "en": "Bags"
    },
    "each": 1,
    "rows": [
     {
      "label": {
       "fr": "sacs",
       "en": "bags"
      },
      "count": 9,
      "icon": "bag"
     }
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "Bravo ! 48 est proche de 50. 9 × 50 = 450, donc environ 450 croquettes.",
    "en": "Well done! 48 is near 50. 9 × 50 = 450, so about 450 pieces."
   },
   "wrong": {
    "fr": "Presque ! Arrondis 48 à 50, puis multiplie.",
    "en": "Almost! Round 48 to 50, then multiply."
   }
  }
 },
 "tapis_006": {
  "quest": "medecine.tapis",
  "skill": "MES-B01b",
  "type": "estimate",
  "grade": 4,
  "difficulty": 4,
  "story": {
   "fr": "La clinique veut carreler une grande salle de soins.",
   "en": "The clinic wants to tile a big treatment room."
  },
  "prompt": {
   "fr": "La salle a 9 rangées de 21 carreaux. Environ combien de carreaux en tout ?",
   "en": "The room has 9 rows of 21 tiles. About how many tiles in all?"
  },
  "hint": {
   "fr": "Arrondis 21 à 20, puis multiplie.",
   "en": "Round 21 to 20, then multiply."
  },
  "explain": {
   "fr": "21 est proche de 20. 9 × 20 = 180, donc environ 180 carreaux.",
   "en": "21 is near 20. 9 × 20 = 180, so about 180 tiles."
  },
  "tags": [
   "area",
   "estimate",
   "tiles"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "waiting-room-floor",
     "object": "big-room-tiles",
     "mood": "warm",
     "kind": "illustration",
     "setting": "treatment-room"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "range",
   "min": 172,
   "max": 207,
   "exact_for_check": 189,
   "calc": "9*21"
  },
  "common_errors": [
   {
    "value": 30,
    "misconception": "mis_add_instead_of_multiply",
    "feedback": {
     "fr": "Neuf rangées égales : on multiplie.",
     "en": "Nine equal rows: we multiply."
    }
   }
  ],
  "id": "medecine.tapis.006",
  "visual": {
   "kind": "grid",
   "data": {
    "cols": 21,
    "rows": 9,
    "cells": [
     {
      "x": 1,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 1,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 2,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 3,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 4,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 5,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 6,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 7,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 8,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 1,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 2,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 3,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 4,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 5,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 6,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 7,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 8,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 9,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 10,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 11,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 12,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 13,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 14,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 15,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 16,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 17,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 18,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 19,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 20,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     },
     {
      "x": 21,
      "y": 9,
      "label": {
       "fr": "img:tile",
       "en": "img:tile"
      }
     }
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "Bravo ! 21 est proche de 20. 9 × 20 = 180, donc environ 180 carreaux.",
    "en": "Well done! 21 is near 20. 9 × 20 = 180, so about 180 tiles."
   },
   "wrong": {
    "fr": "Presque ! Arrondis 21 à 20, puis multiplie.",
    "en": "Almost! Round 21 to 20, then multiply."
   }
  }
 },
 "pansements_001": {
  "id": "medecine.pansements.001",
  "quest": "medecine.pansements",
  "skill": "ARI-OPE-A03b",
  "type": "numeric",
  "grade": 3,
  "difficulty": 1,
  "story": {
   "fr": "Léa range des boîtes de pansements dans la trousse.",
   "en": "Lea puts boxes of bandages in the kit."
  },
  "prompt": {
   "fr": "Il y a 3 boîtes. Chaque boîte contient 5 pansements. Combien de pansements en tout ?",
   "en": "There are 3 boxes. Each box holds 5 bandages. How many bandages in all?"
  },
  "answer": {
   "kind": "numeric",
   "value": 15,
   "calc": "3*5"
  },
  "common_errors": [
   {
    "value": 8,
    "misconception": "mis_add_instead_of_multiply",
    "feedback": {
     "fr": "Trois groupes égaux : on multiplie.",
     "en": "Three equal groups: we multiply."
    }
   },
   {
    "value": 14,
    "misconception": "mis_off_by_one",
    "feedback": {
     "fr": "Presque ! Compte par bonds de 5.",
     "en": "Close! Count by jumps of 5."
    }
   }
  ],
  "hint": {
   "fr": "Compte par bonds de 5, trois fois.",
   "en": "Count by jumps of 5, three times."
  },
  "explain": {
   "fr": "5, 10, 15. Trois boîtes de 5 font 15 pansements.",
   "en": "5, 10, 15. Three boxes of 5 make 15 bandages."
  },
  "tags": [
   "bandages",
   "multiplication",
   "groups"
  ],
  "media": [
   {
    "role": "scene",
    "asset": "a_e22e56f2116e3fd7f5a4"
   }
  ],
  "status": "published",
  "author": "numerix-p4b",
  "version": 1,
  "visual": {
   "kind": "grid",
   "data": {
    "cols": 5,
    "rows": 3,
    "cells": [
     {
      "x": 1,
      "y": 1,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 2,
      "y": 1,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 3,
      "y": 1,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 4,
      "y": 1,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 5,
      "y": 1,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 1,
      "y": 2,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 2,
      "y": 2,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 3,
      "y": 2,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 4,
      "y": 2,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 5,
      "y": 2,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 1,
      "y": 3,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 2,
      "y": 3,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 3,
      "y": 3,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 4,
      "y": 3,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     },
     {
      "x": 5,
      "y": 3,
      "label": {
       "fr": "img:bandage",
       "en": "img:bandage"
      }
     }
    ]
   }
  },
  "reaction": {
   "right": {
    "fr": "3 boîtes de 5 pansements : Léa en a 15 dans sa trousse.",
    "en": "3 boxes of 5 bandages: Léa has 15 in her kit."
   },
   "wrong": {
    "fr": "Compte les pansements d’une boîte, puis répète 3 fois.",
    "en": "Count the bandages in one box, then repeat 3 times."
   }
  }
 },
 "registre_002": {
  "quest": "medecine.registre",
  "skill": "STA-03a",
  "type": "visual",
  "grade": 1,
  "difficulty": 2,
  "story": {
   "fr": "Noah lit le registre de la semaine.",
   "en": "Noah reads the visit book for the week."
  },
  "prompt": {
   "fr": "Combien de chats de plus que de lapins ?",
   "en": "How many more cats than rabbits?"
  },
  "visual": {
   "kind": "pictograph",
   "data": {
    "title": {
     "fr": "Visiteurs",
     "en": "Visitors"
    },
    "each": 1,
    "rows": [
     {
      "label": {
       "fr": "chiens",
       "en": "dogs"
      },
      "count": 4,
      "icon": "dog"
     },
     {
      "label": {
       "fr": "chats",
       "en": "cats"
      },
      "count": 7,
      "icon": "cat"
     },
     {
      "label": {
       "fr": "lapins",
       "en": "rabbits"
      },
      "count": 5,
      "icon": "rabbit"
     }
    ]
   }
  },
  "hint": {
   "fr": "Compte les chats, puis les lapins.",
   "en": "Count the cats, then the rabbits."
  },
  "explain": {
   "fr": "Il y a 7 chats et 5 lapins. 7 - 5 = 2 chats de plus.",
   "en": "There are 7 cats and 5 rabbits. 7 - 5 = 2 more cats."
  },
  "tags": [
   "pictograph",
   "compare",
   "registry"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "visit-book",
     "object": "cat-row-longest",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 2,
   "calc": "7-5"
  },
  "common_errors": [
   {
    "value": 12,
    "misconception": "mis_add_instead_of_subtract",
    "feedback": {
     "fr": "On compare les lignes : on cherche l’écart.",
     "en": "We compare the rows, so we look for the gap."
    }
   },
   {
    "value": 7,
    "misconception": "mis_read_wrong_bar",
    "feedback": {
     "fr": "Tu as compté une seule ligne. Compare-les.",
     "en": "You counted one row only. Compare them."
    }
   }
  ],
  "id": "medecine.registre.002",
  "reaction": {
   "right": {
    "fr": "Bravo ! Il y a 7 chats et 5 lapins. 7 - 5 = 2 chats de plus.",
    "en": "Well done! There are 7 cats and 5 rabbits. 7 - 5 = 2 more cats."
   },
   "wrong": {
    "fr": "Presque ! Compte les chats, puis les lapins.",
    "en": "Almost! Count the cats, then the rabbits."
   }
  }
 },
 "peluches_001": {
  "quest": "medecine.peluches",
  "skill": "ARI-OPE-A02a",
  "type": "numeric",
  "grade": 1,
  "difficulty": 1,
  "story": {
   "fr": "Léa soigne l’ourson de la clinique de jouets. Il a 3 pansements.",
   "en": "Lea looks after the teddy at the toy clinic. He has 3 bandages."
  },
  "prompt": {
   "fr": "Léa en colle 4 de plus. Combien en tout ?",
   "en": "Lea sticks on 4 more. How many in all?"
  },
  "math_text": "3 + 4 = ?",
  "visual": {
   "kind": "pictograph",
   "data": {
    "title": {
     "fr": "Pansements",
     "en": "Bandages"
    },
    "each": 1,
    "rows": [
     {
      "label": {
       "fr": "déjà posés",
       "en": "already on"
      },
      "count": 3,
      "icon": "bandage"
     },
     {
      "label": {
       "fr": "à ajouter",
       "en": "to add"
      },
      "count": 4,
      "icon": "bandage"
     }
    ]
   }
  },
  "hint": {
   "fr": "Compte 3, puis continue de compter.",
   "en": "Count 3, then keep counting on."
  },
  "explain": {
   "fr": "3 et 4 font 7. L’ourson a 7 pansements.",
   "en": "3 and 4 make 7. The teddy has 7 bandages."
  },
  "tags": [
   "addition",
   "bandages",
   "teddy"
  ],
  "media": [
   {
    "role": "scene",
    "criteria": {
     "world": "medecine",
     "topic": "toy-clinic",
     "object": "teddy-bear-bandages",
     "mood": "warm",
     "kind": "illustration",
     "setting": "clinic"
    }
   }
  ],
  "status": "published",
  "author": "numerix-content-medecine",
  "version": 1,
  "answer": {
   "kind": "numeric",
   "value": 7,
   "calc": "3+4"
  },
  "common_errors": [
   {
    "value": 12,
    "misconception": "mis_multiply_instead_of_add",
    "feedback": {
     "fr": "On ajoute les pansements, on ne les multiplie pas.",
     "en": "We add the bandages, we do not multiply them."
    }
   },
   {
    "value": 1,
    "misconception": "mis_subtract_instead_of_add",
    "feedback": {
     "fr": "Léa en colle de plus : il y en a davantage, pas moins.",
     "en": "Lea sticks on more, so there are more, not fewer."
    }
   }
  ],
  "id": "medecine.peluches.001",
  "reaction": {
   "right": {
    "fr": "Bravo ! 3 et 4 font 7. L’ourson a 7 pansements.",
    "en": "Well done! 3 and 4 make 7. The teddy has 7 bandages."
   },
   "wrong": {
    "fr": "Presque ! Compte 3, puis continue de compter.",
    "en": "Almost! Count 3, then keep counting on."
   }
  },
  "style": "drill"
 }
} as never;
export const MEDECINE_SAMPLES: Record<string, PilotScene> = Object.fromEntries(
  Object.values(RAW).map((r) => {
    const p = routeQuestion('medecine', r);
    if ('skip' in p) throw new Error(`${r.id}: ${p.skip}`);
    return [r.id, p];
  }),
);
