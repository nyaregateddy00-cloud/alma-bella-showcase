import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Pencil, Trash2, Upload, LogOut, CalendarDays, Clock3, Mail, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { photosQuery, PHOTO_CATEGORIES } from "@/lib/photos";
import { appointmentRequestsQuery, type AppointmentStatus } from "@/lib/appointments";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Gallery admin — Alma Bella" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";

function Admin() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      return !!data;
    },
  });
  const photos = useQuery(photosQuery);
  const requests = useQuery({ ...appointmentRequestsQuery, enabled: role.data === true });
  const [msg, setMsg] = useState("");
  const [requestMsg, setRequestMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [updatingRequest, setUpdatingRequest] = useState<string | null>(null);

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const title = String(f.get("title")).trim();
    const category = String(f.get("category"));
    const file = f.get("file") as File | null;
    if (!title || title.length > 80) return setMsg("Add a name (up to 80 characters).");
    if (!PHOTO_CATEGORIES.includes(category)) return setMsg("Choose a category.");
    if (!file || !file.size) return setMsg("Choose a photo.");
    if (!file.type.startsWith("image/")) return setMsg("That file isn't an image.");
    if (file.size > 10 * 1024 * 1024) return setMsg("Photo must be under 10MB.");
    setBusy(true); setMsg("");
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from("gallery").upload(path, file, { contentType: file.type });
    if (up.error) { setBusy(false); return setMsg(up.error.message); }
    const ins = await supabase.from("gallery_photos").insert({ title, category, storage_path: path, image_url: path });
    if (ins.error) {
      await supabase.storage.from("gallery").remove([path]);
      setBusy(false); return setMsg(ins.error.message);
    }
    form.reset(); setBusy(false); setMsg("Photo added to the gallery.");
    qc.invalidateQueries({ queryKey: photosQuery.queryKey });
  }

  async function edit(id: string, oldTitle: string, oldCat: string) {
    const title = prompt("Style name", oldTitle)?.trim();
    if (!title) return;
    const category = prompt(`Category (${PHOTO_CATEGORIES.join(", ")})`, oldCat)?.trim() ?? oldCat;
    if (!PHOTO_CATEGORIES.includes(category)) return setMsg("Category must match one in the list.");
    const { error } = await supabase.from("gallery_photos").update({ title: title.slice(0, 80), category }).eq("id", id);
    if (error) return setMsg(error.message);
    qc.invalidateQueries({ queryKey: photosQuery.queryKey });
  }

  async function remove(id: string, path: string) {
    if (!confirm("Delete this photo from the gallery?")) return;
    const { error } = await supabase.from("gallery_photos").delete().eq("id", id);
    if (error) return setMsg(error.message);
    await supabase.storage.from("gallery").remove([path]);
    qc.invalidateQueries({ queryKey: photosQuery.queryKey });
  }

  async function updateRequestStatus(id: string, status: AppointmentStatus) {
    setUpdatingRequest(id);
    setRequestMsg("");
    try {
      const { error } = await supabase.from("appointment_requests").update({ status }).eq("id", id);
      if (error) return setRequestMsg("Could not update request status. Please try again.");
      setRequestMsg("Request status updated.");
      qc.invalidateQueries({ queryKey: appointmentRequestsQuery.queryKey });
    } catch {
      setRequestMsg("Could not update request status. Please try again.");
    } finally {
      setUpdatingRequest(null);
    }
  }

  if (role.isLoading) return <p className="px-5 py-20 text-center text-muted-foreground">Loading…</p>;
  if (!role.data) {
    return (
      <section className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-3xl">No access</h1>
        <p className="mt-3 text-muted-foreground">You're signed in as {user.email}, but this account isn't a studio admin.</p>
        <button onClick={signOut} className="btn-outline-rose mt-6">Sign out</button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Studio admin</p>
          <h1 className="mt-2 text-4xl">Studio dashboard</h1>
        </div>
        <button onClick={signOut} className="btn-outline-rose !py-2 text-sm"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>

      <form onSubmit={upload} className="mt-8 grid gap-4 rounded-2xl bg-secondary p-6 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <label className="text-sm">Style name<input name="title" maxLength={80} placeholder="e.g. Knotless braids, mid-back" className={field} /></label>
        <label className="text-sm">Category
          <select name="category" className={field} defaultValue="">
            <option value="" disabled>Choose…</option>
            {PHOTO_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-sm">Photo<input name="file" type="file" accept="image/*" className={field} /></label>
        <button disabled={busy} className="btn-rose disabled:opacity-60"><Upload className="h-4 w-4" />{busy ? "Uploading…" : "Add photo"}</button>
        {msg && <p role="status" className="text-sm text-primary md:col-span-4">{msg}</p>}
      </form>

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {photos.isLoading && <p className="text-muted-foreground">Loading photos…</p>}
        {photos.data?.length === 0 && <p className="col-span-full text-muted-foreground">No photos yet. Uploaded photos appear first in the public Hairstyles gallery.</p>}
        {photos.data?.map((p) => (
          <figure key={p.id} className="overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
            <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <figcaption className="flex items-start justify-between gap-2 p-3">
              <span><span className="block font-serif">{p.name}</span><span className="text-xs text-muted-foreground">{p.category}</span></span>
              <span className="flex gap-3">
              <button onClick={() => edit(p.id, p.name, p.category)} aria-label={`Edit ${p.name}`} className="text-primary"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(p.id, p.storagePath)} aria-label={`Delete ${p.name}`} className="text-destructive"><Trash2 className="h-4 w-4" /></button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <section className="mt-16 border-t border-border pt-10" aria-labelledby="booking-requests-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Private to studio admins</p>
            <h2 id="booking-requests-heading" className="mt-2 text-3xl">Appointment requests</h2>
            <p className="mt-2 text-sm text-muted-foreground">Requests start as pending. Confirm the date and time with the customer before changing the status to confirmed.</p>
          </div>
          <button type="button" onClick={() => void requests.refetch()} className="btn-outline-rose !py-2 text-sm" disabled={requests.isFetching}>
            {requests.isFetching ? "Refreshing…" : "Refresh requests"}
          </button>
        </div>
        {requestMsg && <p role="status" className="mt-4 text-sm text-primary">{requestMsg}</p>}
        {requests.isLoading && <p className="mt-6 text-muted-foreground">Loading appointment requests…</p>}
        {requests.isError && <p role="alert" className="mt-6 rounded-lg bg-secondary p-4 text-sm text-muted-foreground">Appointment requests could not be loaded. Check that the booking database migration has been applied.</p>}
        {requests.data?.length === 0 && <p className="mt-6 rounded-xl bg-secondary p-5 text-muted-foreground">No appointment requests yet.</p>}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {requests.data?.map((request) => (
            <article key={request.id} className="rounded-xl bg-card p-5 shadow-sm ring-1 ring-border/60">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl">{request.customer_name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{request.service}{request.hairstyle ? ` · ${request.hairstyle}` : ""}</p>
                </div>
                <label className="text-xs font-medium text-muted-foreground">Status
                  <select aria-label={`Status for ${request.customer_name}'s request`} value={request.status} disabled={updatingRequest === request.id}
                    onChange={(event) => void updateRequestStatus(request.id, event.target.value as AppointmentStatus)}
                    className="mt-1 block min-h-10 rounded-lg border border-input bg-card px-2 text-sm text-foreground">
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="declined">Declined</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              </div>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <a href={`tel:${request.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4 text-primary" />{request.phone}</a>
                {request.email && <a href={`mailto:${request.email}`} className="flex items-center gap-2 break-all hover:text-primary"><Mail className="h-4 w-4 shrink-0 text-primary" />{request.email}</a>}
                <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Preferred: {formatAppointmentDate(request.preferred_date)}{request.preferred_time ? ` at ${request.preferred_time}` : " · time not specified"}</p>
                {(request.alternative_date || request.alternative_time) && <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-primary" />Alternative: {request.alternative_date ? formatAppointmentDate(request.alternative_date) : "date not specified"}{request.alternative_time ? ` at ${request.alternative_time}` : ""}</p>}
              </div>
              {request.notes && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-secondary p-3 text-sm">{request.notes}</p>}
              {request.reference_image_url && <a href={request.reference_image_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-primary underline">Open hairstyle reference</a>}
              <p className="mt-4 text-xs text-muted-foreground">Received {new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" }).format(new Date(request.created_at))} (EAT)</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function formatAppointmentDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" }).format(new Date(Date.UTC(year!, month! - 1, day!, 12)));
}
