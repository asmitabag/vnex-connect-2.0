"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AttendanceSummary(){
  const [rows,setRows]=useState<any[]>([]);
  const [courses,setCourses]=useState<any[]>([]);

  useEffect(()=>{(async()=>{
    const { data:{ user } } = await supabase.auth.getUser();
    if(!user) return;
    const { data: pct } = await supabase.from("course_attendance").select("*").eq("student_id", user.id);
    setRows(pct||[]);
    if(pct?.length){
      const ids = [...new Set(pct.map((r:any)=>r.course_id))];
      const { data: cs } = await supabase.from("courses").select("*").in("id", ids);
      setCourses(cs||[]);
    }
  })();},[]);

  function courseName(id:number){
    return courses.find(c=>c.id===id)?.code || `Course ${id}`;
  }
  const overall = rows.length ? rows.reduce((a,b)=>a+(b.pct||0),0)/rows.length : 0;

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">My Attendance</h1>
      <div>Overall: <b>{(overall*100).toFixed(1)}%</b> {overall<0.75 && <span className="text-red-600">(Debarred)</span>}</div>
      {rows.map(r=>(
        <div key={r.course_id} className="border rounded p-3">
          <div className="font-semibold">{courseName(r.course_id)}</div>
          <div>{((r.pct||0)*100).toFixed(1)}%</div>
          {(r.pct||0) < 0.75 && <div className="text-red-600 text-sm">Below 75% — Debarred</div>}
        </div>
      ))}
    </div>
  );
}
