import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://aura:aura@db:5432/aura',
  max: 10,
});

export const query = (text, params) => pool.query(text, params);

const SCHEMA = `
create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null default 'customer',
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,
  user_id integer references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id serial primary key,
  slug text unique not null,
  name text not null,
  subtitle text,
  image text,
  accent text default 'lavender',
  sort integer default 0
);

create table if not exists products (
  id serial primary key,
  slug text unique not null,
  name text not null,
  category_id integer references categories(id) on delete set null,
  price numeric(10,2) not null default 0,
  compare_price numeric(10,2),
  short_description text,
  description text,
  image text,
  images jsonb not null default '[]',
  colors jsonb not null default '[]',
  stock integer not null default 0,
  badge text,
  is_new boolean not null default false,
  is_bestseller boolean not null default false,
  popularity integer not null default 0,
  dimensions text,
  materials text,
  specs jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists cart_items (
  id serial primary key,
  owner text not null,
  product_id integer references products(id) on delete cascade,
  color text,
  qty integer not null default 1,
  created_at timestamptz not null default now(),
  unique (owner, product_id, color)
);

create table if not exists wishlist (
  id serial primary key,
  owner text not null,
  product_id integer references products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (owner, product_id)
);

create table if not exists orders (
  id serial primary key,
  reference text unique not null,
  user_id integer references users(id) on delete set null,
  email text not null,
  name text not null,
  phone text,
  address text,
  city text,
  postal text,
  delivery_method text default 'standard',
  payment_method text default 'invoice',
  subtotal numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  discount_code text,
  note text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id serial primary key,
  order_id integer references orders(id) on delete cascade,
  product_id integer references products(id) on delete set null,
  name text not null,
  image text,
  color text,
  price numeric(10,2) not null,
  qty integer not null
);

create table if not exists discount_codes (
  id serial primary key,
  code text unique not null,
  percent integer not null default 0,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id serial primary key,
  slug text unique not null,
  title text not null,
  category text,
  excerpt text,
  body text,
  image text,
  author text default 'AURA Studio',
  published_at timestamptz not null default now()
);

create table if not exists reviews (
  id serial primary key,
  product_id integer references products(id) on delete cascade,
  user_id integer references users(id) on delete set null,
  author text not null,
  rating integer not null default 5,
  body text,
  created_at timestamptz not null default now()
);

create table if not exists addresses (
  id serial primary key,
  user_id integer references users(id) on delete cascade,
  label text,
  name text,
  line1 text,
  city text,
  postal text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists contact_messages (
  id serial primary key,
  name text not null,
  email text not null,
  subject text,
  message text,
  created_at timestamptz not null default now()
);

create table if not exists newsletter (
  id serial primary key,
  email text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists password_resets (
  token text primary key,
  user_id integer references users(id) on delete cascade,
  expires_at timestamptz not null
);
`;

export async function initDb() {
  await query(SCHEMA);
}

export const toProduct = (row) => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: row.category_slug || null,
  categoryName: row.category_name || null,
  price: Number(row.price),
  comparePrice: row.compare_price === null ? null : Number(row.compare_price),
  shortDescription: row.short_description,
  description: row.description,
  image: row.image,
  images: row.images || [],
  colors: row.colors || [],
  stock: row.stock,
  badge: row.badge,
  isNew: row.is_new,
  isBestseller: row.is_bestseller,
  popularity: row.popularity,
  dimensions: row.dimensions,
  materials: row.materials,
  specs: row.specs || [],
  createdAt: row.created_at,
  rating: row.rating === undefined || row.rating === null ? null : Number(row.rating),
  reviewCount: row.review_count === undefined ? undefined : Number(row.review_count),
});

export const PRODUCT_SELECT = `
  select p.*, c.slug as category_slug, c.name as category_name,
    (select round(avg(r.rating)::numeric, 1) from reviews r where r.product_id = p.id) as rating,
    (select count(*) from reviews r where r.product_id = p.id) as review_count
  from products p left join categories c on c.id = p.category_id
`;
