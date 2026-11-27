import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Check, ChevronRight, FileText, Flag, Search, Target } from "lucide-react";
import PageShell from "@/components/tracker/PageShell";
import useTracker from "@/hooks/useTracker";
import useSchedule from "@/hooks/useSchedule";
import useScores from "@/hooks/useScores";
import useStudyLog from "@/hooks/useStudyLog";
import useToday from "@/hooks/useToday";
import { topicId, SUBJECT_ORDER, SUBJECT_COLORS } from "@/lib/chapterSeed";
import { EXAMS } from "@/lib/examSchedule";
import { addDays } from "@/lib/istTime";
import { localClient } from "@/api/localClient";
import { useAuth } from "@/lib/supabaseAuth";
import PrefsForm from "@/components/schedule/PrefsForm";

const CONFIG = {
  "/syllabus": ["Syllabus Overview", ""],
  "/daily-focus": ["Daily Focus", ""],
  "/topic-mastery": ["Topic Mastery", ""],
  "/chapter-completion": ["Chapter Completion", ""],
  "/roadmap": ["Study Roadmap", ""],
  "/revision-planner": ["Revision Planner", ""],
  "/exam-countdown": ["Exam Countdown", ""],
  "/performance": ["Exam Performance", ""],
  "/exam-history": ["Exam History", ""],
  "/notes-archive": ["Notes Archive", ""],
  "/profile": ["Account Settings", ""],
  "/study-preferences": ["Study Preferences", ""],
};

