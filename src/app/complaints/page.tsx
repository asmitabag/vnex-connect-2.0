"use client";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function Complaints(){
  const q = useQuery({
    queryKey:["my-complaints"],
    queryFn: async ()=>{
      const { data:{ user } } = await supabase.auth.getUser();
      if(!user) return [];
      return (await supabase
        .from("complaints").select("*")
        .eq("student_id", user.id).order("created_at",{ascending:false})
      ).data || [];
    }
  });

  return (
    <div className="space-y-3">
      <a className="underline" href="/complaints/new">New complaint</a>
      {q.data?.map((c:any)=>(
        <div key={c.id} className="border rounded p-3">
          <div className="text-sm text-gray-500">{c.hostel_block} • Room {c.room_no} • {c.kind}</div>
          <div className="font-semibold">{c.details}</div>
          <div className="text-xs">Status: {c.status}</div>
        </div>
      ))}
    </div>
  );
}
