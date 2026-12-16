-- Idempotent catalog seed for Orago Grocery Store
-- Project ref: cwvhecyfpztscthjvhva

-- 1. Categories (6 categories)
insert into public.categories (name, slug, icon_url, color, published_at)
values
  (
    'Fresh Fruits',
    'fresh-fruits',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/fresh-fruits.svg',
    '#FEE2E2',
    now()
  ),
  (
    'Organic Vegetables',
    'organic-vegetables',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/organic-vegetables.svg',
    '#DCFCE7',
    now()
  ),
  (
    'Dairy & Eggs',
    'dairy-eggs',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/dairy-eggs.svg',
    '#DBEAFE',
    now()
  ),
  (
    'Fresh Bakery',
    'fresh-bakery',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/fresh-bakery.svg',
    '#FEF3C7',
    now()
  ),
  (
    'Pantry Staples',
    'pantry-staples',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/pantry-staples.svg',
    '#F3E8FF',
    now()
  ),
  (
    'Beverages',
    'beverages',
    'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/categories/beverages.svg',
    '#FFEDD5',
    now()
  )
on conflict (slug) do update
set
  name = excluded.name,
  icon_url = excluded.icon_url,
  color = excluded.color,
  published_at = excluded.published_at;

-- 2. Sliders (3 home banners)
insert into public.sliders (campaign_name, image_url, type, description, url, published_at)
select
  v.campaign_name,
  v.image_url,
  v.type,
  v.description,
  v.url,
  now()
from (
  values
    (
      'Fresh & Healthy Organic Food',
      'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/sliders/banner.webp',
      'home',
      'Sale up to 30% OFF on farm-fresh seasonal produce',
      '/products'
    ),
    (
      'Farm to Table Daily Harvest',
      'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/sliders/banner-2.webp',
      'home',
      'Hand-picked organic vegetables & fruits delivered fresh',
      '/products?category=organic-vegetables'
    ),
    (
      'Weekend Pantry & Dairy Specials',
      'https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/sliders/highlight-promo.webp',
      'home',
      'Save more on everyday kitchen essentials and cold-pressed juices',
      '/products?category=dairy-eggs'
    )
) as v(campaign_name, image_url, type, description, url)
where not exists (
  select 1 from public.sliders s where s.campaign_name = v.campaign_name
);

