alter table public.appointment_requests drop constraint if exists appointment_requests_reference_image_url_check;
alter table public.appointment_requests add constraint appointment_requests_reference_image_url_check
  check (reference_image_url is null or (char_length(reference_image_url) <= 2048 and reference_image_url ~ '^https://'));