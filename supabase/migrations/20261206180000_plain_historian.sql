-- Plain wording for the seeded Historian description. Safe to run again.

update public.declared_uses
set description = 'How this sits against conclusions you already kept.'
where use_id = 'historian'
  and description = 'How this sits against judgments this reader has already accepted.';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), split_part(coalesce(new.email, 'reader'), '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.declared_uses (user_id, use_id, description, taste_profile, enabled, requires_history)
  values
    (new.id, 'practitioner', 'What a practitioner should do with this in work they already have.', '', true, false),
    (new.id, 'economist', 'Costs, incentives, and whether the claim should change a budget.', '', true, false),
    (new.id, 'historian', 'How this sits against conclusions you already kept.', '', true, true)
  on conflict (user_id, use_id) do nothing;
  return new;
end;
$$;
