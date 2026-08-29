// Additives database with E-numbers / INS numbers and hazard levels according to European Food Safety Authority & WHO/Yuka standards

export const ADDITIVES_DB = {
  'e621': {
    code: 'E621 / INS 621',
    name: 'Monosodium Glutamate (MSG)',
    risk: 'high', // 'high', 'moderate', 'low', 'safe'
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 12,
    description: 'Flavor enhancer that can cause neurotoxicity, headaches, obesity, and overeating triggers.',
    descriptionHi: 'Swaad badhane wala chemical jo ghuthan, sar dard aur zyada khane ki aadat paida kar sakta hai.'
  },
  'e102': {
    code: 'E102 / INS 102',
    name: 'Tartrazine (Yellow #5)',
    risk: 'high',
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 12,
    description: 'Artificial yellow dye linked to hyperactivity in children, asthma, and allergic reactions.',
    descriptionHi: 'Nakli peela rang jo bachon mein chidchidapan aur asthma ki bimari se juda hai.'
  },
  'e320': {
    code: 'E320 / INS 320',
    name: 'Butylated Hydroxyanisole (BHA)',
    risk: 'high',
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 15,
    description: 'Preservative classified as potential human carcinogen (cancer risk) and endocrine disruptor.',
    descriptionHi: 'Preservative jo hormone ki gadbadi aur cancer ke khatre ko badha sakta hai.'
  },
  'e211': {
    code: 'E211 / INS 211',
    name: 'Sodium Benzoate',
    risk: 'moderate',
    riskLabel: 'Moderate Risk (Madhyam Khatra)',
    penalty: 8,
    description: 'Preservative that can form benzene (a known carcinogen) when combined with Vitamin C.',
    descriptionHi: 'Preservative jo Vitamin C ke saath milkar harmful compound bana sakta hai.'
  },
  'e150d': {
    code: 'E150d / INS 150d',
    name: 'Ammonia Caramel IV',
    risk: 'high',
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 10,
    description: 'Caramel color produced with ammonium compounds, containing 4-MEI (potential carcinogen).',
    descriptionHi: 'Dark color dye jisme 4-MEI chemical hota hai jo health ke liye haanikarak hai.'
  },
  'e407': {
    code: 'E407 / INS 407',
    name: 'Carrageenan',
    risk: 'moderate',
    riskLabel: 'Moderate Risk (Madhyam Khatra)',
    penalty: 8,
    description: 'Thickener derived from red seaweed that may cause gastrointestinal inflammation and ulcers.',
    descriptionHi: 'Gadha karne wala agent jo pet mein sujan aur ulcers paida kar sakta hai.'
  },
  'e951': {
    code: 'E951 / INS 951',
    name: 'Aspartame',
    risk: 'high',
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 12,
    description: 'Artificial sweetener linked to metabolic disturbances, gut dysbiosis, and potential neurological effects.',
    descriptionHi: 'Nakli meetha chemical jo gut health aur metabolism ko kharab karta hai.'
  },
  'e471': {
    code: 'E471 / INS 471',
    name: 'Mono- and Diglycerides of Fatty Acids',
    risk: 'low',
    riskLabel: 'Low Risk (Kam Khatra)',
    penalty: 4,
    description: 'Emulsifier that may contain trans fats depending on processing quality.',
    descriptionHi: 'Emulsifier jo kabhi kabhi trans fats ke traces rakhta hai.'
  },
  'palm-oil': {
    code: 'Palm Oil / INS Fat',
    name: 'Refined Palm Oil / Palmolein',
    risk: 'high',
    riskLabel: 'High Risk (Haanikarak)',
    penalty: 15,
    description: 'Cheap oil extremely high in saturated fats and 3-MCPD esters formed during high-temp refining, damaging heart health.',
    descriptionHi: 'Sasta tel jisme saturated fat aur refining toxins hote hain jo dil ke liye harmful hain.'
  },
  'e330': {
    code: 'E330 / INS 330',
    name: 'Citric Acid',
    risk: 'safe',
    riskLabel: 'Safe (Surakshit)',
    penalty: 0,
    description: 'Natural acidity regulator derived from citrus fruits. Safe for consumption.',
    descriptionHi: 'Nimbu se milne wala natural acid jo khane ko taaza rakhta hai.'
  },
  'e322': {
    code: 'E322 / INS 322',
    name: 'Lecithin (Soy/Sunflower)',
    risk: 'safe',
    riskLabel: 'Safe (Surakshit)',
    penalty: 0,
    description: 'Natural emulsifier derived from soybeans or sunflower seeds. Harmless.',
    descriptionHi: 'Soybean ya sunflower se bana natural emulsifier jo safe hai.'
  },
  'e500': {
    code: 'E500 / INS 500',
    name: 'Sodium Carbonates (Baking Soda)',
    risk: 'safe',
    riskLabel: 'Safe (Surakshit)',
    penalty: 0,
    description: 'Standard raising agent used in bakery products.',
    descriptionHi: 'Aam baking soda jo safe hota hai.'
  }
};
