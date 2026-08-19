import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  nameRu: text('name_ru').notNull(),
  nameEn: text('name_en').notNull(),
  descriptionRu: text('description_ru').notNull(),
  descriptionEn: text('description_en').notNull(),
  price: integer('price').notNull(),
  category: text('category').notNull().default('gelato'), // gelato, sorbet, signature, vegan
  imageUrl: text('image_url').notNull(),
  badgeRu: text('badge_ru'),
  badgeEn: text('badge_en'),
  ingredientsRu: text('ingredients_ru'),
  ingredientsEn: text('ingredients_en'),
  inStock: integer('in_stock').notNull().default(1), // 1 = true, 0 = false
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull()
});

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderNumber: text('order_number').notNull().unique(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email'),
  deliveryAddress: text('delivery_address').notNull(),
  deliveryNotes: text('delivery_notes'),
  itemsJson: text('items_json').notNull(), // array of { id, nameRu, nameEn, price, quantity, total }
  totalAmount: integer('total_amount').notNull(),
  status: text('status').notNull().default('new'), // new, confirmed, preparing, delivering, completed, cancelled
  createdAt: text('created_at').notNull()
});

export const reviews = sqliteTable('reviews', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  authorRu: text('author_ru').notNull(),
  authorEn: text('author_en').notNull(),
  roleRu: text('role_ru').notNull(),
  roleEn: text('role_en').notNull(),
  textRu: text('text_ru').notNull(),
  textEn: text('text_en').notNull(),
  flavorRu: text('flavor_ru').notNull(),
  flavorEn: text('flavor_en').notNull(),
  avatar: text('avatar').notNull().default('👩‍💼'),
  rating: integer('rating').notNull().default(5),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull()
});

export const siteSettings = sqliteTable('site_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  valueRu: text('value_ru').notNull(),
  valueEn: text('value_en').notNull(),
  updatedAt: text('updated_at').notNull()
});

export const admins = sqliteTable('admins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull()
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;

export type SiteSetting = typeof siteSettings.$inferSelect;
export type Admin = typeof admins.$inferSelect;
