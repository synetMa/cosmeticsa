import * as migration_20261217_113308_initial from './20261217_113308_initial';
import * as migration_20261217_115231_store_identity from './20261217_115231_store_identity';
import * as migration_20261217_120157_home_listings_subscribers from './20261217_120157_home_listings_subscribers';
import * as migration_20261217_123433_delivery_note from './20261217_123433_delivery_note';

export const migrations = [
  {
    up: migration_20261217_113308_initial.up,
    down: migration_20261217_113308_initial.down,
    name: '20261217_113308_initial',
  },
  {
    up: migration_20261217_115231_store_identity.up,
    down: migration_20261217_115231_store_identity.down,
    name: '20261217_115231_store_identity',
  },
  {
    up: migration_20261217_120157_home_listings_subscribers.up,
    down: migration_20261217_120157_home_listings_subscribers.down,
    name: '20261217_120157_home_listings_subscribers',
  },
  {
    up: migration_20261217_123433_delivery_note.up,
    down: migration_20261217_123433_delivery_note.down,
    name: '20261217_123433_delivery_note'
  },
];
