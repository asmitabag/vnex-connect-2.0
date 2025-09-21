"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewOfficeHours(){
  const [weekday,setWeekday]=useState(1);
  const [start_time,setStart]=useState("09:00");
  const [end_time,setEnd]=useState("10:00");
  const [slot_minutes,setLen]=useState(15);

  async function submit(){
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const { data: me } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if(me?.role!=="faculty") return alert("Only faculty can create office hours.");
    const { error } = await supabase.from("office_hours").insert({
      faculty_id:user.id, weekday, start_time, end_time, slot_minutes
    });
    if(error) return alert(error.message);
    alert("Office hours saved");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">New Office Hours (Faculty)</h1>
      <select className="border p-2 w-full" value={weekday} onChange={e=>setWeekday(Number(e.target.value))}>
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d,i)=><option key={i} value={i}>{d}</option>)}
      </select>
      <input type="time" className="border p-2 w-full" value={start_time} onChange={e=>setStart(e.target.value)} />
      <input type="time" className="border p-2 w-full" value={end_time} onChange={e=>setEnd(e.target.value)} />
      <input type="number" className="border p-2 w-full" value={slot_minutes} onChange={e=>setLen(Number(e.target.value))} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Save</button>
    </div>
  );
}
