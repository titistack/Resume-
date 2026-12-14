import mysql from 'mysql2/promise';

/**
 * MySQL connection settings.
 *
 * Defaults match a local XAMPP install (MySQL/MariaDB on localhost:3306, user
 * `root`, empty password, database `aura`). Everything can be overridden with
 * environment variables, which is how the Docker/dev setup points at its own
 * database service.
 */
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'aura',
};

if (!/^[A-Za-z0-9_]+$/.test(dbConfig.database)) {
  throw new Error(`Invalid database name "${dbConfig.database}". Use letters, digits and underscores only.`);
}

let pool = null;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4_unicode_ci',
      decimalNumbers: true,
      supportBigNumbers: true,
    });
  }
  return pool;
}

/**
 * Small wrapper so route code can keep using `const { rows } = await query(...)`.
 * SELECT statements resolve to `{ rows }`; INSERT/UPDATE/DELETE also expose
 * `insertId` and `affectedRows`.
 */
export async function query(sql, params = []) {
  const [result] = await getPool().query(sql, params);
  if (Array.isArray(result)) return { rows: result };
  return { rows: [], insertId: result.insertId, affectedRows: result.affectedRows };
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Creates the `aura` database when it does not exist yet, so a fresh XAMPP
 * install can run the API without importing `database.sql` first.
 */
export async function ensureDatabase(attempts = 30) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    let connection;
    try {
      connection = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
      });
      await connection.query(
        `create database if not exists \`${dbConfig.database}\` character set utf8mb4 collate utf8mb4_unicode_ci`
      );
      return;
    } catch (error) {
      if (attempt === attempts) {
        throw new Error(
          `Could not reach MySQL at ${dbConfig.host}:${dbConfig.port} as "${dbConfig.user}". ` +
            `Make sure MySQL is running (XAMPP → Start MySQL), then check DB_HOST, DB_PORT, DB_USER and DB_PASSWORD. ` +
            `Original error: ${error.message}`
        );
      }
      await sleep(1000);
    } finally {
      if (connection) await connection.end().catch(() => {});
    }
  }
}

const TABLE = (name) => `create table if not exists \`${name}\``;
const TABLE_OPTS = 'engine=InnoDB default charset=utf8mb4 collate=utf8mb4_unicode_ci';