-- 3. Products (16 realistic grocery items in IDR)
insert into public.products (
  name,
  slug,
  sku,
  description,
  additional_description,
  mrp,
  selling_price,
  item_quantity_type,
  image_urls,
  total_selling,
  average_rating,
  type,
  color,
  published_at
)
values
  (
    'Fresh Organic Fuji Apples',
    'fresh-organic-fuji-apples',
    'ORG-FRT-001',
    'Crisp, naturally sweet organic Fuji apples harvested fresh and packed with fiber and antioxidants.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Grown without synthetic pesticides, our Organic Fuji Apples deliver a balanced sweet-tart crunch ideal for daily snacking, salads, or baking."}]}]'::jsonb,
    48000,
    39000,
    '1 kg',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/fresh-organic-apples.svg"]'::jsonb,
    184,
    4.85,
    'Organic',
    '#FEE2E2',
    now()
  ),
  (
    'Cavendish Bananas',
    'cavendish-bananas',
    'ORG-FRT-002',
    'Creamy, ripe Cavendish bananas rich in potassium and natural energy for smoothies and breakfast bowls.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Hand-selected at peak ripeness for consistent sweetness and texture. Great source of vitamin B6 and dietary fiber."}]}]'::jsonb,
    28000,
    22000,
    '1 kg',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/cavendish-bananas.svg"]'::jsonb,
    240,
    4.75,
    'Non-Organic',
    '#FEF9C3',
    now()
  ),
  (
    'Creamy Hass Avocados',
    'creamy-hass-avocados',
    'ORG-FRT-003',
    'Buttery Hass avocados packed with heart-healthy monounsaturated fats, perfect for toast and guacamole.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Sourced from highland orchards for rich flavor and smooth texture. Ripens evenly at room temperature."}]}]'::jsonb,
    55000,
    45000,
    '500 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/hass-avocados.svg"]'::jsonb,
    162,
    4.90,
    'Organic',
    '#ECFDF5',
    now()
  ),
  (
    'Sweet Garden Strawberries',
    'sweet-garden-strawberries',
    'ORG-FRT-004',
    'Juicy, fragrant strawberries picked at peak ripeness for desserts, yogurt parfaits, and fresh snacking.',
    '[{"type":"paragraph","children":[{"type":"text","text":"High in vitamin C and natural berry sweetness. Packed in ventilated punnets to preserve freshness during delivery."}]}]'::jsonb,
    46000,
    38000,
    '250 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/sweet-strawberries.svg"]'::jsonb,
    129,
    4.70,
    'Organic',
    '#FFF1F2',
    now()
  ),
  (
    'Organic Baby Spinach',
    'organic-baby-spinach',
    'ORG-VEG-001',
    'Tender, triple-washed organic baby spinach leaves ready for salads, green smoothies, and quick sautes.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Cultivated in nutrient-rich soil and chilled immediately after harvest to lock in iron, folate, and vibrant color."}]}]'::jsonb,
    24000,
    18500,
    '200 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/baby-spinach.svg"]'::jsonb,
    210,
    4.80,
    'Organic',
    '#F0FDF4',
    now()
  ),
  (
    'Vine-Ripened Cherry Tomatoes',
    'vine-ripened-cherry-tomatoes',
    'ORG-VEG-002',
    'Bursting with natural sweetness, these bite-sized cherry tomatoes brighten pastas, salads, and roasted trays.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Sun-ripened on the vine for concentrated flavor and high lycopene content."}]}]'::jsonb,
    26000,
    21000,
    '250 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/cherry-tomatoes.svg"]'::jsonb,
    175,
    4.65,
    'Organic',
    '#FEF2F2',
    now()
  ),
  (
    'Organic Green Broccoli',
    'organic-green-broccoli',
    'ORG-VEG-003',
    'Firm, crisp organic broccoli crowns with tightly packed florets ideal for steaming, stir-fries, and meal prep.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Harvested early morning for maximum crunch and nutritional density, rich in vitamins K and C."}]}]'::jsonb,
    32000,
    25000,
    '500 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/organic-broccoli.svg"]'::jsonb,
    148,
    4.70,
    'Organic',
    '#F0FDF4',
    now()
  ),
  (
    'Fresh Highland Carrots',
    'fresh-highland-carrots',
    'ORG-VEG-004',
    'Naturally sweet, crunchy carrots perfect for soups, roasting, juicing, and healthy lunchbox sticks.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Washed and trimmed highland carrots packed with beta-carotene for everyday family cooking."}]}]'::jsonb,
    20000,
    15500,
    '500 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/fresh-carrots.svg"]'::jsonb,
    196,
    4.60,
    'Non-Organic',
    '#FFF7ED',
    now()
  ),
  (
    'Organic Whole Milk',
    'organic-whole-milk',
    'ORG-DRY-001',
    'Pasteurized pasture-raised whole milk with rich, creamy taste and zero artificial preservatives.',
    '[{"type":"paragraph","children":[{"type":"text","text":"From grass-fed dairy cows, gently pasteurized to retain natural calcium, protein, and fresh farm flavor."}]}]'::jsonb,
    38000,
    32000,
    '1 L',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/organic-whole-milk.svg"]'::jsonb,
    265,
    4.90,
    'Organic',
    '#EFF6FF',
    now()
  ),
  (
    'Free-Range Farm Eggs',
    'free-range-farm-eggs',
    'ORG-DRY-002',
    'Omega-3 enriched free-range brown eggs with vibrant golden yolks from cage-free hens.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Cleaned and graded daily. Ideal for baking, poaching, omelets, and high-protein breakfasts."}]}]'::jsonb,
    36000,
    29500,
    '10 pcs',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/free-range-eggs.svg"]'::jsonb,
    312,
    4.95,
    'Organic',
    '#FFFBEB',
    now()
  ),
  (
    'Plain Greek Yogurt',
    'plain-greek-yogurt',
    'ORG-DRY-003',
    'Thick, strained unsweetened Greek yogurt packed with live probiotics and 10g protein per serving.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Double-strained for a velvety texture. Enjoy with honey and berries or use as a healthy cooking substitute."}]}]'::jsonb,
    49000,
    42000,
    '400 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/greek-yogurt.svg"]'::jsonb,
    134,
    4.80,
    'Non-Organic',
    '#F0F9FF',
    now()
  ),
  (
    'Artisan Sourdough Loaf',
    'artisan-sourdough-loaf',
    'ORG-BKR-001',
    'Naturally fermented 24-hour sourdough boule with a crisp caramelized crust and airy open crumb.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Baked fresh daily with unbleached flour, filtered water, and wild starter culture—no commercial yeast."}]}]'::jsonb,
    45000,
    38000,
    '500 g',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/sourdough-loaf.svg"]'::jsonb,
    158,
    4.85,
    'Non-Organic',
    '#FFFBEB',
    now()
  ),
  (
    'French Butter Croissants',
    'french-butter-croissants',
    'ORG-BKR-002',
    'Flaky, golden-layered croissants laminated with cultured butter for a rich café-style breakfast.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Warm in an oven or air fryer for 3 minutes to restore crisp pastry layers."}]}]'::jsonb,
    42000,
    34000,
    '4 pcs',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/butter-croissant.svg"]'::jsonb,
    190,
    4.75,
    'Non-Organic',
    '#FEFCE8',
    now()
  ),
  (
    'Cold-Pressed Extra Virgin Olive Oil',
    'cold-pressed-extra-virgin-olive-oil',
    'ORG-PNT-001',
    'First cold-pressed extra virgin olive oil with fruity aroma and peppery finish for dressings and finishing.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Bottled in UV-shielded glass to protect polyphenols and delicate flavor notes."}]}]'::jsonb,
    125000,
    99000,
    '500 ml',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/extra-virgin-olive-oil.svg"]'::jsonb,
    112,
    4.90,
    'Organic',
    '#F7FEE7',
    now()
  ),
  (
    'Premium Thai Jasmine Rice',
    'premium-thai-jasmine-rice',
    'ORG-PNT-002',
    'Fragrant long-grain jasmine rice that cooks up fluffy, soft, and aromatic for everyday family meals.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Carefully milled new-crop rice with natural floral aroma and clean, non-sticky texture."}]}]'::jsonb,
    85000,
    74000,
    '5 kg',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/jasmine-rice.svg"]'::jsonb,
    275,
    4.85,
    'Non-Organic',
    '#FAF5FF',
    now()
  ),
  (
    'Cold-Pressed Valencia Orange Juice',
    'cold-pressed-valencia-orange-juice',
    'ORG-BEV-001',
    '100% pure cold-pressed Valencia orange juice with no added sugar, water, or concentrates.',
    '[{"type":"paragraph","children":[{"type":"text","text":"Pressed fresh in small batches and kept chilled so every bottle retains bright citrus flavor and vitamin C."}]}]'::jsonb,
    35000,
    28000,
    '500 ml',
    '["https://cwvhecyfpztscthjvhva.supabase.co/storage/v1/object/public/catalog/products/cold-pressed-orange-juice.svg"]'::jsonb,
    205,
    4.80,
    'Organic',
    '#FFF7ED',
    now()
  )
