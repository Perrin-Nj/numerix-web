// Real medecine seed questions (copied from the content repo), routed by the medecine rules. Used by stories, the evidence script and tests.
import { routeQuestion, type RawQuestion } from '../../route';
import type { PilotScene } from '../../fixtures/pilot';

const RAW: Record<string, RawQuestion> = {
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
 }
} as never;
export const MEDECINE_SAMPLES: Record<string, PilotScene> = Object.fromEntries(
  Object.values(RAW).map((r) => {
    const p = routeQuestion('medecine', r);
    if ('skip' in p) throw new Error(`${r.id}: ${p.skip}`);
    return [r.id, p];
  }),
);
