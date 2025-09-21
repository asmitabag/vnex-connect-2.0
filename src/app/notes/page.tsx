"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useState } from "react";

export default function Notes(){
  const [qtext,setQ]=useState("");
  const q = useQuery({
    queryKey:["notes", qtext],
    queryFn: async ()=>{
      let query = supabase
        .from("notes")
        .select("id,title,file_url,created_at,subjects!inner(id,code,name),uploader_id");
      if(qtext){
        query = query.ilike("subjects.code", `%${qtext}%`).order("created_at",{ascending:false});
      } else {
        query = query.order("created_at",{ascending:false});
      }
      const { data } = await query;
      return data;
    }
  });

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input className="border p-2" placeholder="Search subject code (e.g., CS101)" value={qtext} onChange={e=>setQ(e.target.value)} />
        <a className="underline" href="/notes/new">Share Notes</a>
      </div>
      {q.data?.map((n:any)=>(
        <div key={n.id} className="border rounded p-3">
          <div className="text-sm text-gray-500">{n.subjects.code} — {n.subjects.name}</div>
          <div className="font-semibold">{n.title}</div>
          <a className="text-blue-600 underline" href={n.file_url} target="_blank">Open file</a>
          <div className="text-xs text-gray-500">{new Date(n.created_at).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
