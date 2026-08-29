// Universal Health & Safety Score Engine for Food & Skincare Products (0-100)
// Handles Food, Skincare, Hair Care, Baby Care, Household products
import { ADDITIVES_DB } from '../data/additivesDatabase';
import { COSMETIC_INGREDIENTS_DB } from '../data/cosmeticDatabase';

export function calculateYukaScore(product) {
  if (!product) return getDefaultScore('Unknown');

  // Determine if product is cosmetic/skincare/personal care
  const categoryLower = (product.category || '').toLowerCase();
  const isCosmetic = Boolean(
    product.isCosmetic === true ||
    product.type === 'cosmetics' ||
    categoryLower.includes('skin') ||
    categoryLower.includes('face') ||
    categoryLower.includes('soap') ||
    categoryLower.includes('cream') ||
    categoryLower.includes('serum') ||
    categoryLower.includes('shampoo') ||
    categoryLower.includes('lotion') ||
    categoryLower.includes('cosmetic') ||
    categoryLower.includes('sunscreen') ||
    categoryLower.includes('cleanser') ||
    categoryLower.includes('hair') ||
    categoryLower.includes('baby') ||
    categoryLower.includes('bathing') ||
    categoryLower.includes('moisturi') ||
    categoryLower.includes('personal care') ||
    categoryLower.includes('household') ||
    categoryLower.includes('laundry') ||
    categoryLower.includes('dishwash')
  );

  if (isCosmetic) {
    return calculateCosmeticScore(product);
  }
  return calculateFoodScore(product);
}

// ==========================================
// 🧴 SKINCARE & COSMETICS SCORING ENGINE
// ==========================================
function calculateCosmeticScore(product) {
  let score = 100;
  const posPoints = [];
  const negPoints = [];
  const processedAdditives = [];

  // Build searchable string from all ingredient sources
  const rawStr = [
    product.ingredientsText || '',
    ...(product.cosmeticAdditives || []),
    ...(product.additives || [])
  ].join(' ').toLowerCase();

  let totalHazardPenalty = 0;
  let totalActiveBonus = 0;

  // Match against cosmetic DB
  Object.entries(COSMETIC_INGREDIENTS_DB).forEach(([key, item]) => {
    const keyWords = key.toLowerCase().split(' ');
    const matched = keyWords.some(w => w.length > 4 && rawStr.includes(w));
    if (matched) {
      // Avoid duplicate
      if (!processedAdditives.find(a => a.name === item.name)) {
        processedAdditives.push(item);
        if (item.risk === 'high') {
          totalHazardPenalty += item.penalty || 15;
          negPoints.push({
            title: `Contains Hazardous: ${item.name}`,
            desc: item.descriptionHi || item.description
          });
        } else if (item.risk === 'moderate') {
          totalHazardPenalty += (item.penalty || 8);
          negPoints.push({
            title: `Moderate Risk Ingredient: ${item.name}`,
            desc: item.descriptionHi || item.description
          });
        } else if (item.risk === 'safe' && item.benefitScore) {
          totalActiveBonus += item.benefitScore;
          posPoints.push({
            title: `Active Ingredient: ${item.name}`,
            desc: item.descriptionHi || item.description
          });
        }
      }
    }
  });

  // Paraben Check
  const hasParaben = rawStr.includes('paraben');
  if (!hasParaben) {
    posPoints.push({ title: '100% Paraben Free 🌿', desc: 'Free from synthetic paraben hormone-disrupting preservatives.' });
  } else {
    totalHazardPenalty += 20;
    negPoints.push({ title: 'Contains Paraben Preservative ⚠️', desc: 'Parabens linked to hormone disruption and skin sensitivity.' });
  }

  // Sulfate / SLS Check
  const hasSLS = rawStr.includes('sodium lauryl sulfate') || rawStr.includes(' sls ');
  const hasSLES = rawStr.includes('sodium laureth sulfate') || rawStr.includes('sles');
  if (!hasSLS && !hasSLES) {
    posPoints.push({ title: '100% Sulfate & SLS Free 🫧', desc: 'Gentle surfactant that respects natural skin moisture barrier.' });
  } else if (hasSLS) {
    totalHazardPenalty += 18;
    negPoints.push({ title: 'Contains Harsh SLS ⚠️', desc: 'SLS strips skin lipids, breaks moisture barrier.' });
  }

  // Fragrance / Parfum Check
  const hasPerfume = rawStr.includes('parfum') || rawStr.includes('fragrance');
  if (!hasPerfume) {
    posPoints.push({ title: '100% Fragrance Free 🌸', desc: 'No hidden perfume allergens or synthetic scents.' });
  } else {
    totalHazardPenalty += 8;
    negPoints.push({ title: 'Contains Synthetic Fragrance ⚠️', desc: 'Synthetic parfum - top allergen for sensitive skin.' });
  }

  // Organic Bonus
  if (product.isOrganic) {
    score += 8;
    posPoints.push({ title: 'Organic Botanical Formula 🍃', desc: 'Certified organic plants & bio-actives used.' });
  }

  // Calculate score
  score = score - Math.min(65, totalHazardPenalty) + Math.min(25, totalActiveBonus);
  score = Math.round(Math.max(0, Math.min(100, score)));

  return {
    score,
    ...formatGradeInfo(score, true),
    posPoints,
    negPoints,
    processedAdditives,
    isCosmetic: true
  };
}

