import re

with open('src/data/indianProducts.js', 'r', encoding='utf-8') as f:
    content = f.read()

# OFacts CDN images for key Indian products
ofd_images = {
    '8904417300055': 'https://images.openfoodfacts.org/images/products/890/441/730/0055/front_en.3.400.jpg',
    '8906087770023': 'https://images.openfoodfacts.org/images/products/890/608/777/0023/front_en.3.400.jpg',
    '8906087770146': 'https://images.openfoodfacts.org/images/products/890/608/777/0146/front_en.3.400.jpg',
    '8901058000108': 'https://images.openfoodfacts.org/images/products/890/105/800/0108/front_en.10.400.jpg',
    '8906082440156': 'https://images.openfoodfacts.org/images/products/890/608/244/0156/front_en.3.400.jpg',
    '8901719134845': 'https://images.openfoodfacts.org/images/products/890/171/913/4845/front_en.8.400.jpg',
    '8901262010012': 'https://images.openfoodfacts.org/images/products/890/126/201/0012/front_en.3.400.jpg',
    '8902080000227': 'https://images.openfoodfacts.org/images/products/890/208/000/0227/front_en.4.400.jpg',
    '8901207002010': 'https://images.openfoodfacts.org/images/products/890/120/700/2010/front_en.3.400.jpg',
    '8906007280056': 'https://images.openfoodfacts.org/images/products/890/600/728/0056/front_en.3.400.jpg',
    '8901233020010': 'https://images.openfoodfacts.org/images/products/890/123/302/0010/front_en.3.400.jpg',
    '8901030001009': 'https://images.openfoodfacts.org/images/products/890/103/000/1009/front_en.3.400.jpg',
    '8901261108056': 'https://images.openfoodfacts.org/images/products/890/126/110/8056/front_en.3.400.jpg',
}

# Step 1: Replace all generic Unsplash image: '...' fields with imageUrl: null
content = re.sub(r"image: 'https://images\.unsplash\.com[^']*',", 'imageUrl: null,', content)
print('Step 1: Replaced all Unsplash image fields -> imageUrl: null')

# Step 2: For products with known OFacts CDN images, set their real URL
for barcode, img_url in ofd_images.items():
    pattern = rf"(barcode: '{re.escape(barcode)}'[^}}]{{1,600}})imageUrl: null,"
    replacement = rf"\1imageUrl: '{img_url}',"
    new_content = re.sub(pattern, replacement, content, count=1, flags=re.DOTALL)
    if new_content != content:
        print(f'Step 2: Updated image for {barcode}')
    content = new_content

with open('src/data/indianProducts.js', 'w', encoding='utf-8') as f:
    f.write(content)

print('Done! Indian products imageUrl fields updated.')
