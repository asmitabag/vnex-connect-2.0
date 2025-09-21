"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function NewCab(){
  const [date,setDate]=useState("");
  const [destination,setDest]=useState("");
  const [depart_at,setDepart]=useState("");
  const [phone,setPhone]=useState("");

  async function submit(){
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const { error } = await supabase.from("cabs").insert({
      student_id:user.id, date, destination, depart_at:depart_at?depart_at:null, phone
    });
    if(error) return alert(error.message);
    alert("Cab post added");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">New Cab Share</h1>
      <input className="border p-2 w-full" type="date" value={date} onChange={e=>setDate(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Destination" value={destination} onChange={e=>setDest(e.target.value)} />
      <input className="border p-2 w-full" type="time" value={depart_at} onChange={e=>setDepart(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Post</button>
    </div>
  );
}
