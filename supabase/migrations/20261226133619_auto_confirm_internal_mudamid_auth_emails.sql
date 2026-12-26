create or replace function private.mudamid_confirm_internal_auth_email()
returns trigger language plpgsql security definer set search_path=''
as $function$
begin
  if new.email is not null
     and lower(new.email) like '%@mudamid.invalid'
     and coalesce(new.raw_user_meta_data->>'signup_source','') in ('mudamid','mudamid_center_admin') then
    update auth.users set email_confirmed_at=coalesce(email_confirmed_at,now())
    where id=new.id and email_confirmed_at is null;
  end if;
  return new;
end;
$function$;
revoke all on function private.mudamid_confirm_internal_auth_email() from public,anon,authenticated;
drop trigger if exists zz_mudamid_confirm_internal_auth_email on auth.users;
create trigger zz_mudamid_confirm_internal_auth_email after insert on auth.users
for each row execute function private.mudamid_confirm_internal_auth_email();