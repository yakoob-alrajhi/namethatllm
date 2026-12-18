window.DATA = {
 "totals": {
  "passages": 2699,
  "models": 18,
  "prompts": 150,
  "per_model": [
   [
    "claude-fable-5",
    149
   ],
   [
    "claude-opus-4-6",
    150
   ],
   [
    "claude-opus-4-8",
    150
   ],
   [
    "claude-opus-5",
    150
   ],
   [
    "claude-sonnet-5",
    150
   ],
   [
    "gemini-3.1-pro-preview",
    150
   ],
   [
    "gemini-3.6-flash",
    150
   ],
   [
    "gemini-3.7-flash",
    150
   ],
   [
    "gemini-3.8-flash",
    150
   ],
   [
    "glm-5.3",
    150
   ],
   [
    "glm-5.3-flash",
    150
   ],
   [
    "gpt-5.5",
    150
   ],
   [
    "gpt-5.6-luna",
    150
   ],
   [
    "gpt-5.6-sol",
    150
   ],
   [
    "gpt-5.6-terra",
    150
   ],
   [
    "gpt-6-astra",
    150
   ],
   [
    "kimi-k3",
    150
   ],
   [
    "qwen3.8-max",
    150
   ]
  ],
  "median_words": 101,
  "splits": {
   "train": 1889,
   "test": 414,
   "validation": 396
  },
  "prompt_splits": {
   "test": 23,
   "train": 105,
   "validation": 22
  }
 },
 "chance": 0.0556,
 "experiments": [
  {
   "name": "baseline",
   "vocab_size": 10806,
   "parameters": 1587090,
   "balanced_accuracy": 0.2247,
   "macro_f1": 0.1952,
   "seconds": 41.167,
   "epochs_run": 15
  },
  {
   "name": "vocab_1000",
   "vocab_size": 1000,
   "parameters": 331922,
   "balanced_accuracy": 0.2399,
   "macro_f1": 0.215,
   "seconds": 26.8014,
   "epochs_run": 11
  },
  {
   "name": "kernels_1to5",
   "vocab_size": 10806,
   "parameters": 1641106,
   "balanced_accuracy": 0.2424,
   "macro_f1": 0.2067,
   "seconds": 60.3113,
   "epochs_run": 15
  },
  {
   "name": "vocab_1000_kernels_1to5",
   "vocab_size": 1000,
   "parameters": 385938,
   "balanced_accuracy": 0.2576,
   "macro_f1": 0.2401,
   "seconds": 59.7128,
   "epochs_run": 15
  }
 ],
 "final": [
  {
   "model": "TextCNN (selected in Stage 2)",
   "split": "validation",
   "accuracy": 0.2576,
   "balanced_accuracy": 0.2576,
   "macro_f1": 0.2401
  },
  {
   "model": "Stacked word+char+style",
   "split": "validation",
   "accuracy": 0.3359,
   "balanced_accuracy": 0.3359,
   "macro_f1": 0.313
  },
  {
   "model": "Stacked + one-per-model assignment",
   "split": "validation",
   "accuracy": 0.4242,
   "balanced_accuracy": 0.4242,
   "macro_f1": 0.4239
  },
  {
   "model": "Fingerprints only (5 pretrained models)",
   "split": "validation",
   "accuracy": 0.3864,
   "balanced_accuracy": 0.3864,
   "macro_f1": 0.3837
  },
  {
   "model": "Stack + fingerprints",
   "split": "validation",
   "accuracy": 0.4167,
   "balanced_accuracy": 0.4167,
   "macro_f1": 0.4126
  },
  {
   "model": "FINAL: stack + fingerprints + assignment",
   "split": "validation",
   "accuracy": 0.6061,
   "balanced_accuracy": 0.6061,
   "macro_f1": 0.6058
  },
  {
   "model": "TextCNN (selected in Stage 2)",
   "split": "heldout_test",
   "accuracy": 0.1932,
   "balanced_accuracy": 0.1932,
   "macro_f1": 0.1811
  },
  {
   "model": "Stacked word+char+style",
   "split": "heldout_test",
   "accuracy": 0.3599,
   "balanced_accuracy": 0.3599,
   "macro_f1": 0.3486
  },
  {
   "model": "Stacked + one-per-model assignment",
   "split": "heldout_test",
   "accuracy": 0.4855,
   "balanced_accuracy": 0.4855,
   "macro_f1": 0.4855
  },
  {
   "model": "Fingerprints only (5 pretrained models)",
   "split": "heldout_test",
   "accuracy": 0.4251,
   "balanced_accuracy": 0.4251,
   "macro_f1": 0.4164
  },
  {
   "model": "Stack + fingerprints",
   "split": "heldout_test",
   "accuracy": 0.4565,
   "balanced_accuracy": 0.4565,
   "macro_f1": 0.4475
  },
  {
   "model": "FINAL: stack + fingerprints + assignment",
   "split": "heldout_test",
   "accuracy": 0.6594,
   "balanced_accuracy": 0.6594,
   "macro_f1": 0.6594
  }
 ],
 "per_class": [
  {
   "model": "claude-fable-5",
   "precision": 0.348,
   "recall": 0.348,
   "f1": 0.348,
   "support": 23
  },
  {
   "model": "claude-opus-4-6",
   "precision": 0.739,
   "recall": 0.739,
   "f1": 0.739,
   "support": 23
  },
  {
   "model": "claude-opus-4-8",
   "precision": 0.826,
   "recall": 0.826,
   "f1": 0.826,
   "support": 23
  },
  {
   "model": "claude-opus-5",
   "precision": 0.783,
   "recall": 0.783,
   "f1": 0.783,
   "support": 23
  },
  {
   "model": "claude-sonnet-5",
   "precision": 0.739,
   "recall": 0.739,
   "f1": 0.739,
   "support": 23
  },
  {
   "model": "gemini-3.1-pro-preview",
   "precision": 0.957,
   "recall": 0.957,
   "f1": 0.957,
   "support": 23
  },
  {
   "model": "gemini-3.6-flash",
   "precision": 0.739,
   "recall": 0.739,
   "f1": 0.739,
   "support": 23
  },
  {
   "model": "gemini-3.7-flash",
   "precision": 0.696,
   "recall": 0.696,
   "f1": 0.696,
   "support": 23
  },
  {
   "model": "gemini-3.8-flash",
   "precision": 0.652,
   "recall": 0.652,
   "f1": 0.652,
   "support": 23
  },
  {
   "model": "glm-5.3",
   "precision": 0.391,
   "recall": 0.391,
   "f1": 0.391,
   "support": 23
  },
  {
   "model": "glm-5.3-flash",
   "precision": 0.261,
   "recall": 0.261,
   "f1": 0.261,
   "support": 23
  },
  {
   "model": "gpt-5.5",
   "precision": 0.696,
   "recall": 0.696,
   "f1": 0.696,
   "support": 23
  },
  {
   "model": "gpt-5.6-luna",
   "precision": 0.522,
   "recall": 0.522,
   "f1": 0.522,
   "support": 23
  },
  {
   "model": "gpt-5.6-sol",
   "precision": 0.696,
   "recall": 0.696,
   "f1": 0.696,
   "support": 23
  },
  {
   "model": "gpt-5.6-terra",
   "precision": 0.522,
   "recall": 0.522,
   "f1": 0.522,
   "support": 23
  },
  {
   "model": "gpt-6-astra",
   "precision": 0.87,
   "recall": 0.87,
   "f1": 0.87,
   "support": 23
  },
  {
   "model": "kimi-k3",
   "precision": 0.696,
   "recall": 0.696,
   "f1": 0.696,
   "support": 23
  },
  {
   "model": "qwen3.8-max",
   "precision": 0.739,
   "recall": 0.739,
   "f1": 0.739,
   "support": 23
  }
 ],
 "history": {
  "baseline": {
   "epoch": [
    1.0,
    2.0,
    3.0,
    4.0,
    5.0,
    6.0,
    7.0,
    8.0,
    9.0,
    10.0,
    11.0,
    12.0,
    13.0,
    14.0,
    15.0
   ],
   "train_loss": [
    3.1039,
    2.6267,
    2.2879,
    1.9454,
    1.7139,
    1.5477,
    1.3607,
    1.2267,
    1.0537,
    0.9434,
    0.8214,
    0.698,
    0.6418,
    0.5715,
    0.5099
   ],
   "val_loss": [
    2.8667,
    2.7308,
    2.5755,
    2.4874,
    2.4208,
    2.3791,
    2.3929,
    2.3739,
    2.3026,
    2.3234,
    2.2711,
    2.2861,
    2.3525,
    2.2412,
    2.276
   ],
   "val_balanced_accuracy": [
    0.0833,
    0.1162,
    0.1364,
    0.1591,
    0.1414,
    0.1717,
    0.1793,
    0.1818,
    0.2045,
    0.1793,
    0.2045,
    0.2197,
    0.1919,
    0.2172,
    0.2121
   ]
  },
  "vocab_1000": {
   "epoch": [
    1.0,
    2.0,
    3.0,
    4.0,
    5.0,
    6.0,
    7.0,
    8.0,
    9.0,
    10.0,
    11.0,
    12.0,
    13.0
   ],
   "train_loss": [
    3.0519,
    2.6331,
    2.2433,
    1.935,
    1.693,
    1.4962,
    1.2836,
    1.142,
    0.9487,
    0.8006,
    0.6587,
    0.5415,
    0.4265
   ],
   "val_loss": [
    2.7848,
    2.6169,
    2.4556,
    2.3704,
    2.3378,
    2.2882,
    2.2669,
    2.3018,
    2.2378,
    2.2841,
    2.2955,
    2.2877,
    2.2834
   ],
   "val_balanced_accuracy": [
    0.0909,
    0.154,
    0.1667,
    0.2121,
    0.1919,
    0.2121,
    0.2273,
    0.197,
    0.2298,
    0.2146,
    0.2146,
    0.2298,
    0.2121
   ]
  },
  "kernels_1to5": {
   "epoch": [
    1.0,
    2.0,
    3.0,
    4.0,
    5.0,
    6.0,
    7.0,
    8.0,
    9.0,
    10.0,
    11.0,
    12.0,
    13.0,
    14.0,
    15.0
   ],
   "train_loss": [
    3.1469,
    2.6477,
    2.2548,
    1.9365,
    1.6392,
    1.4689,
    1.2588,
    1.0907,
    0.9561,
    0.8267,
    0.6982,
    0.5907,
    0.5112,
    0.4539,
    0.3808
   ],
   "val_loss": [
    2.8505,
    2.7361,
    2.5212,
    2.4398,
    2.38,
    2.387,
    2.2902,
    2.2873,
    2.2199,
    2.3117,
    2.2567,
    2.1978,
    2.2985,
    2.2767,
    2.1934
   ],
   "val_balanced_accuracy": [
    0.0884,
    0.1162,
    0.1667,
    0.1692,
    0.1641,
    0.1818,
    0.1768,
    0.2071,
    0.2146,
    0.1818,
    0.2121,
    0.2222,
    0.1869,
    0.1944,
    0.2146
   ]
  },
  "vocab_1000_kernels_1to5": {
   "epoch": [
    1.0,
    2.0,
    3.0,
    4.0,
    5.0,
    6.0,
    7.0,
    8.0,
    9.0,
    10.0,
    11.0,
    12.0,
    13.0,
    14.0,
    15.0
   ],
   "train_loss": [
    3.0917,
    2.5863,
    2.1921,
    1.8986,
    1.6587,
    1.4359,
    1.2241,
    1.0369,
    0.8819,
    0.7406,
    0.5955,
    0.4933,
    0.4057,
    0.3328,
    0.2608
   ],
   "val_loss": [
    2.757,
    2.5744,
    2.3764,
    2.3488,
    2.2764,
    2.2231,
    2.187,
    2.1862,
    2.1426,
    2.1449,
    2.1925,
    2.1478,
    2.1691,
    2.215,
    2.1879
   ],
   "val_balanced_accuracy": [
    0.1136,
    0.1465,
    0.2071,
    0.1869,
    0.1843,
    0.2045,
    0.2273,
    0.2071,
    0.2399,
    0.2222,
    0.2096,
    0.2449,
    0.2475,
    0.2146,
    0.2576
   ]
  }
 },
 "samples": [
  {
   "model": "gemini-3.1-pro-preview",
   "text": "We navigate the modern world with an unearned arrogance, assuming we deeply comprehend the machinery of our daily lives. Because we can effortlessly zip a coat, flush a toilet, or ride a bicycle, we confuse mere familiarity with genuine knowledge. This cognitive blind spot is the illusion of explanatory depth. It takes only a single question about how a zipper actually works to brutally expose the vast, humbling emptiness of our true understanding.",
   "confidence": 0.404
  },
  {
   "model": "gemini-3.6-flash",
   "text": "Beneath the silent forest floor thrives a vast, living metropolis woven from endless miles of gossamer fungal threads. Within this cool, damp loam, ancient mother trees stand as benevolent sentinels, mastering an invisible subterranean trading network that pulses with dynamic energy. Through this intricate mycorrhizal grid, microscopic hyphae wrap tightly around delicate root tips, establishing golden silk roads that connect the ancient giants to the shaded understory below. When a struggling sapling languishes in \u2026",
   "confidence": 0.338
  },
  {
   "model": "claude-opus-5",
   "text": "Suppose your inner blue is my inner yellow. We would still both call the sky blue, still call it cool and calm, still sort the same swatches together. Every behavioral test passes; the inversion hides perfectly behind shared language. That's the unsettling part: the most immediate thing you know\u2014how color feels from the inside\u2014is the one thing you can never verify in anyone else. Certainty ends at your own skull.",
   "confidence": 0.338
  },
  {
   "model": "gpt-5.6-luna",
   "text": "Joseph Schumpeter\u2019s concept of creative destruction portrays capitalism as a restless gale of innovation: entrepreneurs introduce new products, technologies, and business models that make established ones obsolete. As firms experiment, investment and competition shift toward more productive uses, while older factories, skills, and industries lose value, sometimes abruptly. The resulting closures and layoffs can be painful, yet they release labor, capital, and knowledge for emerging ventures, from online commerce di\u2026",
   "confidence": 0.316
  },
  {
   "model": "claude-opus-4-6",
   "text": "Building and living around a stellar Dyson sphere would represent a civilization's ultimate triumph over cosmic scarcity\u2014a species bold enough to cage a star, harnessing every photon of its brilliance to power worlds beyond counting. It would signal the transcendence from planetary dwellers to architects of the heavens, reshaping the very fabric of existence on a scale once reserved for gods alone.",
   "confidence": 0.309
  },
  {
   "model": "gemini-3.8-flash",
   "text": "Across the vast, silent expanse of the cosmos, the brilliant tapestry of shining stars, glowing nebulae, and whirling galaxies represents merely the illuminated trim of an unfathomably grander, hidden architecture. Pervading the void lies dark matter, acting as an invisible scaffolding that firmly underpins the entire observable universe. Unseen by human eyes and undetectable by any traditional telescope, this elusive substance neither emits, absorbs, nor reflects electromagnetic radiation. Instead, it makes its pr\u2026",
   "confidence": 0.306
  }
 ],
 "batch": {
  "prompt": "p082",
  "items": [
   {
    "text": "From this distance, our wars become inaudible shadows, our borders mere scratches on a mote drifting through sunlight. How strange that we crown ourselves masters of creation while clinging to one vulnerable world, shared by every enemy, child, and dream. Yet in that smallness lies a summons: to trade arrogance for wonder, conflict for mercy, and remember that hope, too, can illuminate the dark.",
    "model": "gpt-5.6-luna"
   },
   {
    "text": "Look again at that pale point of light, and consider how small the stage on which we act out our grandeur. Every empire raised and razed, every border drawn in blood, every tyrant convinced of his own permanence\u2014all of it unfolded on a mote of dust adrift in a shaft of sunlight. From this distance, our hatreds seem absurd, our cruelties unbearably petty, our certainty that we matter more than our neighbors a kind of cosmic madness. And yet, on that same speck, someone is forgiving an enemy, teaching a child, planting a tree whose shade they will never know. The universe offers no rescue and no audience; there is only us, holding one another on a fragile grain of rock, obligated by our very smallness to be kind, and to keep the light.",
    "model": "claude-fable-5"
   },
   {
    "text": "Suspended silently within an indifferent cosmic sunbeam, our entire world is merely a lonely speck of glowing dust. Here, countless emperors shed oceans of blood for fleeting mastery over fractions of a pixel, blind to their profound insignificance. Yet, in this humbling fragility lies our greatest hope: an urgent, tender summons to abandon hollow cruelty, cherish our solitary home, and finally love one another before the vast darkness gently reclaims us.",
    "model": "gemini-3.7-flash"
   },
   {
    "text": "Look again at that dot, that pale and trembling mote adrift in the vast indifference of space, and consider how much blood has soaked its thin crust in the name of dominion over a fragment too small to notice from the edge of our own sun's reach. Every emperor and beggar, every triumph carved in stone and every cruelty whispered in the dark, unfolded upon this single suspended grain of light. How absurd our certainties appear against such immensity, how fragile our hatreds, how misplaced our pride. Yet within that same fragility lies our only tenderness, the knowledge that no rescue will arrive from elsewhere, that we alone can shelter one another against the encroaching cold. Perhaps humility is the beginning of hope: to see ourselves diminished is to understand at last that we belong to each other, tenants of a lonely, luminous speck deserving of far greater kindness than we have shown.",
    "model": "claude-opus-4-8"
   },
   {
    "text": "From that distant sunbeam, our wars shrink to whispers on a mote of dust; every border vanishes, every boast dissolves. Yet seeing how alone and luminous we are, tenderness becomes duty: to guard one another, and this fragile home, with humbled hope.",
    "model": "kimi-k3"
   },
   {
    "text": "From somewhere beyond the planetary dark, Earth appears merely a fragile mote illuminated within a sunbeam, far too small to contain our borders, cruelties, or vainglories. Every conquest, every tyranny, every glittering throne has been contested for a momentary pixel of this drifting grain. Yet upon it also rise compassion, childhood, wonder, and dawn. If our home is so delicate, then arrogance becomes profound blindness, while tenderness remains the only luminous signal we can return to the light.",
    "model": "qwen3.8-max"
   },
   {
    "text": "From this vantage, every tyrant and every saint, every warrior and every child, spent their days on that pale mote of dust. Think of the rivers of blood spilled by generals to claim a fraction of a speck, the arrogance of empires believing themselves eternal. Yet there it hangs, suspended in a sunbeam, our only home \u2014 and perhaps, seeing such fragility, we might finally learn kindness.",
    "model": "glm-5.3"
   },
   {
    "text": "Consider that pale blue mote, suspended in a beam of light too vast to comprehend, and ask yourself why we have spent our brief moment upon it drawing lines in the dust and calling them sacred, raising armies to defend a few inches of its surface, hoarding grievances across generations as though hatred were an inheritance worth preserving. Every tyrant's conquest, every border fought over, every cruelty inflicted in the name of tribe or creed or flag, occurred upon a world so small that the sun itself would swallow it without noticing the loss. And yet within that same speck, someone held a stranger's hand through grief, a mother sang her child to sleep, a scientist unraveled a mystery of the cosmos using only the light of dying stars. This is the paradox we carry: infinite capacity for harm, infinite capacity for tenderness, both housed in creatures who are, cosmically speaking, barely more than dust that learned to dream. Perhaps wisdom begins here\u2014not in forgetting our smallness, but in letting it teach us, finally, how to be kind to one another while we still have time.",
    "model": "claude-sonnet-5"
   },
   {
    "text": "Suspend your hatred for a moment and look: everything you have ever loved\u2014every whisper, every war, every cradle and every grave\u2014occupies a mote of dust adrift in a slanted beam of sunlight. From here, no border is visible, no banner flies, no grievance survives the distance. The arrogance that turns neighbor against neighbor dissolves into absurdity when the whole of our dominion is smaller than a star's reflection in a child's eye. We are not the center of anything except our own story, and yet that story\u2014brief, tender, self-destructive, luminous\u2014unfolds entirely upon this pale speck. Let the smallness of our home humble us rather than frighten us. If we can grasp that every ruler and refugee shares this single dust grain, perhaps we will finally choose, with trembling hope, kindness over conquest.",
    "model": "glm-5.3-flash"
   },
   {
    "text": "From the silent distance, Earth is not a throne but a glimmer, a frail mote turning in borrowed light. Every border we defend with blood, every flag raised above another\u2019s grief, every boast of dominion becomes invisible there. The tyrant\u2019s palace and the refugee\u2019s tent share the same thin shelter of air; the victor and the vanquished drink from one wounded world. How strange that creatures so brief can carry such ancient hatreds, and mistake possession for permanence, when oceans, forests, cities, and graves all travel together through the dark. Yet the smallness that humbles us need not diminish us. It can become mercy. If no rescue waits beyond this fragile brightness, then care is not weakness but wisdom, and peace is not a dream but the discipline of survival. We are dust, yes\u2014but dust capable of wonder, apology, courage, and repair. Gazing homeward, we may finally understand: our greatest future begins when we stop trying to conquer one another and learn, together, to deserve the light.",
    "model": "gpt-5.6-sol"
   },
   {
    "text": "Turn the camera homeward from the edge of the solar system and you will find us reduced to a single trembling pixel, a mote of dust suspended in a slant of sunlight. Every empire that ever believed itself eternal, every border drawn in blood, every doctrine defended by fire \u2014 all of it unfolded on that speck, invisible even to the instrument that photographed it. The generals and the martyrs, the tyrants and the children who feared them, the rivers of certainty that carried whole civilizations to ruin: none of it registers. The dot does not know our names. And yet there is no arrogance in the dot itself, only in us, who mistook a grain of rock for a stage vast enough to justify cruelty. What that image offers is not despair but proportion, and proportion may be the beginning of mercy. If we are alone, adrift on this fragile blue seed in an ocean of indifferent dark, then the only hands that will ever steady it are our own \u2014 and the only kindness the universe contains is the kindness we consent to make.",
    "model": "claude-opus-5"
   },
   {
    "text": "From out here, every war ever waged, every throne seized, every drop of blood spilled for glory dissolves into a mote of pale light drifting through cosmic silence. Our arrogance shrinks against the vast indifferent dark, yet something stubborn and luminous persists\u2014the hope that we might finally cherish this fragile pixel, our only home, before the sunbeam fades.",
    "model": "claude-opus-4-6"
   },
   {
    "text": "From the freezing abyss of deep space, our world is not a mighty citadel, but a fragile speck of dust suspended in a sunbeam. When we gaze upon that pale blue dot, the staggering scale of the cosmos strips away the illusions of our grand importance. Every emperor who drowned continents in blood to become the momentary master of a fraction of a dot, every demagogue preaching division, and every silent prayer ever whispered has unfolded on this lonely sphere. We carve invisible lines across our soil, fighting bitter wars over resources that amount to grains of sand on a cosmic beach. We are blinded by a supreme arrogance that insists the universe revolves around our fleeting desires. Yet, within this humbling perspective lies our profoundest hope. If we are utterly alone in this dark, indifferent void, then we are the only custodians of life we will ever know. The realization that no savior will descend from the stars to rescue us from our own folly compels us to look inward and at one another. It challenges us to replace cruelty with compassion, recognizing that beneath our engineered divisions, we are a single species adrift on a tiny island. Our survival depends on cherishing this irreplaceable world, and embracing the quiet miracle of our shared existence.",
    "model": "gemini-3.1-pro-preview"
   },
   {
    "text": "From far enough away, Earth offers no evidence of the borders we defend with blood, or the thrones from which we mistake power for permanence. Suspended in a sunbeam, our world is scarcely more than a trembling mote, yet we have filled it with the thunder of our certainty. We have burned cities to prove that our stories were truer than our neighbors\u2019, and taught children to inherit grievances older than the hands that hold them. How strange that creatures so briefly alive should spend their borrowed mornings making the evening darker for one another. But distance need not diminish us; it can correct our sense of what is great. Against that immensity, a glass of clean water, a refuge offered, a wound patiently tended become achievements worthy of our deepest pride. The universe does not have to applaud such acts for them to matter; they matter because someone here can suffer, and someone else can choose to help. Perhaps hope begins when we stop asking this little planet to justify our importance and begin making ourselves worthy of its shelter. We cannot promise that its light will endure forever, but we can decide what we do while we can still see one another, and answer the vast silence with care.",
    "model": "gpt-6-astra"
   },
   {
    "text": "Seen from the hush beyond our weather, Earth is not a throne but a mote, a blue ember trembling in a shaft of sunlight, carrying every border we have invented, every anthem we have shouted, every grave we have dug for the sake of being right. On that smallness, emperors rehearsed eternity and vanished; armies crossed fields to move lines no eye in space could find; children learned the names of enemies before they learned the stars. How strange our arrogance appears from such a distance, how fragile our certainties, how brief the fever by which we mistake possession for meaning. And yet the same speck holds hands reaching for the wounded, bread broken for strangers, telescopes lifted by curious minds, and songs that refuse despair. Its littleness does not make us worthless; it makes us responsible. There is nowhere else, in all the surrounding dark, where our laughter has taken root, where mercy can be chosen, where the future waits for our courage. To gaze upon that dust-bright world is to feel both accusation and blessing: we are tiny enough to be humbled, rare enough to be kind, and still in time to turn toward one another.",
    "model": "gpt-5.5"
   },
   {
    "text": "Suspended in a solitary sunbeam, our pale blue home drifts like a fragile mote of dust in the vast cosmic dark. On this tiny stage, empires have risen and fallen, shedding rivers of blood over momentary dominance of an infinitesimal pixel. From this distance, the absurdity of our arrogance becomes undeniable. Yet, within this humbling silence lies our greatest hope: the realization that no help is coming to save us from ourselves. We must learn to cherish our only home and preserve this delicate, irreplaceable world.",
    "model": "gemini-3.6-flash"
   },
   {
    "text": "From the cold distance of space, every border fades, every boast grows quiet, and our wars become terrible quarrels among brief lives clinging to one illuminated grain. Yet that frail blue dust carries all tenderness, music, memory, and the courage to choose mercy over pride. If we can see ourselves there\u2014small, shared, and astonishingly fortunate\u2014perhaps humility will become not surrender, but the beginning of our care for one another.",
    "model": "gpt-5.6-terra"
   },
   {
    "text": "Look again at that tiny point of light, a lonely speck adrift in the indifferent dark, suspended like a grain of dust upon a shaft of sunlight. Across its fragile skin, generations of kings and conquerors have waged endless wars, spilling seas of blood to claim momentary dominion over an imperceptible fraction of a pixel. Our perceived triumphs and petty hatreds dissolve against the vast silence of the cosmos, exposing the tragic foolishness of our pride. Yet within that same miniature sphere resides our profound capacity for redemption. Bound to this fleeting refuge, we are called to abandon cruelty and cherish one another, finding enduring hope in the humble truth that we have only each other.",
    "model": "gemini-3.8-flash"
   }
  ]
 },
 "batch_prompt_size": 18,
 "lengths": {
  "bins": [
   0,
   25,
   50,
   75,
   100,
   125,
   150,
   175,
   200,
   225,
   250,
   275,
   300
  ],
  "counts": [
   0,
   301,
   600,
   421,
   338,
   281,
   246,
   198,
   181,
   108,
   25,
   0,
   0
  ],
  "max": 274
 }
};
window.DATA.extras = {
 "validation": {
  "single_bal_acc": 0.41666666666666663,
  "top3": 0.73989898989899,
  "family": 0.7550505050505051,
  "threshold": 0.38,
  "coverage": 0.1919191919191919,
  "accepted_accuracy": 0.7368421052631579,
  "wrong_rate_accepted": 0.26315789473684215,
  "routed_to_review": 0.8080808080808081
 },
 "heldout": {
  "single_bal_acc": 0.4565217391304348,
  "top3": 0.7922705314009661,
  "family": 0.7777777777777778,
  "threshold": 0.38,
  "coverage": 0.2560386473429952,
  "accepted_accuracy": 0.6981132075471698,
  "wrong_rate_accepted": 0.30188679245283023,
  "routed_to_review": 0.7439613526570048
 },
 "stack_fit_seconds_train": 21.5,
 "heldout_curve": [
  [
   0.1,
   1.0,
   0.45652173913043476
  ],
  [
   0.12,
   0.9975845410628019,
   0.4576271186440678
  ],
  [
   0.14,
   0.9927536231884058,
   0.45985401459854014
  ],
  [
   0.16,
   0.966183574879227,
   0.4625
  ],
  [
   0.18,
   0.9178743961352657,
   0.47368421052631576
  ],
  [
   0.2,
   0.855072463768116,
   0.4830508474576271
  ],
  [
   0.22,
   0.7729468599033816,
   0.478125
  ],
  [
   0.24,
   0.7028985507246377,
   0.5051546391752577
  ],
  [
   0.26,
   0.6328502415458938,
   0.5343511450381679
  ],
  [
   0.28,
   0.5483091787439613,
   0.5374449339207048
  ],
  [
   0.3,
   0.45893719806763283,
   0.5631578947368421
  ],
  [
   0.32,
   0.39371980676328505,
   0.5950920245398773
  ],
  [
   0.34,
   0.3333333333333333,
   0.644927536231884
  ],
  [
   0.36,
   0.2922705314009662,
   0.6859504132231405
  ],
  [
   0.38,
   0.2560386473429952,
   0.6981132075471698
  ],
  [
   0.4,
   0.2028985507246377,
   0.7619047619047619
  ],
  [
   0.42,
   0.17391304347826086,
   0.8194444444444444
  ],
  [
   0.44,
   0.1570048309178744,
   0.8307692307692308
  ],
  [
   0.46,
   0.13043478260869565,
   0.8333333333333334
  ],
  [
   0.48,
   0.09420289855072464,
   0.8974358974358975
  ],
  [
   0.5,
   0.07971014492753623,
   0.8787878787878788
  ],
  [
   0.52,
   0.06038647342995169,
   0.88
  ],
  [
   0.54,
   0.04589371980676329,
   0.8421052631578947
  ]
 ],
 "occlusion": [
  {
   "correct": true,
   "true": "gemini-3.1-pro-preview",
   "predicted": "gemini-3.1-pro-preview",
   "confidence": 0.6229259220084071,
   "stack_score": 0.4610263551805617,
   "text": "Suspended in the unfathomable abyss of the cosmic dark, our world is but a lonely speck of dust caught in a fleeting beam of light. Look closely at that pale blue dot, a fragile pixel glowing against the infinite void. Upon that microscopic stage, every emperor, every hero, every peasant, and every dreamer has lived out their transient existence. We are a profound paradox: sentient stardust possessing the audacity to map the heavens, yet bound to a finite crumb of rock adrift in a silent, indifferent ocean. This humbling perspective strips away our artificial borders and imagined supremacies. It reminds us that in the grand theatre of the universe, our grandest triumphs are but whispers. There is no rescue coming from the dark; it is up to us to cherish our only home.",
   "spans": [
    {
     "span": "transient existence. We are a profound",
     "drop": 0.06520461383392667
    },
    {
     "span": "silent, indifferent ocean. This humbling perspective",
     "drop": 0.05967469205017578
    },
    {
     "span": "artificial borders and imagined supremacies. It",
     "drop": 0.054506386296976184
    }
   ]
  },
  {
   "correct": true,
   "true": "gemini-3.1-pro-preview",
   "predicted": "gemini-3.1-pro-preview",
   "confidence": 0.6077706035947387,
   "stack_score": 0.3725752428133594,
   "text": "Network effects are the hidden engine driving modern technology platforms. Imagine one lone telephone. In strict isolation, it is completely worthless, a silent plastic box with nobody to call. Connect a second phone, and basic value emerges. However, when millions of users join the digital hive, the utility of the platform does not just add up; it multiplies exponentially. Every new participant weaves countless fresh connections into the existing web, turning a linear chain of users into a geometric explosion of worth. This dynamic creates a massive magnetic pull, a reinforcing ecosystem where early adoption rapidly accelerates future growth. Because the platform becomes naturally more useful and engaging with every added node, rival companies face immense barriers. Ultimately, this mathematical rule ensures that large networks swallow entire markets, turning simple connectivity into boundless compounding power.",
   "spans": [
    {
     "span": "platforms. Imagine one lone telephone. In",
     "drop": 0.05868504870863295
    },
    {
     "span": "lone telephone. In strict isolation, it",
     "drop": 0.043296485574883636
    },
    {
     "span": "geometric explosion of worth. This dynamic",
     "drop": 0.03367106944799364
    }
   ]
  },
  {
   "correct": false,
   "true": "gemini-3.8-flash",
   "predicted": "gemini-3.6-flash",
   "confidence": 0.5050989885342962,
   "stack_score": 0.3457666766664797,
   "text": "Deep within the medial entorhinal cortex, specialized neurons known as grid cells generate the mammalian brain's internal metric coordinate system. As you wander across a room, individual grid cells fire at periodic spatial intervals, creating a stunningly precise hexagonal tessellation over the floor. This invisible geometric lattice functions as a biological Euclidean ruler, tracking velocity, direction, and distance without relying on external landmarks. Through this elegant mathematical symmetry, the brain calculates its dynamic physical position, transforming raw locomotion into a coherent cognitive map of surrounding space.",
   "spans": [
    {
     "span": "dynamic physical position, transforming raw locomotion",
     "drop": 0.05831013523056633
    },
    {
     "span": "transforming raw locomotion into a coherent",
     "drop": 0.050325129934454316
    },
    {
     "span": "brain's internal metric coordinate system. As",
     "drop": 0.04128850242432691
    }
   ]
  },
  {
   "correct": false,
   "true": "gemini-3.6-flash",
   "predicted": "gemini-3.1-pro-preview",
   "confidence": 0.4567129715948045,
   "stack_score": 0.19708600386459632,
   "text": "At the edge of an event horizon, the void is a churning sea of quantum uncertainty, continually spawning virtual particle pairs that briefly blossom from nothingness. Normally, these fleeting phantom twins immediately annihilate back into the vacuum, leaving no trace. Yet, along the black hole's absolute perimeter, this microscopic ballet breaks. One half of the pair is swept into the gravitational abyss, while the other is cast out into the cold expanse of space. To balance the cosmic ledger, the black hole forfeits a fraction of its own substance, radiating the liberated particle away as heat. Through this eerie phenomenon known as Hawking radiation, the dark titans do not endure forever; they glow with an extraordinarily faint, ghostly warmth. As ages bleed into eternity, this tiny leakage of mass slowly accelerates, stripping the abyssal monster of its weight until it violently vanishes, evaporating into thin air and leaving only light where a cosmic leviathan once reigned.",
   "spans": [
    {
     "span": "of space. To balance the cosmic",
     "drop": 0.05511632138244604
    },
    {
     "span": "the cold expanse of space. To",
     "drop": 0.05164204600485839
    },
    {
     "span": "absolute perimeter, this microscopic ballet breaks.",
     "drop": 0.04927341158590168
    }
   ]
  }
 ],
 "timing": {
  "load_s": 12.2,
  "single_passage_s": 7.23,
  "batch18_s": 41.7,
  "per_passage_in_batch_s": 2.32
 },
 "finetune_seconds": 6078,
 "fingerprint_seconds": 2476,
 "textcnn_train": {
  "accuracy": 1.0,
  "balanced_accuracy": 1.0,
  "macro_f1": 1.0
 }
};
window.DATA.extras2 = {"cm_batch":[[8,1,0,0,1,0,0,0,0,3,9,0,1,0,0,0,0,0],[2,17,0,1,1,0,0,0,0,1,1,0,0,0,0,0,0,0],[1,1,19,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0],[1,0,1,18,0,0,0,0,0,2,0,0,0,0,0,0,1,0],[1,2,1,0,17,0,0,0,0,1,0,0,0,0,0,0,1,0],[0,0,0,0,0,22,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,17,2,3,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,3,16,4,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,2,5,15,0,0,1,0,0,0,0,0,0],[5,1,2,0,1,0,0,0,0,9,4,0,0,0,0,0,1,0],[4,1,0,4,1,0,0,0,0,6,6,0,0,0,0,1,0,0],[0,0,0,0,0,0,0,0,1,0,0,16,0,1,2,1,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,12,3,5,0,0,3],[0,0,0,0,0,0,0,0,0,0,0,2,4,16,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,5,2,12,0,2,2],[1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,20,0,1],[0,0,0,0,1,0,0,0,0,1,1,3,0,0,1,0,16,0],[0,0,0,0,0,0,0,0,0,0,1,0,1,1,2,1,0,17]],"cm_single":[[5,3,3,2,1,0,0,0,0,2,3,0,0,0,0,2,2,0],[2,16,0,2,2,0,0,0,0,0,0,0,0,0,0,1,0,0],[0,3,11,0,4,0,0,0,0,1,2,1,0,0,1,0,0,0],[1,0,0,17,2,0,0,0,0,2,1,0,0,0,0,0,0,0],[0,2,4,3,7,0,1,0,1,1,2,0,0,0,0,0,2,0],[0,0,0,0,1,18,1,2,1,0,0,0,0,0,0,0,0,0],[0,1,0,0,1,5,6,5,4,1,0,0,0,0,0,0,0,0],[0,0,0,1,0,2,4,9,7,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,1,9,7,0,0,1,0,0,0,1,0,2],[4,1,1,3,1,0,0,0,0,6,5,0,1,0,0,0,1,0],[6,1,0,2,2,0,0,0,0,6,5,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0,0,0,11,2,2,2,3,2,0],[0,0,0,0,0,0,0,0,0,0,0,1,13,1,4,2,1,1],[0,0,0,0,0,0,0,0,0,0,0,4,5,9,2,3,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,6,2,11,2,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,2,0,1,16,1,1],[0,1,0,0,1,0,0,0,0,0,0,7,1,1,1,0,11,0],[0,0,0,0,0,0,0,0,0,0,1,2,3,1,2,1,2,11]],"company":{"threshold":0.55,"families":["claude","gemini","glm","gpt","kimi","qwen3.8"],"heldout_accepted_share":0.6038647342995169,"heldout_accepted_accuracy":0.908,"below_model_threshold_share_with_company_answer":0.5097402597402597,"below_model_threshold_company_accuracy":0.8726114649681529},"offline_samples":[{"predicted":"gemini-3.1-pro-preview","confidence":0.5646,"argmax":"gemini-3.1-pro-preview","top3":[{"model":"gemini-3.1-pro-preview","prob":0.5646},{"model":"gemini-3.6-flash","prob":0.1403},{"model":"claude-opus-4-8","prob":0.055}],"components":{"word":0.4502,"char":0.3475,"style":0.5747},"probs":[0.0128,0.018,0.055,0.0139,0.0078,0.5646,0.1403,0.0502,0.037,0.0063,0.0235,0.0056,0.0094,0.008,0.0087,0.0176,0.0038,0.0173]},{"predicted":"gemini-3.6-flash","confidence":0.4852,"argmax":"gemini-3.6-flash","top3":[{"model":"gemini-3.6-flash","prob":0.4852},{"model":"gemini-3.7-flash","prob":0.1894},{"model":"gemini-3.8-flash","prob":0.1138}],"components":{"word":0.2269,"char":0.4411,"style":0.3218},"probs":[0.0062,0.0129,0.0124,0.0044,0.0082,0.0862,0.4852,0.1894,0.1138,0.0087,0.0111,0.0047,0.0062,0.0094,0.0077,0.0171,0.0047,0.0117]},{"predicted":"claude-opus-5","confidence":0.4296,"argmax":"claude-opus-5","top3":[{"model":"claude-opus-5","prob":0.4296},{"model":"glm-5.3-flash","prob":0.1703},{"model":"glm-5.3","prob":0.08}],"components":{"word":0.2683,"char":0.2289,"style":0.672},"probs":[0.0694,0.02,0.0617,0.4296,0.0209,0.0066,0.0076,0.0034,0.007,0.08,0.1703,0.0142,0.0043,0.0064,0.0105,0.0176,0.0634,0.0071]},{"predicted":"gpt-5.6-luna","confidence":0.3125,"argmax":"gpt-5.6-luna","top3":[{"model":"gpt-5.6-luna","prob":0.3125},{"model":"gpt-5.6-terra","prob":0.2533},{"model":"gpt-5.5","prob":0.129}],"components":{"word":0.3076,"char":0.4022,"style":0.1859},"probs":[0.0136,0.0189,0.014,0.0099,0.0126,0.0082,0.0093,0.0133,0.0123,0.007,0.0093,0.129,0.3125,0.0776,0.2533,0.0296,0.0163,0.0532]},{"predicted":"claude-opus-4-6","confidence":0.5437,"argmax":"claude-opus-4-6","top3":[{"model":"claude-opus-4-6","prob":0.5437},{"model":"claude-opus-4-8","prob":0.0835},{"model":"claude-fable-5","prob":0.072}],"components":{"word":0.1912,"char":0.2571,"style":0.837},"probs":[0.072,0.5437,0.0835,0.0222,0.027,0.0252,0.0321,0.0144,0.0154,0.0427,0.0252,0.0162,0.0097,0.0167,0.0086,0.0184,0.0127,0.0141]},{"predicted":"gemini-3.7-flash","confidence":0.3085,"argmax":"gemini-3.7-flash","top3":[{"model":"gemini-3.7-flash","prob":0.3085},{"model":"gemini-3.8-flash","prob":0.2269},{"model":"gemini-3.6-flash","prob":0.2253}],"components":{"word":0.1227,"char":0.2336,"style":0.0798},"probs":[0.0059,0.0168,0.0133,0.004,0.0102,0.0823,0.2253,0.3085,0.2269,0.0056,0.0052,0.0084,0.0196,0.0133,0.0133,0.0101,0.005,0.0264]}],"offline_batch":{"assignment":[{"predicted":"qwen3.8-max","confidence":0.2458,"argmax":"qwen3.8-max","top3":[{"model":"qwen3.8-max","prob":0.2458},{"model":"gpt-5.5","prob":0.2096},{"model":"claude-sonnet-5","prob":0.0614}],"components":{"word":0.0998,"char":0.1173,"style":0.1702},"probs":[0.0276,0.0164,0.0468,0.0157,0.0614,0.0197,0.0235,0.0149,0.036,0.0263,0.0256,0.2096,0.0485,0.0377,0.0558,0.0382,0.0507,0.2458]},{"predicted":"glm-5.3","confidence":0.2513,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.2513},{"model":"claude-opus-4-8","prob":0.183},{"model":"claude-opus-5","prob":0.1315}],"components":{"word":0.1078,"char":0.1402,"style":0.0707},"probs":[0.0766,0.0269,0.183,0.1315,0.0251,0.0319,0.0078,0.0109,0.0104,0.2513,0.0527,0.0285,0.0153,0.0318,0.0195,0.0347,0.0385,0.0237]},{"predicted":"gemini-3.8-flash","confidence":0.4101,"argmax":"gemini-3.8-flash","top3":[{"model":"gemini-3.8-flash","prob":0.4101},{"model":"gemini-3.1-pro-preview","prob":0.1413},{"model":"gemini-3.6-flash","prob":0.0987}],"components":{"word":0.2073,"char":0.2601,"style":0.0367},"probs":[0.0122,0.0061,0.0251,0.0066,0.0192,0.1413,0.0987,0.0969,0.4101,0.0117,0.0134,0.0183,0.0219,0.0194,0.037,0.0195,0.0182,0.0244]},{"predicted":"claude-opus-4-8","confidence":0.3987,"argmax":"claude-opus-4-8","top3":[{"model":"claude-opus-4-8","prob":0.3987},{"model":"claude-fable-5","prob":0.1012},{"model":"claude-opus-5","prob":0.0587}],"components":{"word":0.1708,"char":0.1583,"style":0.1382},"probs":[0.1012,0.0466,0.3987,0.0587,0.0459,0.0239,0.0285,0.0203,0.0443,0.0454,0.0415,0.0128,0.0082,0.0291,0.0216,0.0314,0.024,0.0182]},{"predicted":"gpt-5.5","confidence":0.2749,"argmax":"gpt-5.5","top3":[{"model":"gpt-5.5","prob":0.2749},{"model":"qwen3.8-max","prob":0.1632},{"model":"kimi-k3","prob":0.1458}],"components":{"word":0.0498,"char":0.0505,"style":0.5804},"probs":[0.0187,0.0121,0.0296,0.0111,0.0229,0.0088,0.0106,0.0136,0.0171,0.0827,0.061,0.2749,0.0227,0.0587,0.0234,0.023,0.1458,0.1632]},{"predicted":"gpt-5.6-sol","confidence":0.1571,"argmax":"qwen3.8-max","top3":[{"model":"qwen3.8-max","prob":0.218},{"model":"gpt-5.6-terra","prob":0.1785},{"model":"gpt-5.6-sol","prob":0.1571}],"components":{"word":0.0652,"char":0.0487,"style":0.0909},"probs":[0.0171,0.0103,0.0275,0.0142,0.0102,0.0267,0.025,0.0427,0.0456,0.0332,0.0234,0.0603,0.0376,0.1571,0.1785,0.0312,0.0413,0.218]},{"predicted":"claude-fable-5","confidence":0.1312,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.1576},{"model":"claude-opus-4-8","prob":0.1494},{"model":"claude-fable-5","prob":0.1312}],"components":{"word":0.1005,"char":0.0833,"style":0.2195},"probs":[0.1312,0.0904,0.1494,0.0934,0.0304,0.0483,0.0167,0.0128,0.0314,0.1576,0.085,0.0204,0.0211,0.0246,0.0277,0.0172,0.0221,0.0203]},{"predicted":"claude-opus-4-6","confidence":0.127,"argmax":"claude-opus-4-8","top3":[{"model":"claude-opus-4-8","prob":0.2671},{"model":"claude-sonnet-5","prob":0.2228},{"model":"claude-opus-4-6","prob":0.127}],"components":{"word":0.0942,"char":0.0484,"style":0.1764},"probs":[0.0704,0.127,0.2671,0.0825,0.2228,0.0069,0.0068,0.0059,0.0049,0.0718,0.046,0.0103,0.0069,0.0063,0.0099,0.0225,0.0237,0.0083]},{"predicted":"glm-5.3-flash","confidence":0.1309,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.1663},{"model":"claude-opus-4-8","prob":0.1557},{"model":"gpt-5.6-sol","prob":0.1332}],"components":{"word":0.0973,"char":0.0766,"style":0.168},"probs":[0.0932,0.0415,0.1557,0.0741,0.0486,0.0086,0.005,0.0068,0.0076,0.1663,0.1309,0.0342,0.0065,0.1332,0.0085,0.0076,0.0518,0.02]},{"predicted":"gpt-5.6-luna","confidence":0.0731,"argmax":"gpt-5.5","top3":[{"model":"gpt-5.5","prob":0.2564},{"model":"gpt-5.6-sol","prob":0.1976},{"model":"qwen3.8-max","prob":0.1594}],"components":{"word":0.1173,"char":0.0845,"style":0.1363},"probs":[0.0077,0.0047,0.0154,0.009,0.0048,0.0064,0.0032,0.0048,0.0053,0.0081,0.0094,0.2564,0.0731,0.1976,0.0638,0.0819,0.0891,0.1594]},{"predicted":"claude-opus-5","confidence":0.4309,"argmax":"claude-opus-5","top3":[{"model":"claude-opus-5","prob":0.4309},{"model":"claude-opus-4-8","prob":0.0952},{"model":"glm-5.3-flash","prob":0.0892}],"components":{"word":0.1762,"char":0.2571,"style":0.2124},"probs":[0.0352,0.0592,0.0952,0.4309,0.0197,0.024,0.0044,0.0052,0.0051,0.0863,0.0892,0.0335,0.0105,0.0169,0.0092,0.0177,0.0472,0.0107]},{"predicted":"claude-sonnet-5","confidence":0.1753,"argmax":"claude-sonnet-5","top3":[{"model":"claude-sonnet-5","prob":0.1753},{"model":"glm-5.3","prob":0.1456},{"model":"claude-opus-4-8","prob":0.1026}],"components":{"word":0.0679,"char":0.1177,"style":0.0973},"probs":[0.0708,0.0827,0.1026,0.0238,0.1753,0.0127,0.0341,0.0613,0.0946,0.1456,0.0485,0.0145,0.0143,0.0194,0.0148,0.0112,0.0371,0.0367]},{"predicted":"gemini-3.1-pro-preview","confidence":0.705,"argmax":"gemini-3.1-pro-preview","top3":[{"model":"gemini-3.1-pro-preview","prob":0.705},{"model":"claude-opus-4-8","prob":0.0535},{"model":"gemini-3.6-flash","prob":0.0476}],"components":{"word":0.4704,"char":0.3713,"style":0.9331},"probs":[0.0095,0.0195,0.0535,0.0056,0.0085,0.705,0.0476,0.0472,0.0181,0.0092,0.0195,0.007,0.0038,0.0046,0.0032,0.0156,0.0068,0.0159]},{"predicted":"gpt-6-astra","confidence":0.7215,"argmax":"gpt-6-astra","top3":[{"model":"gpt-6-astra","prob":0.7215},{"model":"gemini-3.1-pro-preview","prob":0.0545},{"model":"gpt-5.6-sol","prob":0.027}],"components":{"word":0.4677,"char":0.7442,"style":0.258},"probs":[0.0093,0.0048,0.0134,0.0128,0.0045,0.0545,0.0158,0.0118,0.011,0.0129,0.0134,0.021,0.0151,0.027,0.02,0.7215,0.0113,0.0199]},{"predicted":"kimi-k3","confidence":0.2124,"argmax":"gpt-5.5","top3":[{"model":"gpt-5.5","prob":0.2622},{"model":"kimi-k3","prob":0.2124},{"model":"gpt-5.6-sol","prob":0.127}],"components":{"word":0.0627,"char":0.0852,"style":0.1223},"probs":[0.0107,0.0069,0.0234,0.0308,0.005,0.005,0.0036,0.0024,0.0034,0.0274,0.0286,0.2622,0.0293,0.127,0.0861,0.0785,0.2124,0.0572]},{"predicted":"gemini-3.6-flash","confidence":0.1203,"argmax":"gemini-3.1-pro-preview","top3":[{"model":"gemini-3.1-pro-preview","prob":0.4459},{"model":"gemini-3.6-flash","prob":0.1203},{"model":"gemini-3.8-flash","prob":0.0749}],"components":{"word":0.1848,"char":0.143,"style":0.0444},"probs":[0.023,0.0151,0.0251,0.0134,0.0215,0.4459,0.1203,0.0576,0.0749,0.0181,0.019,0.0257,0.0154,0.0145,0.0118,0.0575,0.0141,0.027]},{"predicted":"gpt-5.6-terra","confidence":0.2295,"argmax":"gpt-5.6-terra","top3":[{"model":"gpt-5.6-terra","prob":0.2295},{"model":"gpt-5.6-sol","prob":0.1235},{"model":"qwen3.8-max","prob":0.1204}],"components":{"word":0.043,"char":0.0157,"style":0.0665},"probs":[0.0533,0.0222,0.0451,0.0131,0.0236,0.0111,0.0111,0.0065,0.0103,0.0383,0.0411,0.0596,0.067,0.1235,0.2295,0.0569,0.0673,0.1204]},{"predicted":"gemini-3.7-flash","confidence":0.1613,"argmax":"gemini-3.6-flash","top3":[{"model":"gemini-3.6-flash","prob":0.3096},{"model":"gemini-3.1-pro-preview","prob":0.1855},{"model":"gemini-3.7-flash","prob":0.1613}],"components":{"word":0.1671,"char":0.1359,"style":0.0918},"probs":[0.0239,0.0166,0.0447,0.0226,0.0191,0.1855,0.3096,0.1613,0.1021,0.0123,0.0205,0.0081,0.0068,0.0109,0.008,0.0235,0.0138,0.0105]}]},"classes":["claude-fable-5","claude-opus-4-6","claude-opus-4-8","claude-opus-5","claude-sonnet-5","gemini-3.1-pro-preview","gemini-3.6-flash","gemini-3.7-flash","gemini-3.8-flash","glm-5.3","glm-5.3-flash","gpt-5.5","gpt-5.6-luna","gpt-5.6-sol","gpt-5.6-terra","gpt-6-astra","kimi-k3","qwen3.8-max"]};
/* Demo batch = the MEDIAN held-out prompt (p132: 12/18 with assignment, 9/18 without).
   The earlier demo prompt p082 was tied for the worst (7/18). Per-prompt held-out scores below. */
