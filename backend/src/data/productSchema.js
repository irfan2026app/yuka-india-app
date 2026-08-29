// ====================================================================
// 📋 YUKA INDIA — UNIFIED PRODUCT SCHEMA & VALIDATION
// All products across local DB, API, and admin panel use this schema.
// ====================================================================

/**
 * CANONICAL PRODUCT SCHEMA
 * 
 * {
 *   id: string            — Unique ID, defaults to "barcode:<barcode>"
 *   barcode: string       — EAN-13 / EAN-8 / UPC-A
 *   name: string
 *   category: "food" | "skin"
 *   brand: string
 *   ingredients: string[] — Normalized array of ingredient names
 *   healthScore: number   — 0-100 (computed by scoreEngine)
 *   imageUrl: string|null — ONLY the product's own verified image URL.
 *                           MUST be null if image not confirmed for this barcode.
 *                           NEVER set to a generic/category photo.
 *   source: "local" | "openfoodfacts" | "openbeautyfacts" | "manual"
 *   lastVerified: string  — ISO 8601 date string
 * }
 */

export const SOURCE_TYPES = {
  LOCAL: 'local',
  OPEN_FOOD_FACTS: 'openfoodfacts',
  OPEN_BEAUTY_FACTS: 'openbeautyfacts',
  MANUAL: 'manual',
};

export const CATEGORY_TYPES = {
  FOOD: 'food',
  SKIN: 'skin',
};

/**
 * Creates a valid product ID from barcode.
 */
export function makeProductId(barcode) {
  return `barcode:${String(barcode).trim()}`;
}

/**
 * Validates a product object against the unified schema.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateProduct(product) {
  const errors = [];

  if (!product) {
    return { valid: false, errors: ['Product is null or undefined.'] };
  }

  if (!product.barcode || typeof product.barcode !== 'string' || product.barcode.trim() === '') {
    errors.push('barcode is required and must be a non-empty string.');
  }
  if (!product.name || typeof product.name !== 'string' || product.name.trim() === '') {
    errors.push('name is required and must be a non-empty string.');
  }
  if (!['food', 'skin'].includes(product.category)) {
    errors.push('category must be "food" or "skin".');
  }
  if (!product.brand || typeof product.brand !== 'string') {
    errors.push('brand is required.');
  }
  if (!Array.isArray(product.ingredients)) {
    errors.push('ingredients must be an array of strings.');
  }
  if (product.imageUrl !== null && product.imageUrl !== undefined) {
    if (typeof product.imageUrl !== 'string' || product.imageUrl.trim() === '') {
      errors.push('imageUrl must be a non-empty string or null.');
    }
  }
  if (!Object.values(SOURCE_TYPES).includes(product.source)) {
    errors.push(`source must be one of: ${Object.values(SOURCE_TYPES).join(', ')}.`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Parses an ingredients text string into a clean array.
 * Splits on common delimiters (comma, semicolon, bullet).
 */
export function parseIngredients(ingredientsText) {
  if (!ingredientsText || typeof ingredientsText !== 'string') return [];
  return ingredientsText
    .split(/[,;•·\n]+/)
    .map(s => s.trim())
    .filter(s => s.length > 1);
}

/**
 * Normalizes any product object (from local DB, API, or form) into canonical schema shape.
 * 
 * IMPORTANT: imageUrl is set to null unless explicitly provided AND non-empty.
 * Never auto-assign a category image here.
 */
export function normalizeProduct(raw, sourceOverride) {
  const barcode = String(raw.barcode || raw.id || '').trim();

  // Determine category
  let category = CATEGORY_TYPES.FOOD;
  if (
    raw.category === 'skin' ||
    raw.isCosmetic === true ||
    raw.type === 'cosmetics' ||
    (typeof raw.category === 'string' &&
      (raw.category.toLowerCase().includes('skin') ||
        raw.category.toLowerCase().includes('cosmetic') ||
        raw.category.toLowerCase().includes('face') ||
        raw.category.toLowerCase().includes('hair') ||
        raw.category.toLowerCase().includes('beauty') ||
        raw.category.toLowerCase().includes('personal care')))
  ) {
    category = CATEGORY_TYPES.SKIN;
  }

  // Parse ingredients
  let ingredients = [];
  if (Array.isArray(raw.ingredients)) {
    ingredients = raw.ingredients.map(i => String(i).trim()).filter(Boolean);
  } else if (raw.ingredientsText) {
    ingredients = parseIngredients(raw.ingredientsText);
  }

  // Strict imageUrl: ONLY use if it's a non-empty string — no fallback assigned here
  let imageUrl = null;
  const rawImage = raw.imageUrl ?? raw.image ?? null;
  if (rawImage && typeof rawImage === 'string' && rawImage.trim() !== '') {
    // Accept only http/https URLs or data URIs that are product-specific
    // Reject generic placeholder data URIs (getSvgPlaceholder output)
    if (rawImage.startsWith('http') || rawImage.startsWith('https')) {
      imageUrl = rawImage.trim();
    }
    // data: URIs from getSvgPlaceholder are rejected (they're generic, not product-linked)
  }

  const source = sourceOverride || raw.source || SOURCE_TYPES.LOCAL;

  return {
    id: raw.id || makeProductId(barcode),
    barcode,
    name: String(raw.name || '').trim(),
    category,
    brand: String(raw.brand || 'Unknown Brand').trim(),
    ingredients,
    healthScore: typeof raw.healthScore === 'number' ? raw.healthScore : null,
    imageUrl,
    source,
    lastVerified: raw.lastVerified || new Date().toISOString().split('T')[0],
    // Preserve all other fields for backward compatibility with existing components
    _raw: raw,
  };
}

/**
 * Checks if two products are duplicates.
 * Returns: { isDuplicate: boolean, reason: string }
 */
export function checkDuplicate(newProduct, existingProducts = []) {
  if (!Array.isArray(existingProducts)) return { isDuplicate: false, reason: '' };

  const newBarcode = String(newProduct.barcode || '').trim();
  const newName = String(newProduct.name || '').toLowerCase().trim();
  const newBrand = String(newProduct.brand || '').toLowerCase().trim();

  // Exact barcode match
  const barcodeMatch = existingProducts.find(
    p => String(p.barcode || '').trim() === newBarcode
  );
  if (barcodeMatch) {
    return {
      isDuplicate: true,
      reason: `Barcode "${newBarcode}" already exists as "${barcodeMatch.name}" by ${barcodeMatch.brand}.`,
    };
  }

  // Fuzzy name+brand match (very similar product)
  if (newName.length > 5) {
    const nameMatch = existingProducts.find(p => {
      const pName = String(p.name || '').toLowerCase().trim();
      const pBrand = String(p.brand || '').toLowerCase().trim();
      return pBrand === newBrand && pName === newName;
    });
    if (nameMatch) {
      return {
        isDuplicate: true,
        reason: `Product "${newProduct.name}" by ${newProduct.brand} already exists with barcode "${nameMatch.barcode}".`,
      };
    }
  }

  return { isDuplicate: false, reason: '' };
}
