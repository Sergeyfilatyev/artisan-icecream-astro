-- Create tables if not exist (matches drizzle schema)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_ru TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ru TEXT NOT NULL,
  description_en TEXT NOT NULL,
  price INTEGER NOT NULL,
  category TEXT NOT NULL DEFAULT 'gelato',
  image_url TEXT NOT NULL,
  badge_ru TEXT,
  badge_en TEXT,
  ingredients_ru TEXT,
  ingredients_en TEXT,
  in_stock INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  delivery_address TEXT NOT NULL,
  delivery_notes TEXT,
  items_json TEXT NOT NULL,
  total_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_ru TEXT NOT NULL,
  author_en TEXT NOT NULL,
  role_ru TEXT NOT NULL,
  role_en TEXT NOT NULL,
  text_ru TEXT NOT NULL,
  text_en TEXT NOT NULL,
  flavor_ru TEXT NOT NULL,
  flavor_en TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '👩‍💼',
  rating INTEGER NOT NULL DEFAULT 5,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value_ru TEXT NOT NULL,
  value_en TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Seed Admin User (username: admin, password: admin123 -> sha256 hash)
INSERT OR IGNORE INTO admins (id, username, password_hash, created_at)
VALUES (1, 'admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', datetime('now'));

-- Seed All Site Settings
INSERT OR REPLACE INTO site_settings (key, value_ru, value_en, updated_at) VALUES
('announcement', '🍦 Бесплатная доставка термобоксов при заказе от 2000 ₽', '🍦 Free chilled thermo-box delivery on orders over 2000 ₽', datetime('now')),
('brand_name', 'GELATO ARTISANO', 'GELATO ARTISANO', datetime('now')),
('brand_sub', 'Firenze • 1984', 'Firenze • 1984', datetime('now')),
('hero_badge', '100% Натуральное ремесленное джелато', '100% Handcrafted Natural Gelato', datetime('now')),
('hero_title_prefix', 'Искусство подлинного', 'The Art of Authentic', datetime('now')),
('hero_title_highlight', 'итальянского джелато', 'Italian Gelato', datetime('now')),
('hero_subtitle', 'Готовим каждый день малыми партиями из отборных фермерских сливок, сицилийских фисташек и спелых тропических фруктов без искусственных добавок.', 'Freshly churned in micro-batches using pasture-raised dairy cream, certified Bronte pistachios, and sun-drenched exotic fruits with zero artificial additives.', datetime('now')),
('hero_btn_primary', 'Выбрать вкусы', 'Explore Flavors', datetime('now')),
('hero_btn_secondary', 'Наша философия', 'Our Craft', datetime('now')),
('hero_stat1_value', '24+', '24+', datetime('now')),
('hero_stat1_label', 'Авторских вкусов', 'Signature Flavors', datetime('now')),
('hero_stat2_value', '100%', '100%', datetime('now')),
('hero_stat2_label', 'Натуральные ингредиенты', 'Natural Ingredients', datetime('now')),
('hero_stat3_value', '45 мин', '45 min', datetime('now')),
('hero_stat3_label', 'Доставка с сухим льдом', 'Chilled Dry-Ice Delivery', datetime('now')),
('hero_image', '/assets/hero.jpg', '/assets/hero.jpg', datetime('now')),

('catalog_title', 'Коллекция вкусов', 'Flavor Collection', datetime('now')),
('catalog_subtitle', 'Каждый вкус — это отдельная гастрономическая история', 'Every scoop is an exquisite culinary journey', datetime('now')),
('catalog_price_label', 'за баночку 350мл (250г)', 'per 350ml jar (250g)', datetime('now')),