window.DATA.batch = {"prompt":"p132","items":[{"text":"Joseph Schumpeter identified creative destruction as the essential driving engine of capitalist dynamism, where economic progress stems not from static equilibrium, but from relentless, violent transformation. In this incessant evolutionary cycle, the perennial gale of entrepreneurial innovation sweeps through the marketplace, ruthlessly dismantling obsolete technologies, antiquated production methods, and ossified corporate monopolies. While this tumultuous process inevitably inflicts localized pain by dissolving legacy enterprises and displacing entrenched labor, it simultaneously frees vital capital and human ingenuity. These liberated resources immediately fertilize groundbreaking industrial frontiers, fostering higher productivity, superior consumer value, and unprecedented prosperity. Ultimately, capitalism perpetually renews its vitality through this turbulent metabolic cycle, proving that economic rebirth fundamentally requires the ceaseless annihilation of the old.","model":"gemini-3.7-flash"},{"text":"Joseph Schumpeter's creative destruction describes capitalism's essential paradox: progress advances by annihilating its own foundations. Innovation, he argued, is no gentle process but a perennial gale\u2014entrepreneurs unleash new technologies, products, and business models that render existing industries obsolete, wiping out established firms, jobs, and fortunes. Yet this destruction is generative: the railroad buried the stagecoach, the automobile displaced the railroad's dominance, and digital platforms toppled retail giants, each collapse releasing capital, labor, and imagination into fresh ventures. For Schumpeter, this churning is not a flaw but the engine of long-run growth, ensuring that stagnation never settles. Capitalism survives, he insisted, only by ceaselessly revolutionizing itself from within.","model":"claude-fable-5"},{"text":"Joseph Schumpeter viewed capitalism as an engine fueled by creative destruction. A relentless gale of innovation ceaselessly sweeps markets, burning down obsolete trades and outdated firms. Yet, this economic wildfire acts as vital fertilizer. Scorching away stagnant systems ensures that vibrant new industries, bolder technologies, and fresh wealth can sprout from the fertile ashes.","model":"gemini-3.1-pro-preview"},{"text":"Joseph Schumpeter envisioned capitalism as a perpetual storm, driven by what he called \"creative destruction\"\u2014the relentless process through which entrepreneurial innovation dismantles established industries while simultaneously giving birth to revolutionary new ones. The horse-drawn carriage yielded to the automobile, the telegram surrendered to the telephone, and the corner bookstore bowed before the digital marketplace, each transformation unleashing temporary chaos yet generating unprecedented prosperity. Schumpeter argued that this gale is not capitalism's flaw but its essential engine, rewarding bold entrepreneurs who dare to reimagine entire markets while punishing complacent incumbents who cling to obsolete methods. Old structures must burn so their ashes can fertilize fresh growth, ensuring that economic progress never stagnates but instead surges forward through cycles of disruption, adaptation, and renewal that define the capitalist spirit.","model":"claude-opus-4-6"},{"text":"Joseph Schumpeter\u2019s creative destruction names capitalism\u2019s restless internal weather: a gale in which innovation does not merely add new products to an unchanged economy, but overturns the structures that made yesterday\u2019s wealth possible. The steam engine weakened craft production, automobiles displaced horse-centered trades, digital platforms hollowed out newspapers, shops, and office routines; in each case, established firms, skills, and communities faced losses as new methods cut costs, altered tastes, and redirected investment. Destruction is therefore not an accidental side effect of progress but part of its mechanism, because profits lure entrepreneurs to challenge monopolies, obsolete machinery, and settled habits. Yet the fire also fertilizes: capital released from failing uses can fund unfamiliar enterprises, workers can acquire new skills, and consumers can gain cheaper, broader, or entirely novel choices. Schumpeter did not portray this upheaval as gentle or evenly beneficial; its shocks can concentrate power and leave real damage in their wake. Still, he argued that capitalism\u2019s long-run vitality depends on this ceaseless renewal, where every successful innovation eventually becomes the old order another innovator must burn through to create anew.","model":"gpt-5.6-terra"},{"text":"Joseph Schumpeter\u2019s concept of creative destruction portrays capitalism not as a machine humming toward equilibrium, but as an evolutionary storm that continually remakes the economic landscape. Entrepreneurs introduce new products, technologies, markets, and ways of organizing production, turning yesterday\u2019s profitable routines into tomorrow\u2019s expensive relics. The railway undercuts the canal, the automobile displaces the carriage, and digital platforms redraw the boundaries of commerce. Each breakthrough can ignite investment, raise productivity, and lower costs, while simultaneously destroying established firms, skills, and livelihoods. This is competition at its most radical: not merely sellers trimming prices, but innovators changing what customers want and how value is created. Temporary profits reward successful pioneers and attract imitators, whose entry spreads new methods and pressures the next round of invention. Capital and labor then migrate, often painfully and imperfectly, from declining activities toward expanding ones. Yet the ashes do not automatically nourish everyone: displaced workers may face lasting losses, communities can unravel, and powerful incumbents may try to block the very disruption that once made them rich. Schumpeter\u2019s insight is therefore neither a celebration of wreckage nor a promise of painless progress. It is that capitalism\u2019s capacity to generate wealth is inseparable from its capacity to overturn existing arrangements. The gale fertilizes new industries by releasing resources and opening opportunities, but its gains emerge through upheaval, not through the preservation of every old business.","model":"gpt-6-astra"},{"text":"Schumpeter saw capitalism not as a quiet machine but as a storm: entrepreneurs unleash innovations that cut costs, open markets, and make yesterday\u2019s assets obsolete. Railways displace canals, software hollows out clerks\u2019 routines, clean energy strains fossil empires. This \u201ccreative destruction\u201d burns firms, jobs, and habits, yet its ashes feed higher productivity, new industries, and wider possibilities. Growth, in his view, comes from this restless gale, where ruin and renewal are inseparable.","model":"gpt-5.5"},{"text":"Joseph Schumpeter's concept of creative destruction describes capitalism as a restless, evolutionary process in which relentless innovation continuously dismantles established industries to make room for newer, more efficient ones. The entrepreneur, wielding fresh technologies and reinvented methods of production, unleashes a perpetual gale that sweeps away obsolete firms, outdated models, and entrenched market leaders. This destruction, far from tragic, is the essential engine of progress: the ashes of yesterday's dominant enterprises fertilize the ground upon which tomorrow's growth flourishes. Horse-drawn carriages yield to automobiles, mainframes to smartphones, and each disruption redistributes capital, labor, and imagination toward higher productivity. Though painful for those displaced, the process drives rising living standards and dynamic prosperity. Thus, capitalism thrives not despite its turbulence, but precisely because of its ceaseless, regenerative churn.","model":"claude-opus-4-8"},{"text":"Joseph Schumpeter described capitalism as a \"perennial gale of creative destruction,\" the restless process by which innovation demolishes established industries even as it erects new ones. The steamship sank the clipper; the automobile displaced the buggy; the smartphone devoured the camera, the map, and the newspaper. This is no gentle evolution but a storm\u2014entrepreneurs armed with cheaper processes and superior products sweep away old economic structures, rendering once-dominant firms and skills obsolete. Yet from the ashes rises fertile ground: displaced capital and labor are redeployed toward emerging ventures, and productivity gains diffuse through the economy. For Schumpeter, the burning down of yesterday's industries was not capitalism's failure but its essential engine\u2014the painful, ceaseless mechanism by which growth, progress, and higher living standards are born.","model":"glm-5.3-flash"},{"text":"Joseph Schumpeter called capitalism\u2019s restless engine \u201ccreative destruction\u201d: a perpetual gale in which entrepreneurs, technologies, and business models tear through settled markets, sweeping away firms that once seemed permanent. The process is brutal but generative. Railways eclipse canals, automobiles displace carriage makers, digital platforms hollow out print empires, and artificial intelligence reorganizes today\u2019s offices; each advance strands capital, skills, and communities even as it lowers costs, expands possibilities, and creates fresh demand. Profits lure innovators into the openings left by decline, while investment, labor, and talent migrate toward more productive uses. Thus capitalism does not grow by calmly adding the new beside the old. It advances through upheaval, burning obsolete industrial forests so their released resources can fertilize emerging sectors. For Schumpeter, this ceaseless cycle of ruin and renewal is not a side effect of capitalism, but its defining force.","model":"gpt-5.6-sol"},{"text":"Joseph Schumpeter saw capitalism not as a static machine but as a perpetual storm, what he famously called creative destruction. Innovation arrives as a gale: the railroad annihilates the canal, the automobile strangles the horse-drawn carriage, digital streaming buries the video store. Old industries do not merely fade\u2014they are burned down, their capital, workers, and expertise scattered like ash across the economic landscape. Yet that ash fertilizes the soil. Freed resources flow into new ventures, entrepreneurs seize opportunities born of ruin, and productivity surges beyond what the destroyed order ever achieved. Capitalism's essential fact, Schumpeter insisted, is this incessant demolition and renewal\u2014uncomfortable, ruthless, yet the engine of long-run growth.","model":"glm-5.3"},{"text":"Joseph Schumpeter\u2019s concept of creative destruction portrays capitalism as a restless gale of innovation: entrepreneurs introduce new products, technologies, and business models that make established ones obsolete. As firms experiment, investment and competition shift toward more productive uses, while older factories, skills, and industries lose value, sometimes abruptly. The resulting closures and layoffs can be painful, yet they release labor, capital, and knowledge for emerging ventures, from online commerce displacing shops to renewable energy challenging fossil fuels. This gale does not merely erase wealth; it burns down outdated structures and leaves fertile ground for higher productivity, new jobs, and improved living standards. Its dynamism explains both economic growth and social disruption, reminding policymakers that preserving every incumbent can protect the past at the expense of the future.","model":"gpt-5.6-luna"},{"text":"Joseph Schumpeter\u2019s creative destruction portrays capitalism not as a calm mechanism of price adjustment but as a storm-driven evolutionary process in which fresh methods, products, and forms of organization violently displace established routines. The gale of innovation does not merely add wealth at the margin; it reorganizes the entire economic structure from within, turning obsolete factories, outdated skills, and once-dominant firms into compost for emerging industries. Canals yield to railroads, candles to electric light, clerical hierarchies to software platforms, and each collapse releases capital, labor, and knowledge toward more productive uses. This is not accidental damage but the essential logic of entrepreneurial change: profits reward those who break old equilibria, while competitors must imitate, adapt, or perish. The destruction is painful because jobs, communities, and prestige can vanish with startling speed, yet Schumpeter insisted that the loss fertilizes future growth by freeing resources and demonstrating new possibilities. For him, the central question of economics is therefore not how markets allocate given means, but how innovators continuously revolutionize the means themselves. Capitalism lives by dismantling its own yesterday, transforming ruin into opportunity, and compelling every generation to build upon the ashes of the last.","model":"qwen3.8-max"},{"text":"Schumpeter's creative destruction describes capitalism's relentless gale: innovation sweeps through markets, burning down stagnant industries, obsolete firms, and outdated technologies, while scattering the ash as fertile soil from which new enterprises, products, and economic structures inevitably rise, perpetually renewing the economy's vitality.","model":"kimi-k3"},{"text":"Joseph Schumpeter envisioned capitalism not as static equilibrium but as perennial storm, where entrepreneurial innovation acts as a gale sweeping through markets. This creative destruction ceaselessly topples entrenched industries, monopolies, and outdated technologies, reducing them to ash. Yet from that very ruin, nutrient-rich ground emerges for novel enterprises to sprout. Railroads gave way to automobiles, print yielded to digital; each collapse fertilizes fresh growth. Progress, therefore, demands sacrifice, transforming obsolescence into opportunity through relentless, generative upheaval.","model":"claude-sonnet-5"},{"text":"Joseph Schumpeter defined capitalism as an incessant gale of creative destruction. Spearheaded by bold entrepreneurs, fresh waves of innovation relentlessly burn through obsolete industries, consuming outdated firms to fertilize dynamic new markets, empower technological progress, and drive continuous economic prosperity.","model":"gemini-3.6-flash"},{"text":"Joseph Schumpeter insisted that capitalism is never static: it is an evolutionary process whose essential fact is creative destruction, the ceaseless gale that revolutionizes the economic structure from within, incessantly destroying the old one, incessantly creating a new one. The entrepreneur is the spark\u2014introducing a new good, a new method of production, a new market, a new source of supply, a new form of organization\u2014and each innovation detonates within an industry's comfortable routines. Canal barges yielded to railroads, gaslight to filament bulbs, telegraph wires to fiber optics, film reels to pixels; each collapse liberated capital, labor, and imagination that had been locked inside obsolete arrangements, and that released fuel fertilized the next generation of enterprise. The bankruptcy of the incumbent is therefore not a malfunction but the mechanism itself: monopoly profits attract imitators, imitation erodes rents, and erosion compels fresh invention. Growth, in this vision, is inseparable from loss\u2014prosperity advances over the ashes of what it consumed.","model":"claude-opus-5"},{"text":"Joseph Schumpeter\u2019s concept of creative destruction illuminates the turbulent, indispensable engine driving capitalist economic progress. Rejecting the neoclassical fantasy of passive equilibrium, Schumpeter argued that capitalism operates as an evolutionary process defined by perpetual instability and relentless mutation. At the core of this system roars an incessant gale of innovation, unleashed by visionary entrepreneurs who introduce novel commodities, revolutionary production methods, untapped markets, and superior organizational structures. This tempestuous gale does not merely perturb existing profit margins; it incessantly strikes at the institutional foundations of established industrial monoliths. Obsolete technologies, uncompetitive enterprises, and rigid corporate hierarchies are ruthlessly consumed by market forces, swept away as consumer demand and investment capital migrate toward superior paradigms. Although this systemic upheaval inflicts acute economic pain through lost profits, shuttered factories, and displaced workers anchored to legacy trades, it simultaneously serves a vital economic function. Like a cyclical forest fire that clears decaying undergrowth to unlock biological vitality, industrial destruction liberates finite labor, machinery, and financial resources from unproductive dormancy. By breaking the suffocating stranglehold of entrenched incumbents, this cleansing gale fertilizes the commercial terrain, nourishing agile, productive ventures that elevate human living standards across successive generations. From steam engines displacing watermills to microchips obliterating analog systems, this perpetual cycle proves that structural destruction is not an unfortunate market failure, but the tragic, indispensable prerequisite for enduring prosperity.","model":"gemini-3.8-flash"}]};
window.DATA.extras2.offline_batch = {"assignment":[{"predicted":"gemini-3.7-flash","confidence":0.3341,"argmax":"gemini-3.8-flash","top3":[{"model":"gemini-3.8-flash","prob":0.3573},{"model":"gemini-3.7-flash","prob":0.3341},{"model":"gemini-3.6-flash","prob":0.1476}],"components":{"word":0.151,"char":0.3677,"style":0.4135},"probs":[0.0056,0.0192,0.0157,0.0024,0.0196,0.0445,0.1476,0.3341,0.3573,0.0063,0.0036,0.0062,0.0063,0.0052,0.0059,0.0058,0.0032,0.0115]},{"predicted":"glm-5.3-flash","confidence":0.1111,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.2739},{"model":"claude-sonnet-5","prob":0.1866},{"model":"glm-5.3-flash","prob":0.1111}],"components":{"word":0.1189,"char":0.0773,"style":0.1248},"probs":[0.0732,0.0835,0.0643,0.0364,0.1866,0.0195,0.0161,0.0246,0.0163,0.2739,0.1111,0.0121,0.0125,0.0149,0.0119,0.0082,0.0222,0.0128]},{"predicted":"gemini-3.1-pro-preview","confidence":0.279,"argmax":"gemini-3.8-flash","top3":[{"model":"gemini-3.8-flash","prob":0.3566},{"model":"gemini-3.1-pro-preview","prob":0.279},{"model":"gemini-3.7-flash","prob":0.097}],"components":{"word":0.1724,"char":0.1297,"style":0.34},"probs":[0.0137,0.0169,0.0144,0.0103,0.0128,0.279,0.0589,0.097,0.3566,0.0186,0.0119,0.0131,0.0184,0.0163,0.0155,0.0186,0.0083,0.0197]},{"predicted":"claude-opus-4-6","confidence":0.5068,"argmax":"claude-opus-4-6","top3":[{"model":"claude-opus-4-6","prob":0.5068},{"model":"claude-sonnet-5","prob":0.1266},{"model":"gemini-3.8-flash","prob":0.0469}],"components":{"word":0.1165,"char":0.2025,"style":0.4499},"probs":[0.0308,0.5068,0.0392,0.0166,0.1266,0.0211,0.0283,0.032,0.0469,0.0313,0.0297,0.0122,0.0152,0.0139,0.0093,0.0137,0.0161,0.0102]},{"predicted":"gpt-5.6-terra","confidence":0.2995,"argmax":"gpt-5.6-terra","top3":[{"model":"gpt-5.6-terra","prob":0.2995},{"model":"gpt-5.6-sol","prob":0.2549},{"model":"gpt-5.6-luna","prob":0.1862}],"components":{"word":0.1035,"char":0.1339,"style":0.2841},"probs":[0.0054,0.006,0.0051,0.0054,0.0049,0.003,0.0053,0.0109,0.0095,0.0046,0.0093,0.0548,0.1862,0.2549,0.2995,0.0808,0.0239,0.0303]},{"predicted":"gpt-6-astra","confidence":0.1617,"argmax":"gpt-5.6-luna","top3":[{"model":"gpt-5.6-luna","prob":0.2833},{"model":"gpt-5.6-sol","prob":0.246},{"model":"gpt-6-astra","prob":0.1617}],"components":{"word":0.1855,"char":0.1314,"style":0.391},"probs":[0.0076,0.0142,0.0185,0.0039,0.0061,0.0171,0.0192,0.0427,0.0273,0.0046,0.0089,0.0259,0.2833,0.246,0.0588,0.1617,0.0121,0.0421]},{"predicted":"gpt-5.5","confidence":0.3871,"argmax":"gpt-5.5","top3":[{"model":"gpt-5.5","prob":0.3871},{"model":"gpt-5.6-sol","prob":0.1519},{"model":"gpt-5.6-luna","prob":0.1106}],"components":{"word":0.162,"char":0.1405,"style":0.1401},"probs":[0.0097,0.0051,0.007,0.006,0.0109,0.0054,0.009,0.0123,0.0156,0.0325,0.0073,0.3871,0.1106,0.1519,0.0524,0.0414,0.0609,0.075]},{"predicted":"claude-opus-4-8","confidence":0.1617,"argmax":"claude-opus-4-8","top3":[{"model":"claude-opus-4-8","prob":0.1617},{"model":"claude-sonnet-5","prob":0.1302},{"model":"claude-opus-4-6","prob":0.0967}],"components":{"word":0.088,"char":0.1098,"style":0.2379},"probs":[0.0391,0.0967,0.1617,0.023,0.1302,0.039,0.083,0.0758,0.079,0.0557,0.0286,0.0139,0.0387,0.0271,0.0243,0.0241,0.0107,0.0495]},{"predicted":"claude-fable-5","confidence":0.1008,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.306},{"model":"claude-opus-4-6","prob":0.1397},{"model":"glm-5.3-flash","prob":0.1192}],"components":{"word":0.0797,"char":0.0893,"style":0.2839},"probs":[0.1008,0.1397,0.0319,0.0539,0.0801,0.0133,0.0079,0.0107,0.0107,0.306,0.1192,0.0134,0.0196,0.0229,0.016,0.0181,0.0245,0.0113]},{"predicted":"gpt-5.6-sol","confidence":0.2663,"argmax":"gpt-5.6-sol","top3":[{"model":"gpt-5.6-sol","prob":0.2663},{"model":"gpt-5.6-luna","prob":0.1526},{"model":"gpt-5.6-terra","prob":0.1175}],"components":{"word":0.1071,"char":0.125,"style":0.3805},"probs":[0.0096,0.009,0.0082,0.0078,0.0127,0.0106,0.0126,0.0261,0.0139,0.0178,0.0205,0.1072,0.1526,0.2663,0.1175,0.0455,0.0556,0.1065]},{"predicted":"glm-5.3","confidence":0.3495,"argmax":"glm-5.3","top3":[{"model":"glm-5.3","prob":0.3495},{"model":"claude-fable-5","prob":0.1091},{"model":"glm-5.3-flash","prob":0.1055}],"components":{"word":0.0961,"char":0.084,"style":0.1832},"probs":[0.1091,0.0673,0.043,0.039,0.0465,0.0136,0.0173,0.038,0.0204,0.3495,0.1055,0.0301,0.0267,0.0173,0.0138,0.0213,0.0265,0.0151]},{"predicted":"gpt-5.6-luna","confidence":0.3376,"argmax":"gpt-5.6-luna","top3":[{"model":"gpt-5.6-luna","prob":0.3376},{"model":"qwen3.8-max","prob":0.2009},{"model":"gpt-5.6-terra","prob":0.0964}],"components":{"word":0.2366,"char":0.3707,"style":0.2204},"probs":[0.0094,0.0162,0.0136,0.0087,0.0135,0.0113,0.0163,0.0327,0.0244,0.0072,0.0092,0.0317,0.3376,0.088,0.0964,0.0666,0.0165,0.2009]},{"predicted":"qwen3.8-max","confidence":0.2721,"argmax":"qwen3.8-max","top3":[{"model":"qwen3.8-max","prob":0.2721},{"model":"gpt-5.6-luna","prob":0.1462},{"model":"gpt-5.6-sol","prob":0.1447}],"components":{"word":0.0925,"char":0.0515,"style":0.1013},"probs":[0.0144,0.0211,0.022,0.0095,0.0198,0.0139,0.0297,0.0492,0.0228,0.0134,0.0145,0.0799,0.1462,0.1447,0.0785,0.0272,0.0211,0.2721]},{"predicted":"claude-sonnet-5","confidence":0.2344,"argmax":"claude-sonnet-5","top3":[{"model":"claude-sonnet-5","prob":0.2344},{"model":"claude-opus-4-6","prob":0.1976},{"model":"gpt-5.6-sol","prob":0.0688}],"components":{"word":0.2115,"char":0.1803,"style":0.969},"probs":[0.0581,0.1976,0.0222,0.0154,0.2344,0.0106,0.0236,0.0513,0.0352,0.0385,0.0398,0.041,0.0273,0.0688,0.0526,0.0072,0.0188,0.0576]},{"predicted":"kimi-k3","confidence":0.0185,"argmax":"gemini-3.8-flash","top3":[{"model":"gemini-3.8-flash","prob":0.2848},{"model":"glm-5.3","prob":0.1238},{"model":"qwen3.8-max","prob":0.0754}],"components":{"word":0.0392,"char":0.0336,"style":0.0075},"probs":[0.0137,0.0263,0.073,0.0078,0.0605,0.0357,0.0324,0.0685,0.2848,0.1238,0.02,0.0199,0.0553,0.0521,0.0188,0.0134,0.0185,0.0754]},{"predicted":"gemini-3.8-flash","confidence":0.3971,"argmax":"gemini-3.8-flash","top3":[{"model":"gemini-3.8-flash","prob":0.3971},{"model":"gemini-3.7-flash","prob":0.1505},{"model":"gemini-3.1-pro-preview","prob":0.1256}],"components":{"word":0.1826,"char":0.3015,"style":0.5166},"probs":[0.0132,0.0281,0.0126,0.0069,0.0186,0.1256,0.1197,0.1505,0.3971,0.0138,0.0092,0.0164,0.0207,0.0125,0.0208,0.0098,0.0076,0.017]},{"predicted":"claude-opus-5","confidence":0.2381,"argmax":"claude-opus-5","top3":[{"model":"claude-opus-5","prob":0.2381},{"model":"glm-5.3","prob":0.1668},{"model":"claude-opus-4-6","prob":0.1242}],"components":{"word":0.1492,"char":0.0567,"style":0.0699},"probs":[0.0621,0.1242,0.052,0.2381,0.1033,0.0223,0.0134,0.0198,0.0102,0.1668,0.0471,0.02,0.0231,0.0135,0.021,0.0093,0.0457,0.008]},{"predicted":"gemini-3.6-flash","confidence":0.2373,"argmax":"gemini-3.7-flash","top3":[{"model":"gemini-3.7-flash","prob":0.3784},{"model":"gemini-3.6-flash","prob":0.2373},{"model":"gemini-3.8-flash","prob":0.2285}],"components":{"word":0.121,"char":0.1357,"style":0.1344},"probs":[0.004,0.0181,0.0067,0.0029,0.0137,0.0364,0.2373,0.3784,0.2285,0.0048,0.0037,0.0082,0.0088,0.0102,0.0112,0.0095,0.0061,0.0116]}]};
window.DATA.extras2.prompt_scores = [7, 7, 7, 7, 10, 10, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 14, 14, 16, 16, 16];
/* model types */
window.DATA.model_types = {"rows": [{"name": "RNN", "sub": "bidirectional RNN, trained from scratch \u00b7 65 s", "v": 0.1843}, {"name": "Transformer (from scratch)", "sub": "2-layer encoder, 4 heads \u00b7 10 min", "v": 0.1919}, {"name": "LSTM", "sub": "bidirectional LSTM, trained from scratch \u00b7 5 min", "v": 0.2551}, {"name": "CNN (TextCNN)", "sub": "camp starter, best tuned run \u00b7 ~1 min", "v": 0.2576}, {"name": "Pretrained Transformer, fine-tuned", "sub": "DeBERTa-v3-small, 8 epochs \u00b7 1.7 h", "v": 0.2803}, {"name": "TF-IDF + style", "sub": "word + character TF-IDF + style features, logistic regression \u00b7 22 s", "v": 0.3359}, {"name": "TF-IDF + frozen pretrained Transformers", "sub": "+ 5 DeBERTa/RoBERTa \"fingerprints\" (not retrained)", "v": 0.4167}, {"name": "Final: + one-per-model assignment", "sub": "each model used once per prompt group \u00b7 what we use", "v": 0.6061, "best": true}], "note": "All real runs on the same 22 validation prompts (396 passages), balanced accuracy. RNN, LSTM and Transformer use the same vocabulary (1,000 tokens), batch size, early stopping and training loop as the TextCNN. Models trained from scratch overfit: 1,889 training passages are too few. The held-out test was not used for any of these."};
