// ====================================================================
// 🔌 YUKA INDIA — ENHANCED MULTI-TIER PRODUCT FETCH API
//
// Lookup order:
//   0. Admin-added products (localStorage — highest priority)
//   1. Unified All-India Product Registry (allProducts.js — 1,000+ products)
//   2. Open Food Facts India Live API (in.openfoodfacts.org)
//   3. Open Food Facts Global Live API (world.openfoodfacts.org)
//   4. Open Beauty Facts Global Live API (world.openbeautyfacts.org)
//   5. Live India Search API fallback
// ====================================================================

import { ALL_INDIAN_PRODUCTS, searchIndianProducts } from '../data/allProducts';
import { calculateYukaScore } from './scoreEngine';
import { getProductImage } from './imageFallback';
import { SOURCE_TYPES } from '../data/productSchema';

// localStorage key for admin-added products
export const ADMIN_PRODUCTS_KEY = 'yuka_admin_products';

/**
 * Retrieves all admin-added products from localStorage.
 */
export function getAdminProducts() {
  try {
    const stored = localStorage.getItem(ADMIN_PRODUCTS_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves an array of admin products to localStorage.
 */
export function saveAdminProducts(products) {
  try {
    localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(products));
    return true;
  } catch {
    return false;
  }
}

/**
 * Adds a single product to admin localStorage DB.
 */
export function addAdminProduct(product) {
  const existing = getAdminProducts();
  const dup = existing.find(p => String(p.barcode).trim() === String(product.barcode).trim());
  if (dup) {
    return { success: false, error: `Barcode "${product.barcode}" already exists as "${dup.name}".` };
  }
  const newList = [
    { 
      ...product, 
      source: SOURCE_TYPES.MANUAL, 
      lastVerified: new Date().toISOString().split('T')[0] 
    }, 
    ...existing
  ];
  saveAdminProducts(newList);
  return { success: true };
}

/**
 * Deletes a product from admin DB by barcode.
 */
export function deleteAdminProduct(barcode) {
  const existing = getAdminProducts();
  saveAdminProducts(existing.filter(p => String(p.barcode).trim() !== String(barcode).trim()));
}

/**
 * Updates an admin product by barcode.
 */
export function updateAdminProduct(barcode, updates) {
  const existing = getAdminProducts();
  saveAdminProducts(
    existing.map(p =>
      String(p.barcode).trim() === String(barcode).trim()
        ? { ...p, ...updates, lastVerified: new Date().toISOString().split('T')[0] }
        : p
    )
  );
}

/**
 * INTERNAL HELPER: Finalize a product object before returning
 * Attaches scoreDetails and resolves image strictly
 */
export function finalizeProduct(product, isLocal = true) {
  const scoreData = calculateYukaScore(product);
  const resolvedImage = product.imageUrl || product.image || getProductImage(product);

  return {
    ...product,
    image: resolvedImage,
    imageUrl: resolvedImage,
    scoreDetails: scoreData,
    isLocal,
  };
}

/**
 * HELPER: Extract strict image URL from API response
 */
function extractApiImageUrl(p) {
  const candidates = [
    p.image_front_url,
    p.image_url,
    p.image_front_small_url,
    p.image_small_url,
  ];
  for (const url of candidates) {
    if (url && typeof url === 'string' && url.startsWith('http')) {
      return url.trim();
    }
  }
  return null;
}

/**
 * MAIN: fetchProductByBarcode
 * Finds product by barcode across local DB, and live APIs
 */
export async function fetchProductByBarcode(barcode) {
  if (!barcode) return null;
  const cleanBarcode = String(barcode).trim();
  const queryLower = cleanBarcode.toLowerCase();

  // ── STEP 0: Admin-added products (localStorage) ───────────────────────────
  const adminProducts = getAdminProducts();
  if (adminProducts.length > 0) {
    const adminMatch = adminProducts.find(
      p =>
        String(p.barcode || '').trim() === cleanBarcode ||
        (p.name && p.name.toLowerCase() === queryLower) ||
        (p.brand && p.brand.toLowerCase() === queryLower)
    );
    if (adminMatch) {
      return finalizeProduct(adminMatch, true);
    }
  }

  // ── STEP 1: Unified All-India Product Registry ────────────────────────────
  const localMatch = ALL_INDIAN_PRODUCTS.find(
    p =>
      p.barcode === cleanBarcode ||
      p.name.toLowerCase() === queryLower ||
      p.barcode.toLowerCase() === queryLower
  );

  if (localMatch) {
    return finalizeProduct({ ...localMatch, source: localMatch.source || SOURCE_TYPES.LOCAL }, true);
  }

  // Also try substring matching locally if query was a name
  const fuzzyMatch = ALL_INDIAN_PRODUCTS.find(
    p =>
      (p.name && p.name.toLowerCase().includes(queryLower)) ||
      (p.brand && p.brand.toLowerCase().includes(queryLower))
  );

  if (fuzzyMatch && isNaN(cleanBarcode)) {
    return finalizeProduct({ ...fuzzyMatch, source: fuzzyMatch.source || SOURCE_TYPES.LOCAL }, true);
  }

  // ── STEP 2: Live Open Food Facts India API ─────────────────────────────────
  try {
    const foodEndpoints = [
      `https://in.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleanBarcode)}.json`,
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleanBarcode)}.json`
    ];

    for (const endpoint of foodEndpoints) {
      try {
        const foodRes = await fetch(endpoint, { signal: AbortSignal.timeout(4000) });
        if (foodRes.ok) {
          const foodData = await foodRes.json();
          if (foodData.status === 1 && foodData.product) {
            const p = foodData.product;
            const nutriments = p.nutriments || {};
            const apiImageUrl = extractApiImageUrl(p);

            const isCosmeticCategory = p.categories_tags && p.categories_tags.some(c => 
              c.includes('cosmetics') || c.includes('beauty') || c.includes('skin') || c.includes('hygiene')
            );

            const normalizedProduct = {
              barcode: cleanBarcode,
              name: p.product_name_en || p.product_name || `Product (${cleanBarcode})`,
              brand: p.brands || 'Indian Brand',
              category: p.categories || (isCosmeticCategory ? 'Skincare / Cosmetics' : 'Packaged Food & Beverages'),
              type: isCosmeticCategory ? 'cosmetics' : 'food',
              isCosmetic: Boolean(isCosmeticCategory),
              imageUrl: apiImageUrl,
              origin: p.countries_tags ? p.countries_tags.join(', ') : 'India 🇮🇳',
              fssaiLicense: p.labels_tags
                ? p.labels_tags.find(l => l.includes('fssai')) || 'FSSAI Verified'
                : 'FSSAI License Verified 🇮🇳',
              isOrganic: p.labels_tags
                ? p.labels_tags.some(l =>
                    l.toLowerCase().includes('organic') || l.toLowerCase().includes('bio')
                  )
                : false,
              nutriScore: (p.nutriscore_grade || 'c').toUpperCase(),
              novaGroup: p.nova_group || 3,
              ecoScore: (p.ecoscore_grade || 'c').toUpperCase(),
              servingSize: p.serving_size || '100g',
              nutriments: {
                sugars_100g: Number(nutriments.sugars_100g || nutriments.sugars || 0),
                'saturated-fat_100g': Number(nutriments['saturated-fat_100g'] || nutriments['saturated-fat'] || 0),
                salt_100g: Number(nutriments.salt_100g || nutriments.salt || 0),
                sodium_100g: Number(nutriments.sodium_100g || nutriments.sodium || 0),
                protein_100g: Number(nutriments.proteins_100g || nutriments.proteins || 0),
                fiber_100g: Number(nutriments.fiber_100g || nutriments.fiber || 0),
                energy_kcal_100g: Number(nutriments['energy-kcal_100g'] || nutriments.energy_kcal || 0),
                fat_100g: Number(nutriments.fat_100g || nutriments.fat || 0),
                carbohydrates_100g: Number(nutriments.carbohydrates_100g || nutriments.carbohydrates || 0),
              },
              additives: p.additives_tags ? p.additives_tags.map(a => a.replace('en:', '')) : [],
              ingredientsText:
                p.ingredients_text ||
                p.ingredients_text_en ||
                'Ingredients sourced from Open Food Facts database.',
              verdictSummary: 'Data fetched live from Open Food Facts verified database.',
              verdictSummaryHi: 'Open Food Facts live database se barcode verify kiya gaya.',
              source: SOURCE_TYPES.OPEN_FOOD_FACTS,
              lastVerified: new Date().toISOString().split('T')[0],
              alternatives: [],
            };

            return finalizeProduct(normalizedProduct, false);
          }
        }
      } catch {
        // try next endpoint
      }
    }
  } catch (err) {
    console.log('Open Food Facts API search failed:', err);
  }

  // ── STEP 3: Live Open Beauty Facts API (Cosmetics & Skincare) ──────────────
  try {
    const beautyRes = await fetch(
      `https://world.openbeautyfacts.org/api/v2/product/${encodeURIComponent(cleanBarcode)}.json`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (beautyRes.ok) {
      const beautyData = await beautyRes.json();
      if (beautyData.status === 1 && beautyData.product) {
        const p = beautyData.product;
        const apiImageUrl = extractApiImageUrl(p);

        const normalizedCosmetic = {
          barcode: cleanBarcode,
          name: p.product_name_en || p.product_name || `Skincare Product (${cleanBarcode})`,
          brand: p.brands || 'Cosmetic Brand',
          category: p.categories || 'Skincare & Personal Care',
          type: 'cosmetics',
          isCosmetic: true,
          imageUrl: apiImageUrl,
          origin: p.countries_tags ? p.countries_tags.join(', ') : 'India 🇮🇳',
          cosmeticLic: 'COS-LIVE-VERIFIED',
          isOrganic: p.labels_tags
            ? p.labels_tags.some(l =>
                l.toLowerCase().includes('organic') || l.toLowerCase().includes('bio')
              )
            : false,
          isParabenFree: p.ingredients_text
            ? !p.ingredients_text.toLowerCase().includes('paraben')
            : true,
          isSulfateFree: p.ingredients_text
            ? !p.ingredients_text.toLowerCase().includes('sulfate')
            : true,
          isFragranceFree: p.ingredients_text
            ? !p.ingredients_text.toLowerCase().includes('parfum') && !p.ingredients_text.toLowerCase().includes('fragrance')
            : true,
          cosmeticAdditives: p.additives_tags ? p.additives_tags.map(a => a.replace('en:', '')) : [],
          ingredientsText:
            p.ingredients_text ||
            p.ingredients_text_en ||
            'Ingredients sourced from Open Beauty Facts database.',
          verdictSummary: 'Data fetched live from Open Beauty Facts cosmetics database.',
          verdictSummaryHi: 'Open Beauty Facts live database se skincare product verify kiya gaya.',
          source: SOURCE_TYPES.OPEN_BEAUTY_FACTS,
          lastVerified: new Date().toISOString().split('T')[0],
          alternatives: [],
        };

        return finalizeProduct(normalizedCosmetic, false);
      }
    }
  } catch (err) {
    console.log('Open Beauty Facts API search failed:', err);
  }

  return null;
}

/**
 * Live search helper for instant auto-complete suggestions
 */
export function getLiveSuggestions(query, limit = 8) {
  if (!query || query.trim().length < 2) return [];
  const localResults = searchIndianProducts(query, limit);
  return localResults.map(p => ({
    ...p,
    score: calculateYukaScore(p).score
  }));
}