('story_badge', 'Наши стандарты', 'Our Standards', datetime('now')),
('story_title', 'Почему наше джелато особенное?', 'Why Our Gelato Tastes Extraordinary', datetime('now')),
('story_subtitle', 'Мы переосмыслили классические традиции Болоньи и создали продукт без компромиссов в качестве.', 'We honor ancient Bologna gelato-making traditions with uncompromising modern ingredient sourcing.', datetime('now')),
('story_feat1_icon', '🍨', '🍨', datetime('now')),
('story_feat1_title', 'Меньше воздуха, больше вкуса', 'Dense & Creamy (Less Air)', datetime('now')),
('story_feat1_desc', 'Классическое джелато содержит всего 25% воздуха (в отличие от 60% в обычном мороженом), благодаря чему текстура невероятно плотная и кремовая.', 'Authentic gelato contains only ~25% overrun (air), compared to 60%+ in industrial ice cream, yielding an intensely rich, velvety texture.', datetime('now')),

('story_feat2_icon', '🥛', '🥛', datetime('now')),
('story_feat2_title', 'Фермерские сливки 33%', '33% Fresh Farm Cream', datetime('now')),
('story_feat2_desc', 'Только отборное парное молоко и сливки высшего сорта от проверенных локальных фермеров.', 'Pure morning milk and heavy cream sourced directly from select local organic dairy farms.', datetime('now')),

('story_feat3_icon', '🌱', '🌱', datetime('now')),
('story_feat3_title', 'Сертифицированные ингредиенты', 'Certified Origins', datetime('now')),
('story_feat3_desc', 'Фисташки Bronte D.O.P. с Сицилии, ваниль из Мадагаскара, какао Criollo и свежие ягоды.', 'Sicilian Bronte D.O.P. pistachios, Madagascar Bourbon vanilla, premium single-origin Criollo chocolate.', datetime('now')),

('story_feat4_icon', '📦', '📦', datetime('now')),
('story_feat4_title', 'Термобоксы с сухим льдом', 'Dry-Ice Thermo Boxes', datetime('now')),
('story_feat4_desc', 'Доставляем в специальных изолированных боксах при температуре -18°C. Идеальная консистенция гарантирована.', 'Delivered in sealed insulated thermal boxes at -18°C. Perfect melt-in-your-mouth texture guaranteed at your doorstep.', datetime('now')),

('reviews_badge', 'Отзывы ценителей', 'Customer Stories', datetime('now')),
('reviews_title', 'Что говорят наши гости', 'Loved by Gourmet Enthusiasts', datetime('now')),
('reviews_subtitle', 'Честные впечатления о вкусе, качестве и скорости нашей доставки', 'Real impressions from gelato lovers and food critics', datetime('now')),

('phone', '+7 (999) 876-54-32', '+7 (999) 876-54-32', datetime('now')),
('email', 'bonjour@gelato-artisano.ru', 'bonjour@gelato-artisano.ru', datetime('now')),
('address', 'ул. Большая Никитская, 24, Москва', '24 Bolshaya Nikitskaya St, Moscow', datetime('now')),
('working_hours', 'Ежедневно с 10:00 до 23:00', 'Daily 10:00 AM – 11:00 PM', datetime('now')),
('delivery_info', 'Доставка за 45 минут в термобоксах с сухим льдом', 'Express 45-min delivery in insulated dry-ice boxes', datetime('now')),
('telegram_url', 'https://t.me/gelato_artisano', 'https://t.me/gelato_artisano', datetime('now')),
('instagram_url', 'https://instagram.com/gelato_artisano', 'https://instagram.com/gelato_artisano', datetime('now')),
('whatsapp_url', 'https://wa.me/79998765432', 'https://wa.me/79998765432', datetime('now')),
('footer_tagline', 'Натуральное ремесленное джелато с любовью к деталям.', 'Pure artisan Italian gelato crafted with passion and precision.', datetime('now'));

-- Seed Reviews
INSERT OR REPLACE INTO reviews (id, author_ru, author_en, role_ru, role_en, text_ru, text_en, flavor_ru, flavor_en, avatar, rating, sort_order, created_at) VALUES
(1, 'Екатерина Васильева', 'Catherine Vassilyeva', 'Гастрономический критик', 'Gastronomy Critic',
 'Сицилийская фисташка — это абсолютный шедевр. Текстура невероятно плотная, настоящий вкус Бронте без приторности. Доставили в термобоксе идеально замороженным!',
 'The Sicilian Pistachio is an absolute triumph. Unbelievably dense, authentic Bronte nutty notes without excess sweetness. Arrived ice-cold in dry ice!',
 'Сицилийская Фисташка Bronte', 'Sicilian Bronte Pistachio', '👩‍💼', 5, 1, datetime('now')),

