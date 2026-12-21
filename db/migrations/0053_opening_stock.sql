-- Owner-confirmed opening balance on 2026-12-21 for the 43 listed SKUs.
-- Preserve newer counted stock (including zero), hidden rows and future SKUs.
-- The migration runner records this once. The update and its journal are atomic.
with received as (
  update products
  set stock_qty = 100, in_stock = true, updated_at = now()
  where stock_qty is null and kind <> 'unlisted'
    and id in (
      'p-aminomorin',
      'p-antistress',
      'p-calcivit',
      'p-coffee-crema-250',
      'p-coffee-crema-500',
      'p-coffee-edel-250',
      'p-coffee-edel-500',
      'p-coffee-mokka-500',
      'p-collagen-nature',
      'p-cooling-plaster',
      'p-delical-abrikos',
      'p-delical-shokolad',
      'p-delical-vanil',
      'p-dolphi-mint-100',
      'p-dolphi-sensual-touch-100',
      'p-dolphi-sweet-pleasure-100',
      'p-dolphi-ultra-comfort-100',
      'p-dr-frei-gold',
      'p-dr-frei-kids',
      'p-dr-frei-multi',
      'p-hair-nail-skin',
      'p-immunovit',
      'p-inhaler-turbo',
      'p-neuroforce',
      'p-peano-balzam',
      'p-picot-ar-1-400g',
      'p-picot-ar-1-800g',
      'p-picot-croissance-3-800g',
      'p-picot-pepti-junior-caseine-400g',
      'p-picot-pepti-junior-riz-800g',
      'p-picot-picogest-1-800g',
      'p-picot-picogest-2-800g',
      'p-picot-trilacta-1-400g',
      'p-picot-trilacta-1-800g',
      'p-picot-trilacta-2-800g',
      'p-potenton',
      'p-prenatal',
      'p-thermo-t10',
      'p-thermo-t30',
      'p-tonometr-a20',
      'p-turbo-lex',
      'p-visiovit',
      'p-vitamin-c'
    )
  returning id, stock_qty
)
insert into stock_movements (product_id, delta, reason, admin_note)
select id, stock_qty, 'import', 'Boshlangʻich qoldiq 2026-12-21'
from received;
