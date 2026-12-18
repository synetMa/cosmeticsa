import * as migration_20261217_113308_initial from './20261217_113308_initial'
import * as migration_20261217_115231_store_identity from './20261217_115231_store_identity'
import * as migration_20261217_120157_home_listings_subscribers from './20261217_120157_home_listings_subscribers'
import * as migration_20261217_123433_delivery_note from './20261217_123433_delivery_note'
import * as migration_20261217_135248_orders_delivery from './20261217_135248_orders_delivery'
import * as migration_20261217_135253_remove_unused_order_fields from './20261217_135253_remove_unused_order_fields'
import * as migration_20261217_142205_home_slider_sections from './20261217_142205_home_slider_sections'
import * as migration_20261217_142219_remove_old_home_banner from './20261217_142219_remove_old_home_banner'
import * as migration_20261218_083343_blog_texts from './20261218_083343_blog_texts'
import * as migration_20261218_092839_page_sections from './20261218_092839_page_sections'
import * as migration_20261218_093505_store_icon from './20261218_093505_store_icon'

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
    name: '20261217_123433_delivery_note',
  },
  {
    up: migration_20261217_135248_orders_delivery.up,
    down: migration_20261217_135248_orders_delivery.down,
    name: '20261217_135248_orders_delivery',
  },
  {
    up: migration_20261217_135253_remove_unused_order_fields.up,
    down: migration_20261217_135253_remove_unused_order_fields.down,
    name: '20261217_135253_remove_unused_order_fields',
  },
  {
    up: migration_20261217_142205_home_slider_sections.up,
    down: migration_20261217_142205_home_slider_sections.down,
    name: '20261217_142205_home_slider_sections',
  },
  {
    up: migration_20261217_142219_remove_old_home_banner.up,
    down: migration_20261217_142219_remove_old_home_banner.down,
    name: '20261217_142219_remove_old_home_banner',
  },
  {
    up: migration_20261218_083343_blog_texts.up,
    down: migration_20261218_083343_blog_texts.down,
    name: '20261218_083343_blog_texts',
  },
  {
    up: migration_20261218_092839_page_sections.up,
    down: migration_20261218_092839_page_sections.down,
    name: '20261218_092839_page_sections',
  },
  {
    up: migration_20261218_093505_store_icon.up,
    down: migration_20261218_093505_store_icon.down,
    name: '20261218_093505_store_icon',
  },
]