(2, 'Михаил Орлов', 'Michael Orlov', 'Постоянный гость', 'Loyal Connoisseur',
 'Заказываем на семейные праздники уже в третий раз. Темный бельгийский трюфель и малина покорили всех гостей. Лучшее ремесленное джелато в городе!',
 'Ordered for our family anniversary for the third time. The Dark Belgian Truffle and Wild Raspberry stole the show. Hands down the finest artisanal gelato.',
 'Темный Бельгийский Трюфель', '72% Dark Belgian Truffle', '👨‍🍳', 5, 2, datetime('now')),

(3, 'София Лебедева', 'Sophia Lebedeva', 'Фуд-блогер', 'Food & Lifestyle Creator',
 'Манго с маракуйей освежает моментально! Огромный плюс, что есть честный сорбет без сахара на натуральном соке. Рекомендую однозначно.',
 'The Mango & Passionfruit sorbet is pure summer euphoria! Love their dedication to 100% natural, clean-label ingredients. A must-try.',
 'Манго Альфонсо & Маракуйя', 'Alphonso Mango & Passionfruit', '🎨', 5, 3, datetime('now'));

-- Seed Products
INSERT OR REPLACE INTO products (id, slug, name_ru, name_en, description_ru, description_en, price, category, image_url, badge_ru, badge_en, ingredients_ru, ingredients_en, in_stock, sort_order, created_at) VALUES
(1, 'sicilian-pistachio', 'Сицилийская Фисташка Bronte D.O.P.', 'Sicilian Bronte D.O.P. Pistachio', 
 'Легендарное кремовое джелато из отборных сицилийских фисташек высшей категории с деликатной морской солью.', 
 'Legendary velvety gelato crafted with authentic Bronte pistachios and a hint of Mediterranean sea salt.', 
 420, 'gelato', '/assets/pistachio.jpg', 'Хит продаж', 'Bestseller', 'Фермерские сливки, фисташковая паста Bronte D.O.P., тростниковый сахар, морская соль', 'Farm cream, Bronte D.O.P. pistachio paste, cane sugar, sea salt', 1, 1, datetime('now')),

(2, 'madagascar-bourbon-vanilla', 'Мадагаскарская Бурбон Ваниль', 'Madagascar Bourbon Vanilla', 
 'Нежнейший сливочный пломбир с натуральной икрой стручков бурбонской ванили прямо с Мадагаскара.', 
 'Ultra-smooth cream infused with fragrant natural caviar from sun-cured Madagascar Bourbon vanilla pods.', 
 360, 'gelato', '/assets/vanilla.jpg', 'Классика', 'Classic', 'Свежее цельное молоко, сливки 33%, стручковая ваниль, яичные желтки', 'Whole fresh milk, 33% dairy cream, vanilla caviar, egg yolks', 1, 2, datetime('now')),

(3, 'dark-belgian-truffle', 'Темный Бельгийский Трюфель 72%', '72% Dark Belgian Chocolate Truffle', 
 'Глубокий бархатный вкус темного шоколада с кусочками домашнего шоколадного трюфеля и какао-крупкой.', 
 'Intense single-origin dark chocolate gelato with decadent house-made truffle fudge chunks.', 
 390, 'signature', '/assets/chocolate.jpg', 'Шеф-выбор', 'Chef Special', 'Какао тертое 72%, сливки, какао-крупка, натуральный ванильный экстракт', '72% cocoa mass, fresh cream, cocoa nibs, pure vanilla', 1, 3, datetime('now')),

