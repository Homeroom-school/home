-- Edit an assignment's details and links in one step, so a rejected link or any
-- other error leaves everything as it was.
--
-- Runs as the signed-in parent (security invoker), so row-level security
-- decides which rows it can touch. It never writes the status, note, feedback
-- or review dates, so an edit can't undo a student's submission.
create function public.update_assignment_details(
  p_assignment_id uuid,
  p_student_id    uuid,
  p_title         text,
  p_subject       text,
  p_instructions  text,
  p_due_date      date,
  p_links         jsonb -- [{ "label": "...", "url": "..." }], in display order
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  existing public.assignments%rowtype;
begin
  -- A null list would otherwise delete every link without an error.
  if p_links is null or jsonb_typeof(p_links) <> 'array' then
    raise exception 'Links must be a list';
  end if;

  -- The lock makes the status check below see a submission that is saving right now.
  select * into existing from public.assignments where id = p_assignment_id for update;
  if not found then
    raise exception 'Assignment not found';
  end if;
  if existing.status <> 'todo' and p_student_id is distinct from existing.student_id then
    raise exception 'Started work cannot move to another student';
  end if;

  update public.assignments
    set student_id   = p_student_id,
        title        = p_title,
        subject      = p_subject,
        instructions = p_instructions,
        due_date     = p_due_date
    where id = p_assignment_id;

  delete from public.assignment_links where assignment_id = p_assignment_id;
  insert into public.assignment_links (assignment_id, label, url, position)
  select p_assignment_id, nullif(link ->> 'label', ''), link ->> 'url', ordinality - 1
  from jsonb_array_elements(p_links) with ordinality as items (link, ordinality);
end;
$$;

revoke execute on function public.update_assignment_details(uuid, uuid, text, text, text, date, jsonb) from public, anon;
grant execute on function public.update_assignment_details(uuid, uuid, text, text, text, date, jsonb) to authenticated;