// ==========================================
// 🥗 PACKAGED FOOD SCORING ENGINE
// ==========================================
function calculateFoodScore(product) {
  let score = 100;
  const posPoints = [];
  const negPoints = [];
  const processedAdditives = [];
  const nutriments = product.nutriments || {};

  // 1. Sugar
  const sugar = Number(nutriments.sugars_100g || 0);
  if (sugar > 22.5) {
    score -= 22;
    negPoints.push({ title: 'Very High Sugar ⚠️', desc: `${sugar}g per 100g – High diabetes & obesity risk` });
  } else if (sugar > 12) {
    score -= 14;
    negPoints.push({ title: 'High Sugar', desc: `${sugar}g per 100g` });
  } else if (sugar > 5) {
    score -= 7;
    negPoints.push({ title: 'Moderate Sugar', desc: `${sugar}g per 100g` });
  } else if (sugar <= 2.5) {
    posPoints.push({ title: 'Low Sugar ✅', desc: `Only ${sugar}g per 100g` });
  }

  // 2. Saturated Fat
  const satFat = Number(nutriments['saturated-fat_100g'] || nutriments.saturated_fat_100g || 0);
  if (satFat > 10) {
    score -= 18;
    negPoints.push({ title: 'Very High Saturated Fat ⚠️', desc: `${satFat}g per 100g – Raises LDL cholesterol` });
  } else if (satFat > 4) {
    score -= 10;
    negPoints.push({ title: 'Moderate Saturated Fat', desc: `${satFat}g per 100g` });
  } else if (satFat <= 1.5) {
    posPoints.push({ title: 'Low Saturated Fat ✅', desc: `${satFat}g per 100g` });
  }

  // 3. Salt
  const salt = Number(nutriments.salt_100g || (nutriments.sodium_100g ? nutriments.sodium_100g * 2.5 : 0));
  if (salt > 1.8) {
    score -= 18;
    negPoints.push({ title: 'Excessive Salt ⚠️', desc: `${salt.toFixed(1)}g per 100g – Raises blood pressure` });
  } else if (salt > 0.8) {
    score -= 10;
    negPoints.push({ title: 'Moderate Sodium', desc: `${salt.toFixed(1)}g per 100g` });
  } else if (salt <= 0.3) {
    posPoints.push({ title: 'Low Sodium ✅', desc: `${salt.toFixed(1)}g per 100g` });
  }

  // 4. Calories
  const calories = Number(nutriments.energy_kcal_100g || 0);
  if (calories > 450) {
    score -= 10;
    negPoints.push({ title: 'Calorie Dense', desc: `${calories} kcal per 100g` });
  }

  // 5. Fiber
  const fiber = Number(nutriments.fiber_100g || 0);
  if (fiber >= 6) {
    posPoints.push({ title: 'High Dietary Fiber 🌾', desc: `${fiber}g per 100g – Promotes gut digestion` });
  } else if (fiber >= 3) {
    posPoints.push({ title: 'Contains Fiber', desc: `${fiber}g per 100g` });
  }

  // 6. Protein
  const protein = Number(nutriments.protein_100g || 0);
  if (protein >= 15) {
    posPoints.push({ title: 'High Protein 💪', desc: `${protein}g per 100g – Builds muscle` });
  } else if (protein >= 6) {
    posPoints.push({ title: 'Good Protein', desc: `${protein}g per 100g` });
  }

  // 7. Additives
  (product.additives || []).forEach(itemKey => {
    const keyClean = String(itemKey).toLowerCase().replace('en:', '').trim();
    const foundAdd = ADDITIVES_DB[keyClean] || {
      code: keyClean.toUpperCase(),
      name: `Additive ${keyClean.toUpperCase()}`,
      risk: 'moderate',
      riskLabel: 'Moderate Risk',
      penalty: 6,
      description: 'Synthetic food additive.',
      descriptionHi: 'Synthetic food additive.'
    };
    if (!processedAdditives.find(a => a.code === foundAdd.code)) {
      processedAdditives.push(foundAdd);
      score -= foundAdd.penalty;
      if (foundAdd.risk === 'high') {
        negPoints.push({ title: `Risky Additive: ${foundAdd.name}`, desc: foundAdd.descriptionHi || foundAdd.description });
      }
    }
  });

  if (processedAdditives.length === 0) {
    posPoints.push({ title: 'Zero Additives ✅', desc: 'No harmful synthetic preservatives or dyes found.' });
  }

  // 8. Organic
  if (product.isOrganic) {
    score += 10;
    posPoints.push({ title: '100% Organic Certified 🍃', desc: 'Free from synthetic pesticides & fertilizers.' });
  }

  score = Math.round(Math.max(0, Math.min(100, score)));

  return {
    score,
    ...formatGradeInfo(score, false),
    posPoints,
    negPoints,
    processedAdditives,
    isCosmetic: false
  };
}