(4, 'wild-raspberry-sorbet', 'Сорбет Дикая Лесная Малина', 'Wild Forest Raspberry Sorbet', 
 'Освежающий яркий сорбет из спелой лесной малины с капелькой свежевыжатого сока лайма. 100% Vegan.', 
 'Crisp, refreshing sorbet bursting with ripe forest raspberries and a bright splash of fresh lime.', 
 340, 'sorbet', '/assets/raspberry.jpg', 'Vegan', 'Vegan', 'Лесная малина (85%), сок лайма, родниковая вода, органический сироп агавы', 'Forest raspberries (85%), lime juice, spring water, organic agave', 1, 4, datetime('now')),

(5, 'salted-caramel-pecan', 'Соленая Карамель с Орехом Пекан', 'Salted Caramel & Roasted Pecan', 
 'Тягучая сливочная карамель с французской солью Fleur de Sel и хрустящим карамелизированным пеканом.', 
 'Rich golden butterscotch gelato swirled with French Fleur de Sel and roasted crunchy pecans.', 
 410, 'signature', '/assets/caramel.jpg', 'Популярное', 'Popular', 'Сливки, сливочное масло, морская соль Fleur de Sel, жареный пекан', 'Dairy cream, artisan butter, Fleur de Sel, roasted pecans', 1, 5, datetime('now')),

(6, 'alphonso-mango-passionfruit', 'Манго Альфонсо & Маракуйя', 'Alphonso Mango & Passionfruit', 
 'Тропический взрыв из сочного индийского манго сорта Альфонсо и терпкой ароматной маракуйи.', 
 'Vibrant exotic sorbet fusing succulent Indian Alphonso mangoes and zesty passionfruit pulp.', 
 370, 'sorbet', '/assets/mango.jpg', 'Без сахара', 'No Added Sugar', 'Пюре манго Альфонсо, мякоть маракуйи, сироп топинамбура', 'Alphonso mango puree, passionfruit pulp, Jerusalem artichoke syrup', 1, 6, datetime('now')),

(7, 'matcha-ceremonial-white-choco', 'Церемониальная Матча & Белый Шоколад', 'Ceremonial Uji Matcha & White Choc', 
 'Японский чай матча высшего сорта из региона Удзи в балансе с каплями нежного бельгийского белого шоколада.', 
 'First-harvest Kyoto Uji matcha green tea paired with delicate melt-in-mouth Belgian white chocolate drops.', 
 430, 'signature', '/assets/matcha.jpg', 'Новинка', 'New Flavor', 'Матча Удзи (Киото), сливки, какао-масло, тростниковый сахар', 'Kyoto Uji Matcha, fresh cream, cocoa butter, cane sugar', 1, 7, datetime('now')),

(8, 'wild-lavender-blueberry', 'Горная Лаванда & Черника', 'Alpine Lavender & Wild Blueberry', 
 'Утонченный цветочный аромат крымской лаванды в дуэте со сладкой таежной черникой.', 
 'Sophisticated floral undertones of organic mountain lavender swirled with sweet wild blueberries.', 
 390, 'gelato', '/assets/lavender.jpg', 'Особый вкус', 'Exclusive', 'Цельное молоко, пюре черники, настой цветков лаванды, сливки', 'Whole milk, wild blueberry coulis, mountain lavender infusion, cream', 1, 8, datetime('now'));

-- Seed demo orders
INSERT OR REPLACE INTO orders (id, order_number, customer_name, customer_phone, customer_email, delivery_address, delivery_notes, items_json, total_amount, status, created_at) VALUES
(1, 'ICE-4821', 'Анна Смирнова', '+7 (916) 123-45-67', 'anna@example.com', 'ул. Тверская 12, кв. 45', 'Домофон 45К, позвонить за 10 минут', 
 '[{"id":1,"nameRu":"Сицилийская Фисташка Bronte D.O.P.","nameEn":"Sicilian Bronte D.O.P. Pistachio","price":420,"quantity":2,"total":840},{"id":4,"nameRu":"Сорбет Дикая Лесная Малина","nameEn":"Wild Forest Raspberry Sorbet","price":340,"quantity":1,"total":340}]', 
 1180, 'confirmed', datetime('now', '-2 hours'));
