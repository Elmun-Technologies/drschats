-- tasnif.soliq.uz/api/cls-api/mxik/get/by-mxik?mxikCode=<code>&lang=ru
-- Picot: Dr. Schatz price sheet, Лист1 J65:J76, one retail unit (шт.).
-- Edel: ground coffee. Crema: whole beans (swiss-kaffee.com/products/products/crema/).
-- Both coffees are sold by the pack, not by weight.
-- Swiss Energy GELPELL Neuroforce №30: package of 30, not the single capsule.
-- Never mix a catalogue pair with a different administrator-supplied code.
update products as p
set mxik_code = v.mxik, package_code = v.pack, updated_at = now()
from (values
  ('picot-trilacta-1-400g', '01901001008000000', '30605'),
  ('picot-trilacta-1-800g', '01901001008000000', '30605'),
  ('picot-trilacta-2-800g', '01901001008000000', '30605'),
  ('picot-croissance-3-800g', '01901001008000000', '30605'),
  ('picot-ar-1-400g', '01901001008000000', '30605'),
  ('picot-ar-1-800g', '01901001008000000', '30605'),
  ('picot-picogest-1-800g', '01901001008000000', '30605'),
  ('picot-picogest-2-800g', '01901001008000000', '30605'),
  ('picot-pepti-junior-caseine-400g', '01901001008000000', '30605'),
  ('picot-pepti-junior-riz-800g', '01901001008000000', '30605'),
  ('swiss-energy-coffee-edel-250g', '00901001001000000', '1390942'),
  ('swiss-energy-coffee-crema-250g', '00901001002000000', '1390950'),
  ('swiss-energy-coffee-edel-500g', '00901001001000000', '1390942'),
  ('swiss-energy-coffee-crema-500g', '00901001002000000', '1390950'),
  ('swiss-energy-neuroforce-30', '02106999028329019', '1339749')
) as v(slug, mxik, pack)
where p.slug = v.slug and p.kind <> 'unlisted'
  and (nullif(p.mxik_code, '') is null or p.mxik_code = v.mxik)
  and (nullif(p.package_code, '') is null or p.package_code = v.pack)
  and (nullif(p.mxik_code, '') is null or nullif(p.package_code, '') is null);

update products
set content = jsonb_set(content, '{tagline,ru}', to_jsonb(replace(content #>> '{tagline,ru}', 'Молотый кофе', 'Кофе в зёрнах'))),
    updated_at = now()
where slug in ('swiss-energy-coffee-crema-250g', 'swiss-energy-coffee-crema-500g')
  and content #>> '{tagline,ru}' in ('Молотый кофе, 90% арабика + 10% робуста, 500 г', 'Молотый кофе, 90% арабика + 10% робуста, 250 г');
