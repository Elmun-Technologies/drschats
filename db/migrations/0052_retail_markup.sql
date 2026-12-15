-- Retail markup over the Dr. Schatz price list of 21.10.2026 (owner's decision, 2026-12-15).
-- GoVita buys at the list's «Цена с НДС» (the pharmacy wholesale price), so the site had no margin:
-- 18 products sat exactly at that price and Picot / Dolphi were below it. Markup by group, rounded
-- up to the next 1 000 so'm: Swiss Energy capsules and collagen +5% (Calcivit = Tashkent pharmacy
-- price on liki.uz, 290 000), effervescent tablets +15%, the HIE PITA plaster +15%, devices +10%,
-- Picot +10%, Dolphi +20%.
-- Only rows still at the price the site showed on 2026-12-15 change: a price an admin has set since
-- is never overwritten.

update products as p set price = v.price, old_price = null, updated_at = now()
from (values
  ('picot-trilacta-1-400g', 118750, 169000),
  ('picot-trilacta-1-800g', 208036, 295000),
  ('picot-trilacta-2-800g', 219643, 312000),
  ('picot-croissance-3-800g', 171600, 244000),
  ('picot-ar-1-400g', 132000, 188000),
  ('picot-ar-1-800g', 224400, 318000),
  ('picot-picogest-1-800g', 198000, 281000),
  ('picot-picogest-2-800g', 198000, 281000),
  ('picot-pepti-junior-caseine-400g', 233200, 330000),
  ('picot-pepti-junior-riz-800g', 527679, 749000),
  ('swiss-energy-calcivit-30', 276000, 290000),
  ('swiss-energy-visiovit-30', 276000, 290000),
  ('swiss-energy-immunovit-30', 276000, 290000),
  ('swiss-energy-hair-nail-skin-30', 276000, 290000),
  ('swiss-energy-potenton-30', 480000, 504000),
  ('swiss-energy-prenatal-forte-60', 470000, 494000),
  ('swiss-energy-nature-collagen', 391000, 411000),
  ('dr-frei-multivitamins-biotin-20', 66000, 76000),
  ('dr-frei-antistress-magniy-20', 66000, 76000),
  ('dr-frei-gold-vitamins-20', 66000, 76000),
  ('dr-frei-kids-multivitamins-20', 66000, 76000),
  ('swiss-energy-vitamin-c-20', 66000, 76000),
  ('dolphi-mint-gel-100', 92000, 128000),
  ('dolphi-ultra-comfort-gel-100', 92000, 128000),
  ('dolphi-sensual-touch-gel-100', 92000, 128000),
  ('dolphi-sweet-pleasure-gel-100', 92000, 128000),
  ('dr-frei-tonometr-a20', 253000, 279000),
  ('dr-frei-turbo-base-ingalyator', 552000, 608000),
  ('dr-frei-turbo-lex-ingalyator', 673000, 741000),
  ('dr-frei-thermometer-t10', 44000, 49000),
  ('dr-frei-thermometer-t30', 64000, 71000),
  ('hiew-cooling-plaster-16', 150000, 173000)
) as v(slug, old_price, price)
where p.slug = v.slug and p.price = v.old_price;

-- With only +5%, the New Year −10% code would sell the Swiss Energy capsules below cost:
-- they leave the campaign's product list (the codes stay on everything else).
update promo_codes
set product_slugs = product_slugs - array[
      'swiss-energy-calcivit-30', 'swiss-energy-visiovit-30', 'swiss-energy-immunovit-30',
      'swiss-energy-potenton-30', 'swiss-energy-prenatal-forte-60'
    ]
where code in ('YANGIYIL', 'NOVYYGOD')
  and campaign_id = 'newyear-2027'
  and jsonb_typeof(product_slugs) = 'array';
