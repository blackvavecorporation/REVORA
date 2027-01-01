CREATE TABLE accounts (
 id TEXT PRIMARY KEY NOT NULL, email TEXT UNIQUE NOT NULL COLLATE NOCASE,
 name TEXT NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL,
 role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
CREATE TABLE sessions (
 digest TEXT PRIMARY KEY NOT NULL, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
) STRICT;
CREATE INDEX session_expiry ON sessions(expires);
ALTER TABLE enquiries ADD COLUMN account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL;
CREATE INDEX account_enquiries ON enquiries(account_id,created_at);
CREATE TABLE cars (
 slug TEXT PRIMARY KEY NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data)),
 published INTEGER NOT NULL DEFAULT 1 CHECK(published IN (0,1))
) STRICT;
CREATE TABLE favourites (
 account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
 slug TEXT NOT NULL REFERENCES cars(slug) ON DELETE CASCADE, PRIMARY KEY(account_id,slug)
) STRICT;
INSERT INTO cars (slug,data) VALUES ('maruti-suzuki-baleno-zeta','{"brand":"Maruti Suzuki","model":"Baleno","variant":"Zeta 1.2 Petrol","bodyType":"Hatchback","year":2021,"fuel":"Petrol","transmission":"Manual","featured":true,"images":[{"src":"/images/cars/maruti-suzuki-baleno-zeta-1.jpg","alt":"Maruti Suzuki Baleno reference image"},{"src":"/images/cars/maruti-suzuki-baleno-zeta-2.jpg","alt":"Maruti Suzuki Baleno reference image"},{"src":"/images/cars/maruti-suzuki-baleno-zeta-3.jpg","alt":"Maruti Suzuki Baleno reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('maruti-suzuki-baleno-delta','{"brand":"Maruti Suzuki","model":"Baleno","variant":"Delta 1.2 Petrol","bodyType":"Hatchback","year":2020,"fuel":"Petrol","transmission":"Manual","featured":true,"images":[{"src":"/images/cars/maruti-suzuki-baleno-zeta-1.jpg","alt":"Maruti Suzuki Baleno reference image"},{"src":"/images/cars/maruti-suzuki-baleno-zeta-2.jpg","alt":"Maruti Suzuki Baleno reference image"},{"src":"/images/cars/maruti-suzuki-baleno-zeta-3.jpg","alt":"Maruti Suzuki Baleno reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('hyundai-i20-sportz','{"brand":"Hyundai","model":"i20","variant":"Sportz 1.2 Petrol","bodyType":"Hatchback","year":2021,"fuel":"Petrol","transmission":"Manual","featured":true,"images":[{"src":"/images/cars/hyundai-i20-sportz-1.jpg","alt":"Hyundai i20 reference image"},{"src":"/images/cars/hyundai-i20-sportz-2.jpg","alt":"Hyundai i20 reference image"},{"src":"/images/cars/hyundai-i20-sportz-3.jpg","alt":"Hyundai i20 reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('hyundai-i20-magna','{"brand":"Hyundai","model":"i20","variant":"Magna 1.2 Petrol","bodyType":"Hatchback","year":2020,"fuel":"Petrol","transmission":"Manual","featured":false,"images":[{"src":"/images/cars/hyundai-i20-sportz-1.jpg","alt":"Hyundai i20 reference image"},{"src":"/images/cars/hyundai-i20-sportz-2.jpg","alt":"Hyundai i20 reference image"},{"src":"/images/cars/hyundai-i20-sportz-3.jpg","alt":"Hyundai i20 reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('honda-wr-v-vx-mt','{"brand":"Honda","model":"WR-V","variant":"VX 1.2 Petrol","bodyType":"SUV","year":2021,"fuel":"Petrol","transmission":"Manual","featured":true,"images":[{"src":"/images/cars/honda-wr-v-zx-cvt-1.jpg","alt":"Honda WR-V reference image"},{"src":"/images/cars/honda-wr-v-zx-cvt-2.jpg","alt":"Honda WR-V reference image"},{"src":"/images/cars/honda-wr-v-zx-cvt-3.jpg","alt":"Honda WR-V reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('bmw-5-series-530d','{"brand":"BMW","model":"5 Series","variant":"530d M Sport Diesel","bodyType":"Sedan","year":2018,"fuel":"Diesel","transmission":"Automatic","featured":true,"images":[{"src":"/images/cars/bmw-5-series-530d-1.jpg","alt":"BMW 5 Series reference image"},{"src":"/images/cars/bmw-5-series-530d-2.jpg","alt":"BMW 5 Series reference image"},{"src":"/images/cars/bmw-5-series-530d-3.jpg","alt":"BMW 5 Series reference image"}]}');
INSERT INTO cars (slug,data) VALUES ('bmw-5-series-520d','{"brand":"BMW","model":"5 Series","variant":"520d Luxury Line Diesel","bodyType":"Sedan","year":2017,"fuel":"Diesel","transmission":"Automatic","featured":true,"images":[{"src":"/images/cars/bmw-5-series-530d-1.jpg","alt":"BMW 5 Series reference image"},{"src":"/images/cars/bmw-5-series-530d-2.jpg","alt":"BMW 5 Series reference image"},{"src":"/images/cars/bmw-5-series-530d-3.jpg","alt":"BMW 5 Series reference image"}]}');
