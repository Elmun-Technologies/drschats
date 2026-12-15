-- Ultra Comfort was the last Dolphi gel without pack shots. These are the brand's own product images from
-- dolphi.com.ua (the 2026 tube, flattened onto white), the same family as the Sensual Touch, Sweet Pleasure
-- and Aloe Vera shots. Only a row the admin has not given images is touched.

update products
set images = '["/products/dolphi-ultra-comfort-gel-100-1.webp","/products/dolphi-ultra-comfort-gel-100-2.webp"]'::jsonb,
    updated_at = now()
where slug = 'dolphi-ultra-comfort-gel-100' and images = '[]'::jsonb;
