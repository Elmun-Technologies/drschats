-- New Year 2027 campaign (owner's decision, 2026-12-11): −10% on vitamins with a promo code,
-- one code per language (YANGIYIL / «Новый год» → NOVYYGOD), a hero banner, an announcement
-- line and the welcome pop-up. Everything ends at a real date — 31 Dec 23:59 Tashkent — and
-- stays editable in /admin/promocodes, /admin/storefront and /admin/commerce.
-- Idempotent: rows an admin already edited or removed are never recreated or overwritten.

insert into promo_codes (code, kind, value, per_phone_limit, product_slugs, ends_at, active, source, campaign_id, note)
select
  c.code, 'percent', 10, 1,
  (select nullif(jsonb_agg(p.slug order by p.slug), '[]'::jsonb)
     from products p
    where p.category_slug in ('vitamins', 'minerals', 'effervescent', 'immunity', 'kids')
      and p.kind <> 'unlisted'),
  timestamptz '2026-12-31 23:59:00+05', true, 'campaign', 'newyear-2027',
  'Yangi yil −10%: vitaminlar va minerallar'
from (values ('YANGIYIL'), ('NOVYYGOD')) as c(code)
on conflict (code) do nothing;

insert into banners (placement, title, subtitle, cta, href, image, theme, ends_at, show_countdown, sort, active)
select
  'hero',
  '{"uz":"Yangi yil — vitaminlarga −10%","ru":"Новый год — −10% на витамины"}'::jsonb,
  '{"uz":"YANGIYIL promokodi bilan, 31-dekabrgacha","ru":"Промокод НОВЫЙ ГОД, до 31 декабря"}'::jsonb,
  '{"uz":"Vitaminlarni koʻrish","ru":"Смотреть витамины"}'::jsonb,
  '/products/vitamins?promo=YANGIYIL',
  '/images/bank/season-new-year.webp',
  'dark',
  timestamptz '2026-12-31 23:59:00+05', true, -10, true
where not exists (select 1 from banners where image = '/images/bank/season-new-year.webp');

do $$
declare
  items jsonb := '[]'::jsonb;
  rules jsonb := '{}'::jsonb;
  line jsonb;
begin
  begin
    select value::jsonb into items from site_settings where key = 'storefront.announcements';
  exception when others then
    items := null;
  end;
  if items is null or jsonb_typeof(items) <> 'array' then items := '[]'::jsonb; end if;

  if not exists (select 1 from jsonb_array_elements(items) e where e->>'id' = 'newyear-2027') then
    line := jsonb_build_object(
      'id', 'newyear-2027',
      'text', jsonb_build_object(
        'uz', 'Yangi yil: vitaminlarga −10% — YANGIYIL promokodi bilan',
        'ru', 'Новый год: −10% на витамины — промокод НОВЫЙ ГОД'),
      'href', '/products/vitamins?promo=YANGIYIL',
      'endsAt', '2026-12-31T18:59:00Z',
      'showCountdown', true,
      'active', true
    );
    -- The bar holds at most five lines; ours goes first, the oldest drops off.
    select coalesce(jsonb_agg(e), '[]'::jsonb) into items
      from (select e from jsonb_array_elements(jsonb_build_array(line) || items) with ordinality t(e, n) order by n limit 5) q;
    insert into site_settings (key, value) values ('storefront.announcements', items::text)
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;

  -- The pop-up that carries the code. Only switched on when nobody has configured it yet.
  begin
    select value::jsonb into rules from site_settings where key = 'commerce.rules';
  exception when others then
    rules := null;
  end;
  if rules is null or jsonb_typeof(rules) <> 'object' then rules := '{}'::jsonb; end if;
  if rules #> '{popups,welcome}' is null then
    rules := jsonb_set(rules, '{popups}', coalesce(rules->'popups', '{}'::jsonb), true);
    rules := jsonb_set(rules, '{popups,welcome}',
      jsonb_build_object('enabled', true, 'delaySeconds', 8, 'cooldownDays', 2), true);
    insert into site_settings (key, value) values ('commerce.rules', rules::text)
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
end $$;