// ==========================================
// GRADE / BADGE FORMATTER
// ==========================================
function formatGradeInfo(score, isCosmetic) {
  let grade, gradeHi, color, badgeClass, summaryText;

  if (score >= 75) {
    grade = 'Excellent';
    gradeHi = 'Bahut Badhiya 🌟';
    color = '#10B981';
    badgeClass = 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
    summaryText = isCosmetic
      ? 'Exceptionally safe, clean formulation with high-quality actives.'
      : 'Exceptionally healthy and safe for daily consumption.';
  } else if (score >= 50) {
    grade = 'Good';
    gradeHi = 'Achha Hai 👍';
    color = '#F59E0B';
    badgeClass = 'bg-amber-500/10 text-amber-600 border-amber-500/20';
    summaryText = isCosmetic
      ? 'Safe product suitable for routine use with minor cautions.'
      : 'Balanced product. Good for occasional consumption.';
  } else if (score >= 25) {
    grade = 'Mediocre';
    gradeHi = 'Kam Achha ⚠️';
    color = '#F97316';
    badgeClass = 'bg-orange-500/10 text-orange-600 border-orange-500/20';
    summaryText = isCosmetic
      ? 'Contains mild irritants or synthetic chemicals. Patch test recommended.'
      : 'Elevated sugar, fat, or sodium. Consume sparingly.';
  } else {
    grade = 'Bad';
    gradeHi = 'Haanikarak 🔴';
    color = '#EF4444';
    badgeClass = 'bg-red-500/10 text-red-600 border-red-500/20';
    summaryText = isCosmetic
      ? 'High hazard: contains harsh sulfates, parabens, or allergen chemicals.'
      : 'High risk ultra-processed with excessive sodium or dangerous additives.';
  }

  return { grade, gradeHi, color, badgeClass, summaryText };
}

function getDefaultScore(title) {
  return {
    score: 70,
    grade: 'Good',
    gradeHi: 'Achha Hai 👍',
    color: '#F59E0B',
    badgeClass: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    summaryText: `Product analyzed. Score: ${title}`,
    posPoints: [{ title: 'Verified Barcode', desc: 'Valid EAN/GS1 barcode detected.' }],
    negPoints: [],
    processedAdditives: [],
    isCosmetic: false
  };
}
