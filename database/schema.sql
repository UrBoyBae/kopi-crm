-- Kopi Nusantara CRM - skema database (SQLite, mudah dipindah ke PostgreSQL)

CREATE TABLE sales_reps (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  region        TEXT NOT NULL,
  annual_target INTEGER NOT NULL,
  color         TEXT NOT NULL
);

CREATE TABLE products (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT NOT NULL,
  category  TEXT NOT NULL,
  unit      TEXT NOT NULL DEFAULT 'kg',
  price     INTEGER NOT NULL
);

CREATE TABLE customers (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  segment    TEXT NOT NULL CHECK (segment IN ('Kafe','Hotel','Restoran','Retail','Kantor')),
  city       TEXT NOT NULL,
  contact    TEXT NOT NULL,
  email      TEXT,
  phone      TEXT,
  status     TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif','Prospek','Nonaktif')),
  created_at TEXT NOT NULL
);

CREATE TABLE deals (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT NOT NULL,
  customer_id    INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  rep_id         INTEGER NOT NULL REFERENCES sales_reps(id),
  product_id     INTEGER NOT NULL REFERENCES products(id),
  quantity       INTEGER NOT NULL DEFAULT 1,
  value          INTEGER NOT NULL,
  stage          TEXT NOT NULL CHECK (stage IN ('Prospek','Kualifikasi','Penawaran','Negosiasi','Menang','Kalah')),
  created_at     TEXT NOT NULL,
  expected_close TEXT,
  closed_at      TEXT
);

CREATE INDEX idx_deals_stage    ON deals(stage);
CREATE INDEX idx_deals_closed   ON deals(closed_at);
CREATE INDEX idx_deals_customer ON deals(customer_id);
