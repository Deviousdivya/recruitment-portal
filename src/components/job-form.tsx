import { saveJobAction } from "@/lib/actions";
import { ActionForm } from "./action-form";
import { JOB_TYPE_LABEL } from "@/lib/labels";

type Job = { id: string; title: string; department: string; location: string; type: string; description: string; requirements: string };

export function JobForm({ job }: { job?: Job }) {
  return (
    <ActionForm action={saveJobAction} submit={job ? "Save changes" : "Create job"}>
      {job && <input type="hidden" name="id" value={job.id} />}
      <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" className="input" required defaultValue={job?.title} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="department">Department</label><input id="department" name="department" className="input" required defaultValue={job?.department} /></div>
        <div><label className="label" htmlFor="location">Location</label><input id="location" name="location" className="input" required defaultValue={job?.location} /></div>
        <div><label className="label" htmlFor="type">Type</label>
          <select id="type" name="type" className="input" defaultValue={job?.type ?? "FULL_TIME"}>{Object.entries(JOB_TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      </div>
      <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={5} className="input" required defaultValue={job?.description} /></div>
      <div><label className="label" htmlFor="requirements">Requirements</label><textarea id="requirements" name="requirements" rows={4} className="input" required defaultValue={job?.requirements} /></div>
    </ActionForm>
  );
}
