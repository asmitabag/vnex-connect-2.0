"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

function nextDatesOfWeekday(weekday:number, count=4){
  const out: Date[] = [];
  const now = new Date();
  let d = new Date(now);
  const diff = (weekday + 7 - d.getDay()) % 7;
  d.setDate(d.getDate()+diff);
  for(let i=0;i<count;i++){
    out.push(new Date(d));
    d = new Date(d);
    d.setDate(d.getDate()+7);
  }
  return out;
}

export default function OfficeHours(){
  const [oh,setOH]=useState<any[]>([]);
  const [sel,setSel]=useState<any|null>(null);
  const [dates,setDates]=useState<Date[]>([]);
  const [chosenDate,setChosenDate]=useState<string>("");
  const [slots,setSlots]=useState<string[]>([]);
  const [slot,setSlot]=useState("");

  useEffect(()=>{(async()=>{
    const { data } = await supabase.from("office_hours").select("*, profiles!inner(full_name)").order("weekday");
    setOH(data||[]);
  })();},[]);

  function buildSlots(rec:any){
    const s = rec.start_time as string;
    const e = rec.end_time as string;
    const [sh,sm] = s.split(":").map(Number);
    const [eh,em] = e.split(":").map(Number);
    const len = rec.slot_minutes as number;
    const start = new Date(2000,0,1,sh,sm);
    const end   = new Date(2000,0,1,eh,em);
    const res:string[]=[];
    for(let t=new Date(start); t<end; t=new Date(t.getTime()+len*60000)){
      res.push(t.toTimeString().slice(0,5));
    }
    setSlots(res);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Office Hours</h1>
      <div className="grid md:grid-cols-2 gap-3">
        {oh.map(rec=>(
          <div key={rec.id} className="border rounded p-3">
            <div className="font-semibold">{rec.profiles?.full_name || "Faculty"}</div>
            <div className="text-sm text-gray-500">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][rec.weekday]} • {rec.start_time}–{rec.end_time} • {rec.slot_minutes} min
            </div>
            <button className="border px-3 py-1 mt-2" onClick={()=>{
              setSel(rec);
              const ds = nextDatesOfWeekday(rec.weekday,4);
              setDates(ds);
              setChosenDate(ds[0].toISOString().slice(0,10));
              buildSlots(rec);
            }}>Book</button>
          </div>
        ))}
      </div>

      {sel && (
        <div className="border rounded p-3">
          <h2 className="font-semibold mb-2">Book with {sel.profiles?.full_name}</h2>
          <div className="flex gap-2 flex-wrap mb-2">
            <select className="border p-2" value={chosenDate} onChange={e=>setChosenDate(e.target.value)}>
              {dates.map(d=> <option key={d.toISOString()} value={d.toISOString().slice(0,10)}>{d.toDateString()}</option>)}
            </select>
            <select className="border p-2" value={slot} onChange={e=>setSlot(e.target.value)}>
              <option value="">Select time</option>
              {slots.map(s=> <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="bg-black text-white px-3 py-2 rounded" onClick={async()=>{
              if(!chosenDate || !slot) return alert("Pick date and time");
              const { data:{ user } } = await supabase.auth.getUser();
              if(!user) return alert("Sign in");
              const { error } = await supabase.from("appointments").insert({
                office_hours_id: sel.id,
                student_id: user.id,
                date: chosenDate,
                slot_time: slot,
                status: "pending"
              });
              if(error) return alert(error.message);
              alert("Requested. Faculty will approve.");
            }}>Request</button>
          </div>
        </div>
      )}
    </div>
  );
}
