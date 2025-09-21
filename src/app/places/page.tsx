"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function Places(){
  const q = useQuery({
    queryKey:["places"],
    queryFn: async ()=> (await supabase.from("places").select("*")).data
  });
  return (
    <div className="space-y-3">
      {q.data?.map((p:any)=>(
        <div key={p.id} className="border rounded p-3">
          <div className="font-semibold">{p.name} — {p.category}</div>
          <div className="text-sm">{p.address}</div>
          <div className="text-xs text-gray-500">Phone: {p.phone} • Hours: {p.hours}</div>
        </div>
      ))}
    </div>
  );
}
