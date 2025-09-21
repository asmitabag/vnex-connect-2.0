"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const blocks = ["A","B","C","D1","D2","E"] as const;
const kinds = ["wifi","mess","electric","carpentry","general"] as const;
type Block = typeof blocks[number];
type Kind = typeof kinds[number];

export default function NewComplaint(){
  const [hostel_block,setBlock]=useState<Block>("A");
  const [room_no,setRoom]=useState("");
  const [reg_no,setReg]=useState("");
  const [kind,setKind]=useState<Kind>("wifi");
  const [details,setDetails]=useState("");
  const [availability,setAvail]=useState("");
  const [files,setFiles]=useState<FileList|null>(null);

  async function uploadAll(): Promise<string[]>{
    const urls:string[]=[];
    if(!files) return urls;
    for(const f of Array.from(files)){
      const path=`complaints/${Date.now()}_${f.name}`;
      const { error } = await supabase.storage.from("vnex-files").upload(path,f);
      if(error) throw error;
      urls.push(supabase.storage.from("vnex-files").getPublicUrl(path).data.publicUrl);
    }
    return urls;
  }

  async function submit(){
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return alert("Sign in");
    const images = await uploadAll();
    const { error } = await supabase.from("complaints").insert({
      student_id:user.id, hostel_block, room_no, reg_no, kind, details, availability, images
    });
    if(error) return alert(error.message);
    alert("Complaint submitted");
  }

  return (
    <div className="max-w-xl space-y-2">
      <h1 className="text-2xl font-bold">New Complaint</h1>
      <select className="border p-2 w-full" value={hostel_block} onChange={e=>setBlock(e.target.value as Block)}>
        {blocks.map(b=><option key={b}>{b}</option>)}
      </select>
      <input className="border p-2 w-full" placeholder="Room" value={room_no} onChange={e=>setRoom(e.target.value)} />
      <input className="border p-2 w-full" placeholder="Reg No" value={reg_no} onChange={e=>setReg(e.target.value)} />
      <select className="border p-2 w-full" value={kind} onChange={e=>setKind(e.target.value as Kind)}>
        {kinds.map(k=><option key={k}>{k}</option>)}
      </select>
      <textarea className="border p-2 w-full" placeholder="Details" value={details} onChange={e=>setDetails(e.target.value)} />
      <input type="file" multiple onChange={e=>setFiles(e.target.files)} />
      <input className="border p-2 w-full" placeholder="Availability window" value={availability} onChange={e=>setAvail(e.target.value)} />
      <button className="bg-black text-white px-4 py-2 rounded" onClick={submit}>Submit</button>
    </div>
  );
}
