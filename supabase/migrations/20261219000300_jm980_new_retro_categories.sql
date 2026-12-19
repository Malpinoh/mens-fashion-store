ALTER TABLE public.store_products ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'New';
UPDATE public.store_products SET category = CASE WHEN lower(coalesce(badge,'')) LIKE '%retro%' OR lower(coalesce(name,'')) LIKE '%retro%' THEN 'Retro' ELSE 'New' END;
ALTER TABLE public.store_products DROP CONSTRAINT IF EXISTS store_products_category_check;
ALTER TABLE public.store_products ADD CONSTRAINT store_products_category_check CHECK (category IN ('New','Retro'));
CREATE INDEX IF NOT EXISTS store_products_category_active_idx ON public.store_products (category,active);