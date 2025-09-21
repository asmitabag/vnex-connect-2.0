"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SessionRoster(){
  const { id } = useParams<{id:string}>();
  const [session,setSession]=useState<any>(null);
  const [rows,setRows]=useState<any[]>([]);

  useEffect(()=>{(async()=>{
    const { data: s } = await supabase.from("class_sessions").select("*").eq("id", Number(id)).maybeSingle();
    setSession(s);
    const { data: a } = await supabase
      .from("attendance")
      .select("*, profiles:student_id(full_name,reg_no,email)")
      .eq("session_id", Number(id))
      .order("created_at",{ascending:false});
    setRows(a||[]);
  })();},[id]);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Session Roster</h1>
      {session && (
        <div className="text-sm text-gray-600">
          {session.title} • {new Date(session.starts_at).toLocaleString()} – {new Date(session.ends_at).toLocaleString()} • Room {session.room}
        </div>
      )}
      <div className="border rounded">
        <div className="grid grid-cols-5 gap-2 p-2 font-semibold border-b">
          <div>Name</div><div>Reg No</div><div>Email</div><div>Similarity</div><div>Marked at</div>
        </div>
        {rows.map(r=>(
          <div key={r.id} className="grid grid-cols-5 gap-2 p-2 border-b">
            <div>{r.profiles?.full_name||"-"}</div>
            <div>{r.profiles?.reg_no||"-"}</div>
            <div>{r.profiles?.email||"-"}</div>
            <div>{(r.similarity||0).toFixed(3)}</div>
            <div>{new Date(r.created_at).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
