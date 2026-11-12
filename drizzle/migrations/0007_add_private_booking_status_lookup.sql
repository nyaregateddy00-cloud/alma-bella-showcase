ALTER TABLE public.appointment_requests ADD COLUMN status_token_hash text;
CREATE UNIQUE INDEX appointment_requests_status_token_hash_idx ON public.appointment_requests (status_token_hash) WHERE status_token_hash IS NOT NULL;
GRANT INSERT (status_token_hash) ON public.appointment_requests TO anon, authenticated;