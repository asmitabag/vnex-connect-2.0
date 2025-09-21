"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function Events(){
  const q = useQuery({
    queryKey:["events"],
    queryFn: async () => (await supabase.from("events").select("*").order("starts_at",{ascending:true})).data
  });
  return (
    <div className="grid md:grid-cols-2 gap-3">
      {q.data?.map((e:any)=>(
        <div key={e.id} className="border rounded p-3">
          <div className="font-semibold">{e.title}</div>
          <div className="text-sm text-gray-500">{new Date(e.starts_at).toLocaleString()} • {e.venue}</div>
          {e.poster_url && <img src={e.poster_url} className="mt-2 rounded" />}
          <p className="text-sm mt-2">{e.description}</p>
        </div>
      ))}
    </div>
  );
}