on conflict (slug) do update
set
  name = excluded.name,
  sku = excluded.sku,
  description = excluded.description,
  additional_description = excluded.additional_description,
  mrp = excluded.mrp,
  selling_price = excluded.selling_price,
  item_quantity_type = excluded.item_quantity_type,
  image_urls = excluded.image_urls,
  total_selling = excluded.total_selling,
  average_rating = excluded.average_rating,
  type = excluded.type,
  color = excluded.color,
  published_at = excluded.published_at;

-- 4. Product <-> Category relationships
insert into public.product_categories (product_id, category_id)
select p.id, c.id
from (
  values
    ('fresh-organic-fuji-apples', 'fresh-fruits'),
    ('cavendish-bananas', 'fresh-fruits'),
    ('creamy-hass-avocados', 'fresh-fruits'),
    ('sweet-garden-strawberries', 'fresh-fruits'),
    ('organic-baby-spinach', 'organic-vegetables'),
    ('vine-ripened-cherry-tomatoes', 'organic-vegetables'),
    ('organic-green-broccoli', 'organic-vegetables'),
    ('fresh-highland-carrots', 'organic-vegetables'),
    ('organic-whole-milk', 'dairy-eggs'),
    ('free-range-farm-eggs', 'dairy-eggs'),
    ('plain-greek-yogurt', 'dairy-eggs'),
    ('artisan-sourdough-loaf', 'fresh-bakery'),
    ('french-butter-croissants', 'fresh-bakery'),
    ('cold-pressed-extra-virgin-olive-oil', 'pantry-staples'),
    ('premium-thai-jasmine-rice', 'pantry-staples'),
    ('cold-pressed-valencia-orange-juice', 'beverages')
) as rel(product_slug, category_slug)
join public.products p on p.slug = rel.product_slug
join public.categories c on c.slug = rel.category_slug
on conflict (product_id, category_id) do nothing;
