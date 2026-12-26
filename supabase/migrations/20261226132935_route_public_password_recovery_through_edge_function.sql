revoke execute on function public.mudamid_request_password_recovery(text) from anon, public;
revoke execute on function public.mudamid_confirm_password_recovery(uuid) from anon, public;
grant execute on function public.mudamid_request_password_recovery(text) to service_role;
grant execute on function public.mudamid_confirm_password_recovery(uuid) to service_role;