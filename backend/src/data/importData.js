import fs from 'fs';

const OUTPUT_FILE = './src/data/generatedProducts.js';
const PAGES = 100;
const SIZE = 100;

function mapItem(p, isCosmetic) {
    if (!p.code || !p.product_name) return null;
    return {
        barcode: p.code,
        name: p.product_name,
        brand: p.brands || 'Unknown',
        category: p.categories || (isCosmetic ? 'Skincare' : 'Food / General'),
        type: isCosmetic ? 'cosmetics' : 'food',
        isCosmetic: isCosmetic,
        imageUrl: p.image_front_url || p.image_url || null,
        origin: 'India IN',
        isOrganic: (p.labels || '').toLowerCase().includes('organic'),
        nutriScore: p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : null,
        novaGroup: p.nova_group || null,
        ecoScore: p.ecoscore_grade ? p.ecoscore_grade.toUpperCase() : null,
        nutriments: {
            sugars_100g: (p.nutriments && p.nutriments.sugars_100g) || 0,
            saturatedFat100g: (p.nutriments && p.nutriments['saturated-fat_100g']) || 0,
            salt_100g: (p.nutriments && p.nutriments.salt_100g) || 0,
            sodium_100g: (p.nutriments && p.nutriments.sodium_100g) || 0,
            protein_100g: (p.nutriments && p.nutriments.proteins_100g) || 0,
            fiber_100g: (p.nutriments && p.nutriments.fiber_100g) || 0,
            energyKcal100g: (p.nutriments && p.nutriments['energy-kcal_100g']) || 0
        },
        additives: p.additives_tags || [],
        ingredientsText: p.ingredients_text || 'Not available',
        verdictSummary: '',
        verdictSummaryHi: '',
        alternatives: []
    };
}

async function fetchFrom(apiBase, pageNum, isCosmetic) {
    const url = apiBase + '/api/v2/search?countries_tags_en=india&page=' + pageNum + '&page_size=' + SIZE;
    console.log((isCosmetic ? 'Skincare' : 'Food') + ' page ' + pageNum + '...');
    const res = await fetch(url, { headers: { 'User-Agent': 'YukaIndia/1.0' } });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || []).map(function (p) { return mapItem(p, isCosmetic); }).filter(Boolean);
}

function wait(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
}

async function main() {
    const all = [];
    const seen = new Set();

    for (let i = 1; i <= PAGES; i++) {
        const foodItems = await fetchFrom('https://world.openfoodfacts.org', i, false);
        for (const item of foodItems) {
            if (!seen.has(item.barcode)) { seen.add(item.barcode); all.push(item); }
        }
        await wait(3000);
    }

    for (let i = 1; i <= PAGES; i++) {
        const skinItems = await fetchFrom('https://world.openbeautyfacts.org', i, true);
        for (const item of skinItems) {
            if (!seen.has(item.barcode)) { seen.add(item.barcode); all.push(item); }
        }
        await wait(3000);
    }

    console.log('TOTAL: ' + all.length);
    const out = '// AUTO-GENERATED\nexport const indianProducts = ' + JSON.stringify(all, null, 2) + ';\n';
    fs.writeFileSync(OUTPUT_FILE, out, 'utf-8');
    console.log('Saved to ' + OUTPUT_FILE);
}

main().catch(function (e) { console.error(e); });