"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewNote(){
  const [subjects,setSubjects]=useState<any[]>([]);
  const [subjectId,setSubjectId]=useState<number|''>('');
  const [title,setTitle]=useState("");
  const [file,setFile]=useState<File|null>(null);

  useEffect(()=>{(async()=>{
    setSubjects((await supabase.from("subjects").select("*").order("code")).data || []);
  })();},[]);

  async function upload(){
    if(!file) return null;
    const path=`notes/${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from("vnex-files").upload(path, file);
    if(error) throw error;
    return supabase.storage.from("vnex-files").getPublicUrl(path).data.publicUrl;
  }

  async function submit(){
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const file_url = await upload();
    if(!file_url) return alert("Attach a file");
    const { error } = await supabase.from("notes").insert({ subject_id:Number(subjectId), uploader_id:user.id, title, file_url });
    if(error) return alert(error.message);
    alert("Note shared");
    setSubjectId('');
    setTitle("");
    setFile(null);
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">Share Notes</h1>
      <select className="border p-2 w-full" value={subjectId} onChange={e=>setSubjectId(e.target.value as any)}>
        <option value="" disabled>Select subject</option>
        {subjects.map(s=><option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
      </select>
      <input className="border p-2 w-full" placeholder="Title (topic/module/PYQs)" value={title} onChange={e=>setTitle(e.target.value)} />
      <input type="file" onChange={e=>setFile(e.target.files?.[0] ?? null)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Upload</button>
    </div>
  );
}
