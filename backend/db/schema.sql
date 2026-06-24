CREATE TABLE food_venues (
  venue_id VARCHAR(64) PRIMARY KEY,
  venue_name VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  cuisine_types JSON NOT NULL,
  price_range VARCHAR(24) NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  distance_meters INT NOT NULL,
  location VARCHAR(160) NOT NULL,
  image_url TEXT,
  accent CHAR(7),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE food_menu_items (
  item_id VARCHAR(64) PRIMARY KEY,
  venue_id VARCHAR(64) NOT NULL,
  item_name VARCHAR(140) NOT NULL,
  category VARCHAR(80) NOT NULL,
  cuisine_type VARCHAR(80) NOT NULL,
  price INT NOT NULL CHECK (price >= 0),
  preference VARCHAR(16) NOT NULL CHECK (preference IN ('veg', 'non-veg')),
  available BOOLEAN NOT NULL DEFAULT TRUE,
  serves INT NOT NULL CHECK (serves >= 1),
  kids_friendly BOOLEAN NOT NULL DEFAULT FALSE,
  healthy BOOLEAN NOT NULL DEFAULT FALSE,
  family_pack BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_food_menu_items_venue
    FOREIGN KEY (venue_id) REFERENCES food_venues(venue_id)
);

CREATE INDEX idx_food_menu_items_venue_available ON food_menu_items (venue_id, available);
CREATE INDEX idx_food_menu_items_price ON food_menu_items (price);
CREATE INDEX idx_food_menu_items_category ON food_menu_items (category);
CREATE INDEX idx_food_venues_price_range ON food_venues (price_range);
