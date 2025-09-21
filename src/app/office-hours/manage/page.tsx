"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function OHManage(){
  const [rows,setRows]=useState<any[]>([]);
  const [me,setMe]=useState<any>(null);

  useEffect(()=>{(async()=>{
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return;
    const { data: prof } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setMe(prof);
    if(prof?.role!=="faculty") return;
    const { data } = await supabase
      .from("appointments")
      .select("*, office_hours!inner(faculty_id), profiles:student_id(full_name,email)")
      .order("created_at",{ascending:false});
    const mine = (data||[]).filter((a:any)=> a.office_hours?.faculty_id === user.id);
    setRows(mine);
  })();},[]);

  if(me?.role!=="faculty") return <div>Only faculty can manage appointments.</div>;

  async function setStatus(id:number, status:"approved"|"rejected"){
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if(error) return alert(error.message);
    setRows(prev=>prev.map(r=>r.id===id?{...r,status}:r));
  }

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Manage Appointments</h1>
      {rows.map(a=>(
        <div key={a.id} className="border rounded p-3">
          <div className="font-semibold">{a.profiles?.full_name || "Student"} ({a.profiles?.email})</div>
          <div className="text-sm text-gray-500">{a.date} • {a.slot_time}</div>
          <div className="text-xs">Status: <b>{a.status}</b></div>
          {a.status==="pending" && (
            <div className="flex gap-2 mt-2">
              <button className="border px-3 py-1" onClick={()=>setStatus(a.id,"approved")}>Approve</button>
              <button className="border px-3 py-1" onClick={()=>setStatus(a.id,"rejected")}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
