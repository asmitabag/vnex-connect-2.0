"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewLF(){
  const [kind,setKind]=useState<"lost"|"found">("lost");
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [location,setLocation]=useState("");
  const [contact,setContact]=useState("");
  const [file,setFile]=useState<File|null>(null);

  async function upload(): Promise<string|null>{
    if(!file) return null;
    const path=`lf/${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from("vnex-files").upload(path, file);
    if(error) throw error;
    return supabase.storage.from("vnex-files").getPublicUrl(path).data.publicUrl;
  }

  async function submit(){
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const image_url = await upload();
    const { error } = await supabase.from("lost_found").insert({
      user_id:user.id, kind, title, description, location, contact, image_url
    });
    if(error) return alert(error.message);
    alert("Posted");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">Lost & Found</h1>
      <select className="border p-2 w-full" value={kind} onChange={e=>setKind(e.target.value as "lost"|"found")}>
        <option>lost</option><option>found</option>
      </select>
      <input className="border p-2 w-full" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea className="border p-2 w-full" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Location" value={location} onChange={e=>setLocation(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Contact" value={contact} onChange={e=>setContact(e.target.value)} />
      <input type="file" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Post</button>
    </div>
  );
}
