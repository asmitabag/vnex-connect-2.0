"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function CabList(){
  const q = useQuery({
    queryKey:["cabs"],
    queryFn: async ()=> (await supabase.from("cabs").select("*").order("created_at",{ascending:false})).data
  });
  return (
    <div className="space-y-3">
      <a className="underline" href="/cabs/new">New</a>
      {q.data?.map((it:any)=>(
        <div key={it.id} className="border rounded p-3">
          <div className="font-semibold">{it.destination}</div>
          <div className="text-sm text-gray-500">{it.date} • {it.depart_at || "Anytime"}</div>
          <div className="text-sm">Phone: {it.phone}</div>
        </div>
      ))}
    </div>
  );
}