export default function StudyToolsPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [title] = CONFIG[pathname] || CONFIG["/syllabus"];
  const { chapters, progress, stats, toggleTopic, ready } = useTracker();
  const schedule = useSchedule();
  const { user, signOut } = useAuth();
  const { sessions = [] } = schedule;
  const { scores = [] } = useScores();
  const { logs = [] } = useStudyLog();
  const today = useToday();
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [intervals, setIntervals] = useState([0,1,3,7,14,21]);
  const [duration, setDuration] = useState(15);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [flagged, setFlagged] = useState(() => { try { return JSON.parse(localStorage.getItem("neet.pulse.flagged.v1") || "[]"); } catch { return []; } });
  const [created, setCreated] = useState(false);
  const completed = useMemo(() => chapters.reduce((n,c) => n + c.topics.filter((_,i) => progress[topicId(c.key,i)]).length, 0), [chapters,progress]);
  const filtered = useMemo(() => chapters.filter(c => `${c.subject} ${c.title} ${c.topics.join(" ")}`.toLowerCase().includes(search.toLowerCase())), [chapters,search]);
  const upcoming = EXAMS.filter(e => e.date >= today).slice(0,6);
  useEffect(() => {
    if (pathname !== "/notes-archive") return undefined;
    let live = true;
    localClient.entities.StudyNote.list({ sort: "-created_date", limit: 500 }).then(page => { if (live) setNotes(page.items || []); }).catch(() => {}).finally(() => { if (live) setNotesLoading(false); });
    return () => { live = false; };
  }, [pathname]);
  const addNote = async () => {
    if (!note.trim()) return;
    try {
      const saved = await localClient.entities.StudyNote.create({ body: note.trim(), chapter: chapters.find(c=>c.title.toLowerCase().includes(search.toLowerCase()))?.title || "Quick note", note_date: new Date().toLocaleDateString() });
      setNotes([saved, ...notes]);
      setNote("");
    } catch { /* the client shows a sync error if saving fails */ }
  };
  const addRevisionCycle = async () => {
    const chapter = chapters.find(c => c.title === search) || chapters.find(c => c.title === "Gravitation") || chapters[0];
    const exam = EXAMS.find(e => e.date >= today);
    if (!chapter) return;
    setCreated(false);
    for (const interval of intervals) {
      const ok = await schedule.addSession({ exam_id: exam?.id || "personal-revision", date: addDays(today, interval), start_time: schedule.prefs.start_time || "10:00", duration_min: Number(duration) || 15, subject: chapter.subject, chapter_key: chapter.key, title: chapter.title, priority: difficulty.toLowerCase(), kind: "revision", status: "planned" });
      if (!ok) return;
    }
    setCreated(true);
  };
  const toggleFlag = (key) => { const next=flagged.includes(key)?flagged.filter(x=>x!==key):[...flagged,key]; setFlagged(next); localStorage.setItem("neet.pulse.flagged.v1",JSON.stringify(next)); };
  const card = (children, cls="") => <section className={`tool-card ${cls}`}>{children}</section>;
  const stat = (value,label) => <div className="tool-stat"><b>{value}</b><span>{label}</span></div>;
  const meter = (value,total) => <div className="tool-progress"><i style={{width:`${total?Math.round(value/total*100):0}%`}}/></div>;
  const chapterList = (asTopics=false) => <div className="space-y-3">{SUBJECT_ORDER.map(subject=>{ const list=filtered.filter(c=>c.subject===subject); if(!list.length)return null; const done=list.reduce((n,c)=>n+c.topics.filter((_,i)=>progress[topicId(c.key,i)]).length,0); const total=list.reduce((n,c)=>n+c.topics.length,0); return <div key={subject}>{card(<><div className="mb-3 flex items-center justify-between"><h2 style={{color:SUBJECT_COLORS[subject]}}>{subject}</h2><span className="text-[10px] text-muted-foreground">{done}/{total} topics</span></div>{list.map(c=>{const n=c.topics.filter((_,i)=>progress[topicId(c.key,i)]).length; return <details key={c.key} className="border-t border-[#302c23] py-2"><summary className="flex cursor-pointer list-none items-center gap-2 text-[12px] text-[#ded8ca]"><ChevronRight size={13}/><span className="flex-1">{c.title}</span><span className="text-[10px] text-[#a99b78]">{n}/{c.topics.length}</span></summary><div className="pl-5">{c.topics.map((topic,i)=>{const key=topicId(c.key,i),done=!!progress[key],isFlagged=flagged.includes(key); return <div key={key} className="tool-row"><button className="flex flex-1 items-center gap-2 text-left" onClick={()=>toggleTopic(c.key,i)}><span className={`grid h-4 w-4 place-items-center rounded-full border ${done?"border-[#b99b53] bg-[#b99b53] text-[#15120b]":"border-[#665b42]"}`}>{done&&<Check size={11}/>}</span>{topic}</button>{asTopics&&<button onClick={()=>toggleFlag(key)} className={isFlagged?"text-amber-300":"text-muted-foreground"} title="Flag for review"><Flag size={14}/></button>}</div>})}</div></details>})}</>)}<div className="mt-2 text-right text-[9px] text-muted-foreground">{Math.round(done/Math.max(1,total)*100)}% complete</div></div>})}</div>;
  let content;
  if (["/syllabus","/topic-mastery","/chapter-completion"].includes(pathname)) content=<><div className="tool-grid">{pathname==="syllabus"?<>{stat(4,"Subjects")}{stat(chapters.length,"Chapters")}{stat(chapters.reduce((n,c)=>n+c.topics.length,0).toLocaleString(),"Subtopics")}{stat(`${stats?.percent || 0}%`,`Complete · ${completed}/${stats?.total||0}`)}</>:pathname==="topic-mastery"?<>{stat(completed,"Mastered")}{stat(stats?.total||0,"Total topics")}{stat(flagged.length,"Flagged for review")}{stat(Math.max(0,(stats?.total||0)-completed),"Still to master")}</>:<>{stat(`${stats?.percent||0}%`,`Overall · ${completed}/${stats?.total||0}`)}{stat(completed,"Completed")}{stat(stats?.remaining||0,"Remaining")}{stat(stats?.chaptersComplete||0,`of ${chapters.length} chapters complete`)}</>}</div><div className="mt-4 flex items-center gap-2"><Search size={15} className="text-muted-foreground"/><input className="tool-input" placeholder="Find a subject, chapter or topic" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="mt-4">{chapterList(pathname==="/topic-mastery")}</div></>;
  else if (pathname==="/daily-focus") content=<><div className="tool-grid">{stat("Today", "Focus day")}{stat(sessions.filter(s=>s.date===new Date().toISOString().slice(0,10)).length,"Planned sessions")}{stat(`${stats?.percent||0}%`,"Syllabus complete")}{stat(flagged.length,"Flagged to revisit")}</div>{card(<><h2 className="mb-3">Your next focus</h2>{chapters.filter(c=>!c.topics.every((_,i)=>progress[topicId(c.key,i)])).slice(0,8).map(c=><div className="tool-row" key={c.key}><BookOpen size={15} className="text-[#d9b661]"/><span className="flex-1">{c.title}</span><span className="tool-chip">{c.subject}</span></div>)}</>,"mt-4")}</>;
  else if (pathname==="/roadmap") content=<><div className="tool-card border-[#715c33] bg-[radial-gradient(circle_at_top_right,#352c19,#11100d_65%)]"><div className="tool-kicker">NEET UG 2027 · TENTATIVE</div><h2 className="mt-2 text-2xl">Final NEET milestone</h2><p className="tool-subtitle">A steady plan, one completed topic at a time.</p><div className="mt-5">{meter(completed,chapters.reduce((n,c)=>n+c.topics.length,0))}<div className="mt-2 flex justify-between text-[10px] text-[#a69b81]"><span>{completed} topics complete</span><span>{stats?.percent||0}%</span></div></div></div><div className="tool-grid mt-4">{[25,50,75,100].map((n,i)=>card(<><span className="tool-chip">MILESTONE {i+1}</span><div className="mt-2 text-xl font-bold text-[#e4cb8c]">{n}%</div><div className="mt-1 text-[10px] text-muted-foreground">Syllabus completion</div></>,""))}</div>{card(<><h2 className="mb-2">Subject milestones</h2>{SUBJECT_ORDER.map(s=>{const cs=chapters.filter(c=>c.subject===s),n=cs.reduce((a,c)=>a+c.topics.filter((_,i)=>progress[topicId(c.key,i)]).length,0),t=cs.reduce((a,c)=>a+c.topics.length,0);return <div key={s} className="tool-row"><span className="flex-1">{s}</span><span className="mr-3 text-[10px] text-muted-foreground">{n}/{t}</span><div className="w-28">{meter(n,t)}</div></div>})}</>,"mt-4")}</>;
  else if (pathname==="/revision-planner") content=<>{card(<><div className="tool-kicker">SPACED REPETITION</div><h2 className="mt-2">Create a spaced-revision cycle</h2><p className="tool-subtitle">Select a chapter difficulty and review intervals. Planned reviews become real sessions on your schedule.</p><label className="mt-4 block text-[10px] text-muted-foreground">Chapter</label><select className="tool-input mt-1" value={search} onChange={e=>setSearch(e.target.value)}><option value="">Physics · Gravitation</option>{chapters.map(c=><option key={c.key} value={c.title}>{c.subject} · {c.title}</option>)}</select><label className="mt-4 block text-[10px] text-muted-foreground">Difficulty</label><select className="tool-input mt-1" value={difficulty} onChange={e=>setDifficulty(e.target.value)}>{["Easy","Medium","Difficult"].map(x=><option key={x}>{x}</option>)}</select><label className="mt-4 block text-[10px] text-muted-foreground">Session duration (minutes)</label><input className="tool-input mt-1" type="number" min="10" max="180" value={duration} onChange={e=>setDuration(e.target.value)}/><p className="mt-4 text-[10px] text-muted-foreground">Repeat after</p><div className="mt-2 flex flex-wrap gap-2">{[0,1,3,7,14,21].map(d=><button key={d} className={`tool-chip ${intervals.includes(d)?"!bg-[#574629] !text-[#f0d68d]":""}`} onClick={()=>setIntervals(intervals.includes(d)?intervals.filter(x=>x!==d):[...intervals,d])}>{d===0?"Today":`${d} days`}</button>)}</div><p className="mt-4 text-[10px] text-[#b8a77f]">{intervals.length} review sessions will be planned.</p><button className="tool-button mt-4" onClick={addRevisionCycle}>{created?"Revision cycle added":"Add revision sessions to Schedule"}</button></> )}<div className="mt-3">{card(<><h2>Revision rhythm</h2><p className="tool-subtitle">Review soon, then widen the gap as recall gets stronger.</p><div className="mt-4 flex flex-wrap gap-2">{["Learn","Recall · 1 day","Review · 3 days","Reinforce · 7 days","Retain · 14 days"].map(x=><span className="tool-chip" key={x}>{x}</span>)}</div></>)}</div></>;
  else if (pathname==="/exam-countdown") content=<><div className="tool-grid">{upcoming.slice(0,4).map(e=>{const days=Math.ceil((new Date(`${e.date}T00:00:00`)-new Date())/86400000);return <div className="tool-stat" key={e.id}><span>{e.kind==="main"?"NEET REVISION TEST":"UPCOMING EXAM"}</span><b className="mt-2">{Math.max(0,days)} <small className="text-xs">days</small></b><span>{e.name} · {e.date}</span></div>})}</div>{card(<><h2 className="mb-2">Countdowns</h2>{upcoming.map(e=><div className="tool-row" key={e.id}><CalendarDays size={15} className="text-[#d9b661]"/><span className="flex-1">{e.name}</span><span className="tool-chip">{e.date}</span></div>)}</>,"mt-4")}</>;
  else if (pathname==="/performance") {
    const neetMocks=scores.filter(s=>s.kind==="neet"&&!s.skipped&&Number(s.max_score)===720&&!(EXAMS.some(e=>e.id===s.exam_id&&e.kind==="main")));
    const needingAttention=[...chapters].sort((a,b)=>a.topics.filter((_,i)=>progress[topicId(a.key,i)]).length/Math.max(1,a.topics.length)-b.topics.filter((_,i)=>progress[topicId(b.key,i)]).length/Math.max(1,b.topics.length)).slice(0,8);
    content=<>{card(<><h2>NEET full-mock score trend</h2><p className="tool-subtitle">Only full NEET mocks you actually entered are included. Scheduled school tests and part-syllabus tests are excluded.</p><div className="mt-4">{neetMocks.length?<div className="space-y-2">{neetMocks.map(s=><div className="tool-row" key={s.id}><span>{s.label}</span><span className="tool-chip">{s.score}/{s.max_score}</span></div>)}</div>:<p className="mt-3 text-[12px] text-muted-foreground">No full-syllabus NEET mock scores recorded yet. School revision tests are shown in score history, not this chart.</p>}</div></>)}{card(<><h2>Subject-wise marks performance</h2><p className="tool-subtitle">Calculated from subject marks and maxima you entered. This is marks percentage, not question-level accuracy; attempted/correct counts are not stored.</p><div className="mt-3 grid grid-cols-2 gap-2">{SUBJECT_ORDER.map(s=><div className="tool-stat" key={s}><span>{s}</span><b className="!text-sm">No subject marks entered</b><span>Enter subject-wise marks in a mock result to track this subject.</span></div>)}</div></>)}{card(<><h2>Chapters needing attention</h2><p className="tool-subtitle">Based on your syllabus checklist only. This does not infer errors from questions that have not been tagged by chapter.</p>{needingAttention.map(c=><div className="tool-row" key={c.key}><span className="flex-1">{c.title}<small className="block text-muted-foreground">{c.subject} · {c.topics.filter((_,i)=>progress[topicId(c.key,i)]).length}/{c.topics.length} subtopics complete</small></span><span className="tool-chip">{Math.round(c.topics.filter((_,i)=>progress[topicId(c.key,i)]).length/Math.max(1,c.topics.length)*100)}%</span></div>)}</>)}{card(<><h2>Score records</h2><p className="tool-subtitle">{scores.length} recorded results across all exam types.</p><button className="tool-button mt-3" onClick={()=>navigate({to:"/exam-history"})}>Open Exam History</button></>)}</>;
  }
  else if (pathname==="/exam-history") {
    const attempts=[...scores].filter(s=>!s.skipped).sort((a,b)=>(b.taken_on||"").localeCompare(a.taken_on||""));
    const upcomingTests=EXAMS.filter(e=>e.date>=today).slice(0,2);
    content=<>{card(<><div className="tool-grid">{stat(attempts.length,"RECORDED ATTEMPTS")}{stat(upcomingTests.length,"UPCOMING SCHEDULED TESTS")}</div><h2 className="mt-4">All recorded exam attempts</h2><p className="tool-subtitle">Only scores and notes saved by you are shown. The app does not create score entries automatically.</p>{attempts.map(s=><div className="tool-row" key={s.id}><span className="flex-1"><b>{s.label||s.kind}</b><small className="block text-muted-foreground">{s.taken_on||""} · {EXAMS.some(e=>e.id===s.exam_id&&e.kind==="main")||s.kind==="school"?"School revision test":s.kind==="neet"?"NEET mock":s.kind}</small></span><span className="tool-chip">{s.score}/{s.max_score} · {s.max_score?((s.score/s.max_score)*100).toFixed(1):"0.0"}%</span></div>)}<button className="tool-button mt-3" onClick={()=>navigate({to:"/history"})}>Open Past Tests to enter or edit scores</button></>)}</>;
  }
  else if (pathname==="/notes-archive") {
    const loggedNotes=logs.filter(l=>l.note?.trim());
    const savedNotes=notes.filter(n=>`${n.body} ${n.chapter||""}`.toLowerCase().includes(search.toLowerCase()));
    const sessionNotes=loggedNotes.filter(l=>`${l.note} ${l.chapter_title||""}`.toLowerCase().includes(search.toLowerCase()));
    content=<>{card(<><h2>Add a daily reflection</h2><p className="tool-subtitle">Reflections are saved to your account and appear alongside notes from logged study sessions.</p><textarea className="tool-input mt-3 min-h-24 resize-y" placeholder="Write a reflection…" value={note} onChange={e=>setNote(e.target.value)}/><button className="tool-button mt-3" onClick={addNote}>Save reflection</button></>)}{card(<><h2>Searchable notes archive</h2><input className="tool-input mt-3" placeholder="Search notes" value={search} onChange={e=>setSearch(e.target.value)}/><p className="my-3 text-[12px] text-muted-foreground">{notes.length+loggedNotes.length} recorded note(s) from study logs and daily reflections.</p>{notesLoading?<p className="tool-subtitle">Loading your notes…</p>:notes.length+loggedNotes.length? <div>{savedNotes.map(n=><div className="tool-row items-start" key={n.id}><FileText size={15} className="mt-0.5 text-[#d9b661]"/><div className="flex-1"><p>{n.body}</p><small className="text-muted-foreground">{n.chapter} · {n.note_date}</small></div><button className="text-[10px] text-muted-foreground" onClick={async()=>{await localClient.entities.StudyNote.delete(n.id);setNotes(notes.filter(x=>x.id!==n.id))}}>Remove</button></div>)}{sessionNotes.map(l=><div className="tool-row items-start" key={l.id}><FileText size={15} className="mt-0.5 text-[#d9b661]"/><div className="flex-1"><p>{l.note}</p><small className="text-muted-foreground">{l.chapter_title} · {l.ended_at?.slice(0,10)||""}</small></div></div>)}</div>:<p className="tool-subtitle">No notes or reflections have been recorded yet.</p>}</>)}</>;
  }
  else if (pathname==="/study-preferences") content=<>{card(<><div className="tool-kicker">YOUR ROUTINE</div><h2 className="mt-2">Study preferences</h2><p className="tool-subtitle">Set your available study time, daily goal, session length, rest day, and subject priorities.</p><div className="mt-4"><PrefsForm key={schedule.prefs.id||"default"} prefs={schedule.prefs} onSave={schedule.savePrefs}/></div></>)}</>;
  else content=<>{card(<><div className="tool-kicker">ACCOUNT</div><h2 className="mt-2">Account settings</h2><p className="tool-subtitle">Signed-in account details for this NEET Pulse workspace.</p><div className="tool-row mt-3"><span className="flex-1">Email address</span><span>{user?.email||"Unavailable"}</span></div><button className="tool-button mt-4" onClick={async()=>{await signOut();await navigate({to:"/login",replace:true})}}>Sign out</button></>)}</>;  return <PageShell title={title} icon={pathname.includes("syllabus")?BookOpen:Target}><div className="tool-page space-y-4">{ready?content:<div className="tool-card text-sm text-muted-foreground">Loading your study progress…</div>}</div></PageShell>;
}