const SCHEMA = [
  `${TABLE('users')} (
    id int not null auto_increment,
    name varchar(120) not null,
    email varchar(191) not null,
    password_hash varchar(255) not null,
    role varchar(20) not null default 'customer',
    phone varchar(40) null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key users_email_unique (email)
  ) ${TABLE_OPTS}`,

  `${TABLE('sessions')} (
    id varchar(64) not null,
    user_id int null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    key sessions_user_idx (user_id),
    constraint sessions_user_fk foreign key (user_id) references users (id) on delete cascade
  ) ${TABLE_OPTS}`,

  `${TABLE('categories')} (
    id int not null auto_increment,
    slug varchar(191) not null,
    name varchar(120) not null,
    subtitle varchar(255) null,
    image varchar(255) null,
    accent varchar(40) default 'lavender',
    sort int default 0,
    primary key (id),
    unique key categories_slug_unique (slug)
  ) ${TABLE_OPTS}`,

  `${TABLE('products')} (
    id int not null auto_increment,
    slug varchar(191) not null,
    name varchar(160) not null,
    category_id int null,
    price decimal(10,2) not null default 0,
    compare_price decimal(10,2) null,
    short_description varchar(255) null,
    description text null,
    image varchar(255) null,
    images json null,
    colors json null,
    stock int not null default 0,
    badge varchar(40) null,
    is_new tinyint(1) not null default 0,
    is_bestseller tinyint(1) not null default 0,
    popularity int not null default 0,
    dimensions varchar(191) null,
    materials varchar(255) null,
    specs json null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key products_slug_unique (slug),
    key products_category_idx (category_id),
    key products_popularity_idx (popularity),
    constraint products_category_fk foreign key (category_id) references categories (id) on delete set null
  ) ${TABLE_OPTS}`,

  `${TABLE('cart_items')} (
    id int not null auto_increment,
    owner varchar(80) not null,
    product_id int not null,
    color varchar(64) not null default '',
    qty int not null default 1,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key cart_owner_product_color_unique (owner, product_id, color),
    key cart_product_idx (product_id),
    constraint cart_product_fk foreign key (product_id) references products (id) on delete cascade
  ) ${TABLE_OPTS}`,

  `${TABLE('wishlist')} (
    id int not null auto_increment,
    owner varchar(80) not null,
    product_id int not null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key wishlist_owner_product_unique (owner, product_id),
    key wishlist_product_idx (product_id),
    constraint wishlist_product_fk foreign key (product_id) references products (id) on delete cascade
  ) ${TABLE_OPTS}`,

  `${TABLE('orders')} (
    id int not null auto_increment,
    reference varchar(40) not null,
    user_id int null,
    email varchar(191) not null,
    name varchar(160) not null,
    phone varchar(40) null,
    address varchar(255) null,
    city varchar(120) null,
    postal varchar(40) null,
    delivery_method varchar(40) default 'standard',
    payment_method varchar(40) default 'invoice',
    subtotal decimal(10,2) not null default 0,
    shipping decimal(10,2) not null default 0,
    discount decimal(10,2) not null default 0,
    total decimal(10,2) not null default 0,
    discount_code varchar(40) null,
    note varchar(500) null,
    status varchar(20) not null default 'pending',
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key orders_reference_unique (reference),
    key orders_user_idx (user_id),
    key orders_created_idx (created_at),
    constraint orders_user_fk foreign key (user_id) references users (id) on delete set null
  ) ${TABLE_OPTS}`,

  `${TABLE('order_items')} (
    id int not null auto_increment,
    order_id int not null,
    product_id int null,
    name varchar(160) not null,
    image varchar(255) null,
    color varchar(64) null,
    price decimal(10,2) not null,
    qty int not null,
    primary key (id),
    key order_items_order_idx (order_id),
    key order_items_product_idx (product_id),
    constraint order_items_order_fk foreign key (order_id) references orders (id) on delete cascade,
    constraint order_items_product_fk foreign key (product_id) references products (id) on delete set null
  ) ${TABLE_OPTS}`,

  `${TABLE('discount_codes')} (
    id int not null auto_increment,
    code varchar(40) not null,
    percent int not null default 0,
    description varchar(255) null,
    active tinyint(1) not null default 1,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key discount_codes_code_unique (code)
  ) ${TABLE_OPTS}`,

  `${TABLE('posts')} (
    id int not null auto_increment,
    slug varchar(191) not null,
    title varchar(200) not null,
    category varchar(80) null,
    excerpt varchar(500) null,
    body mediumtext null,
    image varchar(255) null,
    author varchar(120) default 'AURA Studio',
    published_at datetime not null default current_timestamp,
    primary key (id),
    unique key posts_slug_unique (slug),
    key posts_published_idx (published_at)
  ) ${TABLE_OPTS}`,

  `${TABLE('reviews')} (
    id int not null auto_increment,
    product_id int not null,
    user_id int null,
    author varchar(120) not null,
    rating int not null default 5,
    body text null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    key reviews_product_idx (product_id),
    key reviews_user_idx (user_id),
    constraint reviews_product_fk foreign key (product_id) references products (id) on delete cascade,
    constraint reviews_user_fk foreign key (user_id) references users (id) on delete set null
  ) ${TABLE_OPTS}`,

  `${TABLE('addresses')} (
    id int not null auto_increment,
    user_id int not null,
    label varchar(60) null,
    name varchar(120) null,
    line1 varchar(255) null,
    city varchar(120) null,
    postal varchar(40) null,
    phone varchar(40) null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    key addresses_user_idx (user_id),
    constraint addresses_user_fk foreign key (user_id) references users (id) on delete cascade
  ) ${TABLE_OPTS}`,

  `${TABLE('contact_messages')} (
    id int not null auto_increment,
    name varchar(120) not null,
    email varchar(191) not null,
    subject varchar(200) null,
    message text null,
    created_at datetime not null default current_timestamp,
    primary key (id)
  ) ${TABLE_OPTS}`,

  `${TABLE('newsletter')} (
    id int not null auto_increment,
    email varchar(191) not null,
    created_at datetime not null default current_timestamp,
    primary key (id),
    unique key newsletter_email_unique (email)
  ) ${TABLE_OPTS}`,

  `${TABLE('password_resets')} (
    token varchar(80) not null,
    user_id int not null,
    expires_at datetime not null,
    primary key (token),
    key password_resets_user_idx (user_id),
    constraint password_resets_user_fk foreign key (user_id) references users (id) on delete cascade
  ) ${TABLE_OPTS}`,
];

export async function initDb() {
  for (const statement of SCHEMA) {
    await query(statement);
  }
}

const asArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const toProduct = (row) => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  category: row.category_slug || null,
  categoryName: row.category_name || null,
  price: Number(row.price),
  comparePrice: row.compare_price === null || row.compare_price === undefined ? null : Number(row.compare_price),
  shortDescription: row.short_description,
  description: row.description,
  image: row.image,
  images: asArray(row.images),
  colors: asArray(row.colors),
  stock: row.stock,
  badge: row.badge,
  isNew: Boolean(row.is_new),
  isBestseller: Boolean(row.is_bestseller),
  popularity: row.popularity,
  dimensions: row.dimensions,
  materials: row.materials,
  specs: asArray(row.specs),
  createdAt: row.created_at,
  rating: row.rating === undefined || row.rating === null ? null : Number(row.rating),
  reviewCount: row.review_count === undefined ? undefined : Number(row.review_count),
});

export const PRODUCT_SELECT = `
  select p.*, c.slug as category_slug, c.name as category_name,
    (select round(avg(r.rating), 1) from reviews r where r.product_id = p.id) as rating,
    (select count(*) from reviews r where r.product_id = p.id) as review_count
  from products p left join categories c on c.id = p.category_id
`;
