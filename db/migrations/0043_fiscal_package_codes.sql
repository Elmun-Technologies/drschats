-- Package codes for the fiscal receipt (lib/payments/fiscal.ts), read from tasnif.soliq.uz
-- on 2026-12-01: for every MXIK the catalogue uses, its base unit package
-- (isUnitPackage = 1). Goods are sold by the pack, so the BAD code takes
-- «шт. (упаковка)»; devices, gels and the plaster take «шт.».
-- Only empty codes are filled: a code an admin typed in /admin/products wins.

-- First, 0035's MXIK codes again for any product still without one: a product the catalogue
-- seed added after 0035 ran got no code then (same values, same only-if-empty rule).
update products as p set mxik_code = v.mxik, updated_at = now()
from (values
  ('swiss-energy-calcivit-30', '02106999028000000'),
  ('swiss-energy-visiovit-30', '02106999028000000'),
  ('swiss-energy-immunovit-30', '02106999028000000'),
  ('swiss-energy-hair-nail-skin-30', '02106999028000000'),
  ('swiss-energy-potenton-30', '02106999028000000'),
  ('swiss-energy-prenatal-forte-60', '02106999028000000'),
  ('swiss-energy-vitamin-c-20', '02106999028000000'),
  ('swiss-energy-nature-collagen', '02106999028000000'),
  ('dr-frei-multivitamins-biotin-20', '02106999028000000'),
  ('dr-frei-antistress-magniy-20', '02106999028000000'),
  ('dr-frei-gold-vitamins-20', '02106999028000000'),
  ('dr-frei-kids-multivitamins-20', '02106999028000000'),
  ('delical-vanil-200ml', '02106999028000000'),
  ('delical-shokolad-200ml', '02106999028000000'),
  ('delical-abrikos-200ml', '02106999028000000'),
  ('dr-frei-tonometr-a20', '09018001227000000'),
  ('dr-frei-turbo-base-ingalyator', '09018001229000000'),
  ('dr-frei-turbo-lex-ingalyator', '09018001229000000'),
  ('dr-frei-thermometer-t10', '09025001002000000'),
  ('dr-frei-thermometer-t30', '09025001002000000'),
  ('hiew-cooling-plaster-16', '03304999072000000')
) as v(slug, mxik)
where p.slug = v.slug and p.mxik_code is null;

update products as p set package_code = v.package_code, updated_at = now()
from (values
  ('02106999028000000', '1490779'), -- БАД к пище — шт. (упаковка)
  ('03304006007000000', '1343256'), -- интимный гель — шт.
  ('09018001227000000', '1489936'), -- тонометры — шт.
  ('09018001229000000', '1460304'), -- ингаляторы и пр. медицинское оборудование — шт.
  ('09025001002000000', '1461086'), -- термометры — шт.
  ('03304999072000000', '1344093')  -- пластырь косметический — шт.
) as v(mxik, package_code)
where p.mxik_code = v.mxik and p.package_code is null;

-- Dolphi gels (Dr Schatz price list, 2026-12): MXIK 03304006007000000 «Интимный гель».
-- Only the gels on the 18+ shelf; a condom or anything else there keeps its codes empty.
update products set mxik_code = '03304006007000000', package_code = coalesce(package_code, '1343256'), updated_at = now()
where category_slug = 'adult' and mxik_code is null
  and (slug ilike '%gel%' or slug ilike '%lubric%');

-- The delivery line of the receipt: «Служба доставки товаров», package «услуга (раз)».
-- An admin's own value in /admin/integrations is kept.
insert into site_settings (key, value) values
  ('payments.shippingMxik', '10112006002000000'),
  ('payments.shippingPackage', '1209779')
on conflict (key) do nothing;
