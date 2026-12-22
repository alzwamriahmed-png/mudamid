-- Restrict pre-authentication password recovery RPCs to anonymous sessions only.
-- These endpoints are intentionally callable before sign-in; authenticated sessions
-- are not required by the client flow and must not invoke them.
revoke all on function public.mudamid_request_password_recovery(text) from public;
revoke all on function public.mudamid_request_password_recovery(text) from authenticated;
grant execute on function public.mudamid_request_password_recovery(text) to anon;

revoke all on function public.mudamid_confirm_password_recovery(uuid) from public;
revoke all on function public.mudamid_confirm_password_recovery(uuid) from authenticated;
grant execute on function public.mudamid_confirm_password_recovery(uuid) to anon;
