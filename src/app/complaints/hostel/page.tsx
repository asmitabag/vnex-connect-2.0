"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function HostelBoard(){
  const [me,setMe]=useState<any>(null);
  const [rows,setRows]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{(async()=>{
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user){ setLoading(false); return; }
    const { data: prof } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setMe(prof);
    if(prof?.hostel_coordinator){
      const { data } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at",{ascending:false});
      setRows(data||[]);
    }
    setLoading(false);
  })();},[]);

  if(loading) return <div>Loading…</div>;
  if(!me?.hostel_coordinator) return <div>Not a hostel coordinator.</div>;

  async function markResolved(id:number){
    const { error } = await supabase.from("complaints").update({ status:"resolved" }).eq("id", id);
    if(error) return alert(error.message);
    setRows(prev=>prev.map(r=>r.id===id?{...r,status:"resolved"}:r));
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Hostel Complaints</h1>
      {rows.map(c=>(
        <div key={c.id} className="border rounded p-3">
          <div className="text-sm text-gray-500">
            {c.hostel_block} • Room {c.room_no} • {c.kind} • {new Date(c.created_at).toLocaleString()}
          </div>
          <div className="font-semibold">{c.details}</div>
          {Array.isArray(c.images) && c.images.length>0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {c.images.map((u:string,i:number)=><img key={i} src={u} className="h-20 rounded border" />)}
            </div>
          )}
          <div className="text-xs text-gray-600">Availability: {c.availability || "-"}</div>
          <div className="text-xs mt-1">Status: <b>{c.status}</b></div>
          {c.status!=="resolved" && (
            <button className="border px-3 py-1 mt-2" onClick={()=>markResolved(c.id)}>Mark Resolved</button>
          )}
        </div>
      ))}
    </div>
  );
}
