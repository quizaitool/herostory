-- HeroStory D1 Schema
-- Child photos are NEVER stored in this database.

CREATE TABLE IF NOT EXISTS orders (
  ref TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  amount INTEGER NOT NULL,
  format TEXT NOT NULL DEFAULT 'digital' CHECK (format IN ('digital', 'printed')),
  child_age INTEGER,
  child_gender TEXT CHECK (child_gender IN ('boy', 'girl', 'other') OR child_gender IS NULL),
  book_lang TEXT NOT NULL DEFAULT 'fr' CHECK (book_lang IN ('fr', 'ar', 'en')),
  theme TEXT NOT NULL DEFAULT '',
  is_custom_theme INTEGER NOT NULL DEFAULT 0,
  role TEXT NOT NULL DEFAULT '',
  value_key TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'printed', 'shipped', 'delivered', 'cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  regens_used INTEGER NOT NULL DEFAULT 0,
  image_cost_cents INTEGER NOT NULL DEFAULT 0,
  audio_cost_cents INTEGER NOT NULL DEFAULT 0,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);

-- Simple D1-backed rate limiting table (no extra KV/DO binding required).
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
