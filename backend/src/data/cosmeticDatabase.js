// ====================================================================
// 🧴 COMPREHENSIVE COSMETIC & DERMATOLOGICAL INGREDIENTS DATABASE
// Evaluated for Indian Skincare, Haircare, Babycare & Personal Care
// ====================================================================

export const COSMETIC_INGREDIENTS_DB = {
  // 🌿 Safe & High-Benefit Actives
  "niacinamide": {
    name: "Niacinamide (Vitamin B3)",
    risk: "safe",
    benefitScore: 15,
    description: "Strengthens skin barrier, regulates sebum, fades dark spots, and reduces inflammation.",
    descriptionHi: "Skin barrier mazboot karta hai, daag-dhabbe kam karta hai aur redness hatata hai."
  },
  "hyaluronic acid": {
    name: "Hyaluronic Acid / Sodium Hyaluronate",
    risk: "safe",
    benefitScore: 15,
    description: "Powerful humectant that holds up to 1000x its weight in water, providing deep cellular hydration.",
    descriptionHi: "Skin ko gehraai se hydrate karta hai aur dry lines ko smooth banata hai."
  },
  "salicylic acid": {
    name: "Salicylic Acid (BHA 2%)",
    risk: "safe",
    benefitScore: 12,
    description: "Oil-soluble beta hydroxy acid that exfoliates inside pores, clearing blackheads & acne.",
    descriptionHi: "Pores ke andar jakar blackheads aur pimples ko jad se saaf karta hai."
  },
  "vitamin c": {
    name: "Vitamin C (L-Ascorbic Acid / Ethyl Ascorbic)",
    risk: "safe",
    benefitScore: 14,
    description: "Potent antioxidant that fights free radicals, boosts collagen, and brightens sun pigmentation.",
    descriptionHi: "Skin ki chamak badhata hai aur dhoop ke nuksan se bachata hai."
  },
  "zinc pca": {
    name: "Zinc PCA / Zinc Oxide",
    risk: "safe",
    benefitScore: 12,
    description: "Calms active acne, regulates oil production, and provides mineral antimicrobial/UV protection.",
    descriptionHi: "Oil control karta hai aur acne bacteria ko khatam karta hai."
  },
  "ceramides": {
    name: "Ceramides (NP, AP, EOP)",
    risk: "safe",
    benefitScore: 15,
    description: "Essential skin lipids that restore damaged skin barrier and lock in moisture permanently.",
    descriptionHi: "Skin ke protective layer ko repair karta hai aur nami ko lock karta hai."
  },
  "glycerin": {
    name: "Vegetable Glycerin",
    risk: "safe",
    benefitScore: 10,
    description: "Pure plant-derived humectant that draws water into outer skin layers safely.",
    descriptionHi: "Natural plant moisturizer jo bina chipchipahat ke nami deta hai."
  },
  "aloe vera": {
    name: "Aloe Barbadensis (Aloe Vera)",
    risk: "safe",
    benefitScore: 10,
    description: "Soothes irritated skin, cools sunburns, and delivers anti-inflammatory relief.",
    descriptionHi: "Natural thandak aur sujan kam karne wala herbal extract."
  },
  "retinol": {
    name: "Retinol / Vitamin A",
    risk: "safe",
    benefitScore: 14,
    description: "Gold-standard anti-aging active that speeds up cell turnover and collagen synthesis.",
    descriptionHi: "Jhurriyan kam karta hai aur nai skin cells banata hai."
  },
  "squalane": {
    name: "Plant Squalane",
    risk: "safe",
    benefitScore: 12,
    description: "Lightweight non-comedogenic oil mimicking natural sebum to hydrate without clogging pores.",
    descriptionHi: "Bina pores band kiye skin ko soft aur glow deta hai."
  },
  "centella asiatica": {
    name: "Centella Asiatica (Cica)",
    risk: "safe",
    benefitScore: 12,
    description: "Ancient medicinal herb that accelerates wound healing and repairs compromised barriers.",
    descriptionHi: "Skin rash aur irritation ko tezi se theek karta hai."
  },
  "green tea extract": {
    name: "Green Tea Extract (Camellia Sinensis)",
    risk: "safe",
    benefitScore: 10,
    description: "Antioxidant rich in EGCG that protects against environmental pollution and calms acne.",
    descriptionHi: "Pollution se bachav aur oily skin ko control karne wala antioxidant."
  },
  "panthenol": {
    name: "Panthenol (Pro-Vitamin B5)",
    risk: "safe",
    benefitScore: 12,
    description: "Deeply moisturizing agent that soothes red, itchy or compromised skin.",
    descriptionHi: "Khujli aur laal skin ko shaant karne wala Provitamin B5."
  },

  // ⚠️ High & Moderate Hazard Ingredients
  "methylparaben": {
    name: "Methylparaben / Propylparaben",
    risk: "high",
    penalty: 20,
    description: "Synthetic paraben preservative linked to endocrine disruption, hormonal imbalance, and allergic contact dermatitis.",
    descriptionHi: "Chemical preservative jo harmone system ko prabhavit kar sakta hai."
  },
  "propylparaben": {
    name: "Propylparaben",
    risk: "high",
    penalty: 20,
    description: "Paraben preservative with high estrogenic activity and environmental persistence.",
    descriptionHi: "Haanikarak paraben preservative jo body ke liye risky hai."
  },
  "sodium lauryl sulfate": {
    name: "Sodium Lauryl Sulfate (Harsh SLS)",
    risk: "high",
    penalty: 18,
    description: "Aggressive stripping detergent that severely damages skin moisture barrier and causes irritation.",
    descriptionHi: "Kator jhaag chemical jo skin ki natural nami cheen leta hai."
  },
  "sodium laureth sulfate": {
    name: "Sodium Laureth Sulfate (SLES)",
    risk: "moderate",
    penalty: 10,
    description: "Ethoxylated surfactant that can cause scalp/eye irritation and potential 1,4-dioxane contamination traces.",
    descriptionHi: "Jhaag banane wala surfactant jo sensitive skin ko dry kar sakta hai."
  },
  "alcohol denat": {
    name: "Alcohol Denat / SD Alcohol",
    risk: "moderate",
    penalty: 12,
    description: "Drying alcohol that strips the epidermal lipid barrier and stimulates excess rebound oiliness.",
    descriptionHi: "Skin ko zyada dry karne wala alcohol jo barrier ko kamzor banata hai."
  },
  "oxybenzone": {
    name: "Oxybenzone (Benzophenone-3)",
    risk: "high",
    penalty: 22,
    description: "Chemical UV filter with high systemic absorption, coral reef toxicity, and endocrine-disrupting potential.",
    descriptionHi: "Chemical sunscreen filter jo khoon mein absorb hokar harmones par asar daal sakta hai."
  },
  "octinoxate": {
    name: "Octinoxate (Ethylhexyl Methoxycinnamate)",
    risk: "moderate",
    penalty: 10,
    description: "UVB chemical filter linked to thyroid alterations and photosensitivity in high concentrations.",
    descriptionHi: "Chemical sunscreen filter jo sensitive skin par reaction kar sakta hai."
  },
  "mineral oil": {
    name: "Mineral Oil / Paraffinum Liquidum",
    risk: "moderate",
    penalty: 8,
    description: "Petroleum-derived occlusive oil that can trap sweat and bacteria, leading to comedones on acne-prone skin.",
    descriptionHi: "Petroleum se bana tel jo pores ko band karke pimples badha sakta hai."
  },
  "bht": {
    name: "BHT (Butylated Hydroxytoluene)",
    risk: "moderate",
    penalty: 10,
    description: "Synthetic antioxidant preservative flagged for potential bioaccumulation and respiratory sensitization.",
    descriptionHi: "Synthetic preservative jo long-term use mein allergy kar sakta hai."
  },
  "fragrance": {
    name: "Synthetic Fragrance / Parfum",
    risk: "moderate",
    penalty: 10,
    description: "Undisclosed cocktail of aroma chemicals; leading cause of allergic contact dermatitis in cosmetics.",
    descriptionHi: "Nakli khushboo jo allergy aur skin laal hone ka mukhya kaaran hai."
  },
  "phenoxyethanol": {
    name: "Phenoxyethanol",
    risk: "safe",
    benefitScore: 0,
    description: "Widely used safe preservative alternative to parabens when formulated under 1%.",
    descriptionHi: "Paraben ka surakshit vikalp jo product ko kharab hone se bachata hai."
  }
};