import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { Pencil, Trash2, Upload, LogOut, CalendarDays, Clock3, Mail, Phone, Eye, ExternalLink, RotateCcw, BarChart3 } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { photosQuery, PHOTO_CATEGORIES } from "@/lib/photos";
import { appointmentRequestsQuery, type AppointmentStatus } from "@/lib/appointments";
import { SITE_MEDIA_ASSETS } from "@/lib/site";
import type { Item } from "@/lib/site";
import { siteMediaOverridesQuery } from "@/lib/site-media";
import { resolveSiteContentItem, siteContentKey, siteContentOverridesQuery, SITE_CONTENT_GROUPS, type SiteContentGroup } from "@/lib/site-content";
import { ManagedImage } from "@/components/site/ManagedImage";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Gallery admin — Alma Bella" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const field = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 focus:border-primary";
type AnalyticsPeriod = 7 | 30 | 90;
type AnalyticsEvent = { event_type: "page_view" | "whatsapp_click"; page_path: string; visitor_id: string | null; created_at: string };

function Admin() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [analyticsPeriod, setAnalyticsPeriod] = useState<AnalyticsPeriod>(30);
  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      return !!data;
    },
  });
  const photos = useQuery(photosQuery);
  const siteMedia = useQuery({ ...siteMediaOverridesQuery, enabled: role.data === true });
  const siteContent = useQuery({ ...siteContentOverridesQuery, enabled: role.data === true });
  const requests = useQuery({ ...appointmentRequestsQuery, enabled: role.data === true });
  const analytics = useQuery({
    queryKey: ["site-analytics", analyticsPeriod],
    enabled: role.data === true,
    queryFn: async () => {
      const since = new Date(Date.now() - analyticsPeriod * 24 * 60 * 60 * 1000).toISOString();
      const [summary, events] = await Promise.all([
        supabase.rpc("get_site_analytics_summary", { p_since: since }),
        supabase.from("site_analytics")
          .select("event_type, page_path, visitor_id, created_at")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(10000),
      ]);
      if (summary.error) throw summary.error;
      if (events.error) throw events.error;
      return { summary: summary.data?.[0], events: events.data ?? [] };
    },
  });
  const [msg, setMsg] = useState("");
  const [requestMsg, setRequestMsg] = useState("");
  const [contentMsg, setContentMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [updatingRequest, setUpdatingRequest] = useState<string | null>(null);
  const [replacingMedia, setReplacingMedia] = useState<string | null>(null);

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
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

  async function replaceGalleryPhoto(id: string, oldPath: string, file: File) {
    if (!file.type.startsWith("image/")) return setMsg("Choose an image file.");
    if (file.size > 10 * 1024 * 1024) return setMsg("Photo must be under 10MB.");
    setMsg("");
    setReplacingMedia(id);
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const uploaded = await supabase.storage.from("gallery").upload(path, file, { contentType: file.type });
    if (uploaded.error) { setReplacingMedia(null); return setMsg(uploaded.error.message); }
    const { error } = await supabase.from("gallery_photos").update({ storage_path: path, image_url: path }).eq("id", id);
    if (error) {
      await supabase.storage.from("gallery").remove([path]);
      setReplacingMedia(null);
      return setMsg(error.message);
    }
    await supabase.storage.from("gallery").remove([oldPath]);
    setReplacingMedia(null);
    setMsg("Gallery photo replaced.");
    await qc.invalidateQueries({ queryKey: photosQuery.queryKey });
  }

  async function replaceSitePhoto(mediaKey: string, title: string, file: File) {
    if (!file.type.startsWith("image/")) return setMsg("Choose an image file.");
    if (file.size > 10 * 1024 * 1024) return setMsg("Photo must be under 10MB.");
    setMsg("");
    setReplacingMedia(mediaKey);
    const previous = siteMedia.data?.find((media) => media.mediaKey === mediaKey);
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `site-media/${crypto.randomUUID()}.${ext}`;
    const uploaded = await supabase.storage.from("gallery").upload(path, file, { contentType: file.type });
    if (uploaded.error) { setReplacingMedia(null); return setMsg(uploaded.error.message); }
    const { error } = await supabase.from("site_media_overrides").upsert(
      { media_key: mediaKey, title: title.slice(0, 120), storage_path: path, updated_at: new Date().toISOString() },
      { onConflict: "media_key" },
    );
    if (error) {
      await supabase.storage.from("gallery").remove([path]);
      setReplacingMedia(null);
      return setMsg(error.message);
    }
    if (previous) await supabase.storage.from("gallery").remove([previous.storagePath]);
    setReplacingMedia(null);
    setMsg(`${title} image replaced.`);
    await qc.invalidateQueries({ queryKey: siteMediaOverridesQuery.queryKey });
  }

  async function restoreSitePhoto(mediaKey: string) {
    const previous = siteMedia.data?.find((media) => media.mediaKey === mediaKey);
    if (!previous) return;
    setReplacingMedia(mediaKey);
    const { error } = await supabase.from("site_media_overrides").delete().eq("media_key", mediaKey);
    if (error) { setReplacingMedia(null); return setMsg(error.message); }
    await supabase.storage.from("gallery").remove([previous.storagePath]);
    setReplacingMedia(null);
    setMsg(`${previous.title} restored to the original image.`);
    await qc.invalidateQueries({ queryKey: siteMediaOverridesQuery.queryKey });
  }

  async function editSiteContent(group: SiteContentGroup, item: Item) {
    const current = resolveSiteContentItem(group, item, siteContent.data);
    const displayName = prompt("Public name", current.name);
    if (displayName === null) return;
    if (!displayName.trim() || displayName.trim().length > 120) return setContentMsg("Name must be between 1 and 120 characters.");
    const category = prompt("Category", current.category);
    if (category === null) return;
    if (!category.trim() || category.trim().length > 80) return setContentMsg("Category must be between 1 and 80 characters.");
    const description = prompt("Description", current.description);
    if (description === null) return;
    if (!description.trim() || description.trim().length > 500) return setContentMsg("Description must be between 1 and 500 characters.");

    setContentMsg("");
    const { error } = await supabase.from("site_content_overrides").upsert({
      item_key: siteContentKey(group, item.name),
      display_name: displayName.trim(),
      category: category.trim(),
      description: description.trim(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "item_key" });
    if (error) return setContentMsg(error.message);
    setContentMsg(`${current.name} details updated.`);
    await qc.invalidateQueries({ queryKey: siteContentOverridesQuery.queryKey });
  }

  async function restoreSiteContent(group: SiteContentGroup, item: Item) {
    setContentMsg("");
    const { error } = await supabase.from("site_content_overrides").delete()
      .eq("item_key", siteContentKey(group, item.name));
    if (error) return setContentMsg(error.message);
    setContentMsg(`${item.name} restored to its original name and details.`);
    await qc.invalidateQueries({ queryKey: siteContentOverridesQuery.queryKey });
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
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-outline-rose !py-2 text-sm"><ExternalLink className="h-4 w-4" /> Public website</a>
          <button onClick={signOut} className="btn-outline-rose !py-2 text-sm"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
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
            <label className="block border-t border-border/60 px-3 py-2 text-xs font-medium text-primary">
              {replacingMedia === p.id ? "Replacing…" : "Replace photo"}
              <input type="file" accept="image/*" className="sr-only" disabled={replacingMedia === p.id}
                onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void replaceGalleryPhoto(p.id, p.storagePath, file); event.currentTarget.value = ""; }} />
            </label>
          </figure>
        ))}
      </div>

      <section className="mt-16 border-t border-border pt-10" aria-labelledby="site-photos-heading">
        <p className="eyebrow">Edit all public-page photography</p>
        <h2 id="site-photos-heading" className="mt-2 text-3xl">Site photos</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Replace images used on the home, hairstyles, services, kids, nails and about pages. Choose “Restore original” to undo a replacement.</p>
        {siteMedia.isError && <p role="alert" className="mt-4 rounded-lg bg-secondary p-4 text-sm">Photo editing is unavailable until migration 0006 is applied in the Supabase SQL Editor.</p>}
        {msg && <p role="status" className="mt-4 text-sm text-primary">{msg}</p>}
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {SITE_MEDIA_ASSETS.map((asset) => {
            const replacement = siteMedia.data?.find((media) => media.mediaKey === asset.key);
            return (
              <figure key={asset.key} className="overflow-hidden rounded-xl bg-card ring-1 ring-border/60">
                <ManagedImage src={asset.key} alt={asset.title} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
                <figcaption className="p-3">
                  <span className="block font-serif">{asset.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{replacement ? "Custom photo" : "Original photo"}</span>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline">
                    <Upload className="h-4 w-4" />{replacingMedia === asset.key ? "Uploading…" : "Replace"}
                    <input type="file" accept="image/*" className="sr-only" disabled={replacingMedia === asset.key}
                      onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void replaceSitePhoto(asset.key, asset.title, file); event.currentTarget.value = ""; }} />
                  </label>
                  {replacement && <button type="button" disabled={replacingMedia === asset.key} onClick={() => void restoreSitePhoto(asset.key)} className="ml-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary disabled:opacity-50"><RotateCcw className="h-3.5 w-3.5" />Restore original</button>}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      <section className="mt-16 border-t border-border pt-10" aria-labelledby="site-content-heading">
        <p className="eyebrow">Manage public labels and descriptions</p>
        <h2 id="site-content-heading" className="mt-2 text-3xl">Names and details</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Rename hairstyle and service cards, adjust their categories and descriptions, and restore the original details whenever you need.</p>
        {siteContent.isError && <p role="alert" className="mt-4 rounded-lg bg-secondary p-4 text-sm">Name editing is unavailable until migration 0008 is applied in the Supabase SQL Editor.</p>}
        {contentMsg && <p role="status" className="mt-4 text-sm text-primary">{contentMsg}</p>}
        <div className="mt-6 grid gap-3">
          {SITE_CONTENT_GROUPS.map((group) => (
            <details key={group.key} className="rounded-xl bg-card ring-1 ring-border/60">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-medium">
                <span>{group.title}</span><span className="text-sm text-muted-foreground">{group.items.length} items</span>
              </summary>
              <ul className="divide-y divide-border/60 px-4 pb-2">
                {group.items.map((item) => {
                  const current = resolveSiteContentItem(group.key, item, siteContent.data);
                  const hasOverride = siteContent.data?.some((entry) => entry.item_key === siteContentKey(group.key, item.name)) ?? false;
                  return (
                    <li key={siteContentKey(group.key, item.name)} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{current.name}</p>
                        <p className="text-xs text-muted-foreground">{current.category} · {current.description}</p>
                      </div>
                      <div className="flex shrink-0 gap-3 text-sm">
                        <button type="button" onClick={() => void editSiteContent(group.key, item)} className="inline-flex items-center gap-1 text-primary hover:underline"><Pencil className="h-3.5 w-3.5" />Edit</button>
                        {hasOverride && <button type="button" onClick={() => void restoreSiteContent(group.key, item)} className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary"><RotateCcw className="h-3.5 w-3.5" />Restore</button>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 border-t border-border pt-10" aria-labelledby="analytics-heading">
        <p className="eyebrow flex items-center gap-2"><BarChart3 className="h-4 w-4" />Private to studio admins</p>
        <h2 id="analytics-heading" className="mt-2 text-3xl">Website analytics</h2>
        <p className="mt-2 text-sm text-muted-foreground">Track page views, WhatsApp clicks, and appointment requests. Only page paths and event times are stored—no names, email addresses or IP addresses.</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium">Date range
            <select value={analyticsPeriod} onChange={(event) => setAnalyticsPeriod(Number(event.target.value) as AnalyticsPeriod)} className="ml-2 min-h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground">
              <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
            </select>
          </label>
          <button type="button" onClick={() => void analytics.refetch()} disabled={analytics.isFetching} className="btn-outline-rose !py-2 text-sm">
            {analytics.isFetching ? "Refreshing…" : "Refresh analytics"}
          </button>
        </div>
        {analytics.isError && <p role="alert" className="mt-4 rounded-lg bg-secondary p-4 text-sm">Analytics could not be loaded. Confirm migrations 0006 and 0009 are applied and your account has the admin role.</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label={`Visitors · ${analyticsPeriod} days`} value={analytics.data?.summary?.unique_visitors} icon={<Eye className="h-5 w-5" />} />
          <Metric label={`Page views · ${analyticsPeriod} days`} value={analytics.data?.summary?.page_views} icon={<Eye className="h-5 w-5" />} />
          <Metric label={`WhatsApp clicks · ${analyticsPeriod} days`} value={analytics.data?.summary?.whatsapp_clicks} icon={<Phone className="h-5 w-5" />} />
          <Metric label={`Appointment requests · ${analyticsPeriod} days`} value={requests.data?.filter((request) => Date.now() - new Date(request.created_at).getTime() <= analyticsPeriod * 24 * 60 * 60 * 1000).length} icon={<CalendarDays className="h-5 w-5" />} />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Visitors count browser sessions, not identified people. A new browser tab starts a new session. Visitor counts begin after migration 0009 is applied.</p>
        {analytics.data && analytics.data.events.length > 0 && <>
          <AnalyticsTrend events={analytics.data.events} days={analyticsPeriod} />
          <AnalyticsPages events={analytics.data.events.filter((event) => event.event_type === "page_view")} />
        </>}
        {analytics.data?.events.length === 0 && <p className="mt-6 rounded-xl bg-secondary p-5 text-sm text-muted-foreground">No visits recorded in this period yet. Open the public website in another tab to start collecting page views.</p>}
      </section>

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

function Metric({ label, value, icon }: { label: string; value?: number | undefined; icon: ReactNode }) {
  return (
    <article className="rounded-xl bg-secondary p-5">
      <div className="flex items-center justify-between text-primary">{icon}<span className="text-3xl font-semibold">{value === undefined ? "—" : value.toLocaleString("en-KE")}</span></div>
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
    </article>
  );
}

function AnalyticsPages({ events }: { events: Array<{ page_path: string }> }) {
  const popular = Object.entries(events.reduce<Record<string, number>>((counts, event) => {
    counts[event.page_path] = (counts[event.page_path] ?? 0) + 1;
    return counts;
  }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <div className="mt-6 rounded-xl bg-secondary p-5">
      <h3 className="font-serif text-xl">Most viewed pages</h3>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {popular.map(([path, count]) => <li key={path} className="flex items-center justify-between gap-3 rounded-lg bg-card px-3 py-2"><span className="truncate">{path}</span><span className="font-semibold text-primary">{count.toLocaleString("en-KE")}</span></li>)}
      </ul>
    </div>
  );
}

function AnalyticsTrend({ events, days }: { events: AnalyticsEvent[]; days: AnalyticsPeriod }) {
  const dateKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  const counts = events.reduce<Record<string, { views: number; whatsapp: number }>>((daily, event) => {
    const key = dateKey(new Date(event.created_at));
    daily[key] ??= { views: 0, whatsapp: 0 };
    daily[key][event.event_type === "page_view" ? "views" : "whatsapp"] += 1;
    return daily;
  }, {});
  const today = new Date();
  const points = Array.from({ length: days }, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (days - index - 1), 12));
    const key = dateKey(date);
    return {
      date: key,
      label: new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", month: "short", day: "numeric" }).format(date),
      views: counts[key]?.views ?? 0,
      whatsapp: counts[key]?.whatsapp ?? 0,
    };
  });
  return (
    <div className="mt-6 rounded-xl bg-secondary p-5">
      <h3 className="font-serif text-xl">Daily activity</h3>
      <div className="mt-4 h-64 w-full" role="img" aria-label={`Daily page views and WhatsApp clicks over the last ${days} days`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" minTickGap={24} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Area type="monotone" dataKey="views" name="Page views" stroke="var(--primary)" fill="color-mix(in oklab, var(--primary) 18%, transparent)" />
            <Area type="monotone" dataKey="whatsapp" name="WhatsApp clicks" stroke="var(--gold)" fill="color-mix(in oklab, var(--gold) 18%, transparent)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Dates shown in East Africa Time.</p>
    </div>
  );
}
