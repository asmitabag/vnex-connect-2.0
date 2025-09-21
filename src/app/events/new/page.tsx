"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewEvent() {
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [starts,setStarts]=useState("");
  const [venue,setVenue]=useState("");
  const [poster,setPoster]=useState<File|null>(null);

  async function uploadPoster(){
    if(!poster) return null;
    const path = `events/${Date.now()}_${poster.name}`;
    const { error } = await supabase.storage.from("vnex-files").upload(path, poster);
    if(error) throw error;
    return supabase.storage.from("vnex-files").getPublicUrl(path).data.publicUrl;
  }

  async function submit(){
    const { data: { user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const poster_url = await uploadPoster();
    const { error } = await supabase.from("events").insert({
      creator_id:user.id, title, description, starts_at:new Date(starts).toISOString(), venue, poster_url
    });
    if(error) return alert(error.message);
    alert("Event created");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">Create Event (Faculty)</h1>
      <input className="border p-2 w-full" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea className="border p-2 w-full" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
      <input type="datetime-local" className="border p-2 w-full" value={starts} onChange={e=>setStarts(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Venue" value={venue} onChange={e=>setVenue(e.target.value)} />
      <input type="file" onChange={e=>setPoster(e.target.files?.[0]??null)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Create</button>
    </div>
  );
}
