-- Receipt codes for the enterosorbent gels Atoxil and Eliminal (0055 left them empty, so they were cash-only).
-- The owner sells both as food supplements (BAD) and asked for the same pair as the other supplements, 2026-12-28:
-- MXIK 02106999028000000, package 1490779 «шт. (упаковка)» (tasnif.soliq.uz, see 0043).
-- Never mix the pair with a different administrator-supplied code (as in 0054).
update products as p
set mxik_code = v.mxik, package_code = v.pack, updated_at = now()
from (values
  ('atoxil-gel-20', '02106999028000000', '1490779'),
  ('eliminal-gel-20', '02106999028000000', '1490779')
) as v(slug, mxik, pack)
where p.slug = v.slug and p.kind <> 'unlisted'
  and (nullif(p.mxik_code, '') is null or p.mxik_code = v.mxik)
  and (nullif(p.package_code, '') is null or p.package_code = v.pack)
  and (nullif(p.mxik_code, '') is null or nullif(p.package_code, '') is null);
