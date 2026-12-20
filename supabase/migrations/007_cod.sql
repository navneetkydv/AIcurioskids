alter table public.book_orders
  add column if not exists payment_method text not null default 'online'
    check (payment_method in ('online', 'cod')),
  add column if not exists cod_fee_inr integer not null default 0;

alter table public.book_orders drop constraint if exists book_orders_status_check;
alter table public.book_orders add constraint book_orders_status_check
  check (status in ('pending','paid','cod','shipped','delivered','returned','cancelled'));