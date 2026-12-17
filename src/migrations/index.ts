import * as migration_20261217_113308_initial from './20261217_113308_initial';
import * as migration_20261217_115231_store_identity from './20261217_115231_store_identity';

export const migrations = [
  {
    up: migration_20261217_113308_initial.up,
    down: migration_20261217_113308_initial.down,
    name: '20261217_113308_initial',
  },
  {
    up: migration_20261217_115231_store_identity.up,
    down: migration_20261217_115231_store_identity.down,
    name: '20261217_115231_store_identity'
  },
];
