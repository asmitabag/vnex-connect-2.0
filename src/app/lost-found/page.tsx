"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function LFList(){
  const q = useQuery({
    queryKey:["lf"],
    queryFn: async ()=> (await supabase.from("lost_found").select("*").order("created_at",{ascending:false})).data
  });
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
      <a className="underline col-span-full" href="/lost-found/new">New</a>
      {q.data?.map((it:any)=>(
        <div key={it.id} className="border rounded p-3">
          <div className="text-xs text-gray-500">{it.kind}</div>
          <div className="font-semibold">{it.title}</div>
          {it.image_url && <img src={it.image_url} className="mt-2 rounded" />}
          <p className="text-sm mt-2">{it.description}</p>
          <div className="text-xs text-gray-600">{it.location}</div>
          <div className="text-sm">Contact: {it.contact}</div>
        </div>
      ))}
    </div>
  );
}
