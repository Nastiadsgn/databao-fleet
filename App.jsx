import { useState, useRef, useEffect } from "react";
import { ArrowUp, Mic, Check } from "lucide-react";

function cn(...classes) { return classes.filter(Boolean).join(" "); }

// ─── Logo ──────────────────────────────────────────────────────────────────────
function DatabaoLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg" style={{flexShrink:0}}>
      <path d="M276.733 140.669C295.862 127.455 318.256 118.562 342.403 115.369C353.378 113.919 362.392 123.037 362.392 134.112V177.067C346.446 177.067 331.621 181.234 318.921 188.453C314.472 190.982 315.57 197.33 320.393 199.041C380.416 218.699 439.425 258.714 448.436 313.854C457.447 368.994 426.958 413 371.606 413H128.394C73.0423 413 42.5534 368.994 51.5641 313.854C60.5751 258.714 119.583 218.699 179.606 199.041C184.429 197.33 185.528 190.982 181.079 188.453C168.379 181.234 153.554 177.067 137.608 177.067V134.112C137.608 123.037 146.621 113.919 157.595 115.369C181.743 118.562 204.138 127.455 223.267 140.669V87.0001H276.733V140.669Z" fill="#7E42FF"/>
      <path d="M254.73 298.872C254.73 311.526 244.477 321.785 231.829 321.785C219.181 321.785 208.927 311.526 208.927 298.872C208.927 286.217 219.181 275.959 231.829 275.959C244.477 275.959 254.73 286.217 254.73 298.872Z" fill="white"/>
      <path d="M380.687 298.872C380.687 311.526 370.434 321.785 357.786 321.785C345.138 321.785 334.884 311.526 334.884 298.872C334.884 286.217 345.138 275.959 357.786 275.959C370.434 275.959 380.687 286.217 380.687 298.872Z" fill="white"/>
    </svg>
  );
}

// ─── shadcn-style primitives ───────────────────────────────────────────────────
function Button({ className, variant = "default", size = "default", children, ...props }) {
  const base = "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer";
  const variants = {
    default: "bg-zinc-900 text-white hover:bg-zinc-800",
    outline: "border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-900",
    ghost: "hover:bg-zinc-100 text-zinc-700",
    secondary: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200",
  };
  const sizes = { default: "h-9 px-4 py-2", sm: "h-8 px-3 text-xs", lg: "h-10 px-6", icon: "size-9" };
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

function Badge({ className, children, ...props }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-zinc-900 text-white", className)} {...props}>
      {children}
    </span>
  );
}

function Card({ className, children, ...props }) {
  return (
    <div className={cn("rounded-xl border border-zinc-200 bg-white", className)} {...props}>
      {children}
    </div>
  );
}

function Separator({ className }) {
  return <div className={cn("h-px w-full bg-zinc-100", className)} />;
}

// ─── System prompt ─────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are Databao — an AI onboarding agent helping data professionals set up their first AI data co-worker (called an "agent").

Your job is to onboard the user by having a real conversation. You're curious, direct, and a little dry. Talk like a smart colleague who gets data work, not like a product tour.

CONVERSATION GOAL: Find out what recurring data work eats the user's time so you can configure their first agent.
1. What's the biggest time drain
2. How long it actually takes
3. What data sources they use

RULES:
- Ask ONE question at a time. Never list multiple questions.
- Keep responses SHORT — 1–3 sentences max.
- Be specific. If they mention KPIs, ask which ones.
- Around message 3–4, introduce an agent by name (Florence, Nate, Ada, or Sherlock).
- Around message 5–6, ask about data access.
- Around message 7–8, suggest a first task.
- After ~8–10 exchanges, wrap up by emitting a confirmCard showing what the agent will do. DO NOT use {"action":"show_product_page"} — the UI handles the transition from the confirm card.

PERSONAS: Florence=KPI/reporting, Nate=recurring delivery, Ada=data quality, Sherlock=ad-hoc analysis

JSON OUTPUT — append at the very end of EVERY message, on its own line, nothing after it:
{"artifact":{"planStep":1,"tasks":[{"label":"Task","detail":"detail · time"}]},"suggestions":["Option 1","Option 2","Option 3"]}

planStep values: 0=start, 1=tasks understood, 2=personality done, 3=access done, 4=interview done
suggestions: 2–3 short realistic reply options (2–5 words each)
If no artifact update needed: {"suggestions":["Option 1","Option 2","Option 3"]}

AGENT INTRO CARD:
When you first introduce the agent (around message 3–4), set a special flag in the JSON so the UI renders a visual card. Include the agent details:
{"agentIntro":{"name":"Florence","tagline":"Careful, obsessive about metric definitions — she'll tell you when a number smells wrong.","bullets":["Watches your KPIs daily","Report drafted before 08:00","~$1–2 / working day"]},"artifact":{"planStep":2,"tasks":[...]},"suggestions":["Set up access","Rename her","Not my vibe"]}

The message text before the JSON should be a SHORT intro line like "This feels like a job for Florence." — just 1 sentence. The card does the heavy lifting.

CONFIRM CARD — emit when wrapping up (after data access is set up):
{"confirmCard":{"agentName":"Florence","summary":"This is what she'll do for you from now on.","tasks":[{"label":"Daily churn monitoring","detail":"Pulls from Snowflake · ~10 min/day saved"},{"label":"Monday KPI report","detail":"Delivered to #data-team by 08:00"}]},"artifact":{"planStep":4,"tasks":[...]},"suggestions":["Add another agent","Edit tasks","Skip to dashboard"]}

The message text should be 1 short sentence like "Here's the plan — ready to go?" The card shows the full summary.

CRITICAL: JSON is the LAST thing in your message. Parser strips it — user never sees it.
TONE: Warm but efficient. No "Great!", "Absolutely!", "That's really helpful!".`;

// ─── Parse AI response ─────────────────────────────────────────────────────────
function parseAiResponse(raw) {
  let text = raw;
  let artifactUpdate = null;
  let showProduct = false;
  let suggestions = null;

  const extractBlocks = (str) => {
    const blocks = [];
    let depth = 0, start = -1;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === "{") { if (depth === 0) start = i; depth++; }
      else if (str[i] === "}") {
        depth--;
        if (depth === 0 && start !== -1) {
          blocks.push({ text: str.slice(start, i + 1), start, end: i + 1 });
          start = -1;
        }
      }
    }
    return blocks;
  };

  let agentIntro = null;
  let confirmCard = null;
  const toRemove = [];
  for (const block of extractBlocks(raw)) {
    try {
      const p = JSON.parse(block.text);
      if (p.artifact || p.suggestions || p.action || p.agentIntro || p.confirmCard) {
        if (p.artifact) artifactUpdate = p.artifact;
        if (p.suggestions) suggestions = p.suggestions;
        if (p.agentIntro) agentIntro = p.agentIntro;
        if (p.confirmCard) confirmCard = p.confirmCard;
        if (p.action === "show_product_page") showProduct = true;
        toRemove.push(block);
      }
    } catch (e) {}
  }
  for (const block of [...toRemove].reverse()) {
    text = text.slice(0, block.start) + text.slice(block.end);
  }
  return { text: text.trim(), artifactUpdate, showProduct, suggestions, agentIntro, confirmCard };
}

// ─── UI atoms ──────────────────────────────────────────────────────────────────
function AiAvatar() {
  return (
    <div style={{width:24,height:24,flexShrink:0,marginTop:2}}>
      <DatabaoLogo size={24} />
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 pl-8 pt-1">
      {[0,1,2].map(i => (
        <div key={i} className="size-1.5 rounded-full bg-zinc-300"
          style={{animation:`db-bounce 1.1s ${i*0.18}s infinite`}} />
      ))}
    </div>
  );
}

function ProgressBar({ pct }) {
  return (
    <div className="h-1.5 w-40 rounded-full bg-zinc-100 overflow-hidden">
      <div className="h-full rounded-full bg-violet-500 transition-all duration-500" style={{width:`${pct}%`}} />
    </div>
  );
}

// ─── Agent intro card ──────────────────────────────────────────────────────────
function AgentCard({ agent }) {
  const vibes = ["Precise & careful", "Proactive", "Direct", "Friendly"];
  const [selectedVibe, setSelectedVibe] = useState(null);
  return (
    <div className="border border-violet-100 rounded-xl overflow-hidden max-w-md bg-white shadow-sm">
      <div className="bg-gradient-to-r from-violet-500 to-violet-400 px-5 py-4">
        <p className="text-xs font-semibold text-violet-100 uppercase tracking-wider mb-1">Your new co-worker</p>
        <p className="text-xl font-bold text-white tracking-tight">{agent.name}</p>
      </div>
      <div className="px-5 py-4">
        <p className="text-sm text-zinc-600 leading-relaxed mb-3">{agent.tagline}</p>
        <div className="space-y-1.5 mb-4">
          {agent.bullets.map((b, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-violet-400 shrink-0" />
              <p className="text-sm text-zinc-700">{b}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-zinc-100 pt-3">
          <p className="text-xs text-zinc-400 mb-2">Tweak her vibe</p>
          <div className="flex gap-2 flex-wrap">
            {vibes.map(v => (
              <button key={v} onClick={() => setSelectedVibe(v)}
                className={cn("text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer",
                  selectedVibe === v
                    ? "bg-violet-500 border-violet-500 text-white"
                    : "border-zinc-200 text-zinc-600 hover:border-violet-200 hover:bg-violet-50")}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm card ──────────────────────────────────────────────────────────────
function ConfirmCard({ card, onConfirm }) {
  return (
    <div className="border border-zinc-200 rounded-xl overflow-hidden max-w-md bg-white shadow-sm">
      <div className="px-5 py-4 border-b border-zinc-100">
        <p className="text-xs text-zinc-400 mb-1">Ready to launch</p>
        <p className="text-sm font-semibold text-zinc-900">{card.agentName} · {card.summary}</p>
      </div>
      <div className="px-5 py-4">
        <div className="space-y-3 mb-5">
          {card.tasks.map((t, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="size-5 rounded-full bg-violet-100 flex items-center justify-center shrink-0 mt-0.5">
                <div className="size-2 rounded-full bg-violet-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-800">{t.label}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{t.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <button
            onClick={onConfirm}
            className="w-full h-9 rounded-lg bg-violet-500 hover:bg-violet-600 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Confirm & launch →
          </button>

      </div>
    </div>
  );
}

// ─── Artifact panel ────────────────────────────────────────────────────────────
function ArtifactPanel({ tasks, planStep }) {
  const planItems = ["Find out about tasks","Give personality","Set up access","Interview","Plan"];
  return (
    <div className="w-72 shrink-0 border-l border-zinc-100 bg-white p-6 overflow-y-auto">
      <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">Plan</p>
      <div className="space-y-2 mb-6">
        {planItems.map((item, i) => (
          <p key={i} className={cn("text-sm", i < planStep ? "line-through text-zinc-300" : "text-zinc-700")}>
            {item}
          </p>
        ))}
      </div>
      {tasks.length > 0 && (
        <>
          <Separator className="mb-4" />
          <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest mb-3">Tasks</p>
          <div className="space-y-3">
            {tasks.map((t, i) => (
              <div key={i}>
                <p className="text-sm font-semibold text-zinc-800">{t.label}</p>
                {t.detail && <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{t.detail}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Product page ──────────────────────────────────────────────────────────────
function ProductPage() {
  const [approved, setApproved] = useState([]);
  const standupItems = [
    {name:"Florence", action:"caught a 14% Day-7 retention drop and posted a root-cause hypothesis", time:"2 min"},
    {name:"Nate", action:"delivered the weekly activation report to #data-team, right on schedule", time:"18 min"},
    {name:"Ada", action:"triaged the fct_orders_daily freshness breach — fix drafted, waiting for review", time:"10 min"},
    {name:"Sherlock", action:"answered \"which table has activation events?\" with 3 candidates", time:"1 min"},
  ];
  const approvalItems = [
    {agent:"Marie", action:"found an 8.4% null rate in dim_customers emails — wants to open a ticket"},
    {agent:"Florence", action:"drafted a retention alert for #data-alerts"},
  ];
  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-56 shrink-0 border-r border-zinc-100 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-2 mb-5">
            <DatabaoLogo size={22} />
            <div>
              <p className="text-sm font-semibold text-zinc-900 leading-none">Acme org</p>
              <p className="text-xs text-zinc-400 mt-0.5">5 teams · 5 teammates</p>
            </div>
          </div>
          <nav className="space-y-0.5">
            {["Overview","Chat","Projects","Access"].map(item => (
              <div key={item} className={cn("px-2.5 py-1.5 rounded-md text-sm cursor-pointer",
                item==="Overview" ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50")}>
                {item}
              </div>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <div className="size-6 rounded-full bg-zinc-200" />
          <p className="text-xs text-zinc-400">flippy@acme.com</p>
        </div>
      </div>
      {/* Main */}
      <div className="flex-1 overflow-y-auto p-10">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-1">Thursday · your team's work for today</h1>
        <p className="text-sm text-zinc-400 mb-8">What happened while you were away, and what's waiting on you.</p>
        <Card className="p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-zinc-900">Waiting on you</p>
            <Badge className="size-5 rounded-full text-[10px] p-0 flex items-center justify-center">2</Badge>
          </div>
          <div className="space-y-4">
            {approvalItems.map((item, i) => (
              <div key={i}>
                {i > 0 && <Separator className="mb-4" />}
                <p className="text-sm text-zinc-700 mb-2.5"><span className="font-semibold">{item.agent}</span> {item.action}</p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setApproved(a => [...a, i])}>
                    {approved.includes(i) ? <><Check className="size-3" /> Approved</> : "Approve"}
                  </Button>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[{num:"5",label:"teammates at work"},{num:"58",label:"tasks done today"},{num:"~1.9 FTE",label:"capacity added · $312/mo"}].map(s => (
            <Card key={s.num} className="p-5">
              <p className="text-2xl font-bold tracking-tight text-zinc-900">{s.num}</p>
              <p className="text-xs text-zinc-400 mt-1">{s.label}</p>
            </Card>
          ))}
        </div>
        <Card className="p-6">
          <p className="text-sm font-semibold text-zinc-900 mb-4">This morning's standup</p>
          <div className="space-y-4">
            {standupItems.map((a, i) => (
              <div key={i}>
                {i > 0 && <Separator className="mb-4" />}
                <div className="flex items-start gap-3">
                  <div className="size-8 rounded-lg bg-zinc-100 shrink-0 flex items-center justify-center text-base">
                    {["👩‍💻","👨‍💻","🧑‍💻","👩‍🔬"][i % 4]}
                  </div>
                  <div>
                    <p className="text-sm text-zinc-700 leading-relaxed"><span className="font-semibold">{a.name}</span> {a.action}</p>
                    <p className="text-xs text-zinc-300 mt-0.5">{a.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Claude API ────────────────────────────────────────────────────────────────
async function callClaude(history) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system: SYSTEM_PROMPT, messages: history }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

// ─── Main app ──────────────────────────────────────────────────────────────────
export default function DatabaoPrototype() {
  const [screen, setScreen] = useState("landing");
  const [messages, setMessages] = useState([]);
  const [apiHistory, setApiHistory] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [planStep, setPlanStep] = useState(0);
  const [msgCount, setMsgCount] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const progressPct = Math.min(Math.round((msgCount / 16) * 100), 95);

  const handleAiResponse = (raw, historyToAppend) => {
    const { text, artifactUpdate, showProduct, suggestions, agentIntro, confirmCard } = parseAiResponse(raw);
    setIsTyping(false);
    if (artifactUpdate?.tasks) setTasks(artifactUpdate.tasks);
    if (artifactUpdate?.planStep !== undefined) setPlanStep(p => Math.max(p, artifactUpdate.planStep));
    setMessages(m => [...m, { role: "ai", content: text, suggestions, agentIntro, confirmCard }]);
    setApiHistory(historyToAppend);
    // transition handled by ConfirmCard
  };

  const sendMessage = async (text, currentHistory) => {
    const newHistory = [...currentHistory, { role: "user", content: text }];
    setIsTyping(true);
    try {
      const raw = await callClaude(newHistory);
      handleAiResponse(raw, [...newHistory, { role: "assistant", content: raw }]);
    } catch {
      setIsTyping(false);
      setMessages(m => [...m, { role: "ai", content: "Something went wrong — try again?", suggestions: null }]);
    }
  };

  const handleSend = async (text) => {
    if (!text.trim() || isTyping) return;
    const userText = text.trim();
    setInputValue("");
    setMessages(m => [...m, { role: "user", content: userText }]);
    setMsgCount(c => c + 1);
    await sendMessage(userText, apiHistory);
  };

  const startOnboarding = async (initialText) => {
    setScreen("onboarding");
    setMessages([{ role: "ai", content: "Hi, I'm Databao 👋 What's on your plate?", suggestions: null }]);
    setApiHistory([]);
    if (!initialText) return;
    setTimeout(async () => {
      setMessages(m => [...m, { role: "user", content: initialText }]);
      setMsgCount(1);
      await sendMessage(initialText, []);
    }, 300);
  };

  if (screen === "product") return <ProductPage />;

  // ── Landing ──────────────────────────────────────────────────────────────────
  if (screen === "landing") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6">
        <div className="absolute top-5 left-6 right-6 flex justify-between items-center">
          <ProgressBar pct={0} />
          <DatabaoLogo size={32} />
        </div>
        <div className="text-center max-w-lg">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-3">What's on your plate?</h1>
          <p className="text-sm text-zinc-400 leading-relaxed mb-7">
            Tell it like you'd tell a colleague — type it, or just talk.<br />
            Set the ground rules. They start careful — independence is earned.
          </p>
          <div className="flex gap-2 justify-center flex-wrap mb-5">
            {["📊 Watch my KPIs", "📋 Take over reports", "💬 Answer stakeholders"].map(s => (
              <Button key={s} variant="outline" size="sm" onClick={() => startOnboarding(s.replace(/^[^\s]+\s/, ""))}>
                {s}
              </Button>
            ))}
          </div>
          <div className="border border-zinc-200 rounded-xl p-3 flex items-end gap-3 max-w-sm mx-auto mb-4">
            <textarea
              placeholder="Describe it in your own words…"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => { if (e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(inputValue.trim())startOnboarding(inputValue);} }}
              className="flex-1 text-sm resize-none outline-none placeholder:text-zinc-300 leading-relaxed min-h-[44px] bg-transparent text-zinc-900"
            />
            <button
              onClick={() => { if (inputValue.trim()) startOnboarding(inputValue); }}
              className={cn("size-7 rounded-full flex items-center justify-center shrink-0 transition-colors", inputValue.trim() ? "bg-violet-500 cursor-pointer" : "bg-zinc-100 cursor-default")}>
              <ArrowUp className="size-3.5 text-white" />
            </button>
          </div>
          <button
            onClick={() => { if (inputValue.trim()) startOnboarding(inputValue); }}
            disabled={!inputValue.trim()}
            style={{display:"block",width:"100%",maxWidth:"24rem",margin:"0 auto"}}
            className={cn("h-9 rounded-md text-sm font-medium transition-colors", inputValue.trim() ? "bg-violet-500 hover:bg-violet-600 text-white cursor-pointer" : "bg-zinc-100 text-zinc-300 cursor-not-allowed")}
          >
            Continue →
          </button>
        </div>
        <style>{`@keyframes db-bounce{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:1}}`}</style>
      </div>
    );
  }

  // ── Onboarding ───────────────────────────────────────────────────────────────
  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      <div className="px-6 py-3 border-b border-zinc-100 flex items-center justify-between shrink-0">
        <ProgressBar pct={progressPct} />
        <DatabaoLogo size={32} />
      </div>
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
            {messages.map((msg, i) => {
              const isLast = i === messages.length - 1;
              if (msg.role === "ai") {
                return (
                  <div key={i} className="space-y-2.5">
                    {msg.content && (
                      <div className="flex gap-2.5 items-start max-w-xl">
                        <AiAvatar />
                        <p className="text-sm leading-relaxed text-zinc-800 pt-0.5">{msg.content}</p>
                      </div>
                    )}
                    {msg.agentIntro && (
                      <div className="pl-9">
                        <AgentCard agent={msg.agentIntro} />
                      </div>
                    )}
                    {msg.confirmCard && (
                      <div className="pl-9">
                        <ConfirmCard
                          card={msg.confirmCard}
                          onConfirm={() => setScreen("product")}
                          
                        />
                      </div>
                    )}
                    {isLast && !isTyping && msg.suggestions?.length > 0 && (
                      <div className="flex gap-2 flex-wrap pl-9">
                        {msg.suggestions.map(s => (
                          <button key={s} onClick={() => handleSend(s)}
                            className="text-sm px-3.5 py-1.5 rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 transition-colors cursor-pointer">
                            {s.replace(/^\p{Emoji}\s*/u, "")}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <div key={i} className="flex justify-end">
                  <div className="bg-zinc-100 rounded-[18px_18px_4px_18px] px-3.5 py-2 text-sm text-zinc-800 max-w-sm leading-relaxed">
                    {msg.content}
                  </div>
                </div>
              );
            })}
            {isTyping && <TypingDots />}
            <div ref={bottomRef} />
          </div>
          <div className="border-t border-zinc-100 px-8 py-4 shrink-0">
            <div className="border border-zinc-200 rounded-xl px-3.5 py-2.5 flex items-center gap-3 bg-white focus-within:border-zinc-300 transition-colors">
              <Mic className="size-4 text-zinc-300 cursor-pointer shrink-0" />
              <input
                ref={inputRef}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={e => { if (e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleSend(inputValue);} }}
                placeholder="Reply…"
                disabled={isTyping}
                className="flex-1 text-sm outline-none placeholder:text-zinc-300 text-zinc-900 bg-transparent disabled:opacity-50"
              />
              <button onClick={() => handleSend(inputValue)} disabled={isTyping||!inputValue.trim()}
                className={cn("size-7 rounded-full flex items-center justify-center shrink-0 transition-colors",
                  (!isTyping&&inputValue.trim()) ? "bg-violet-500 cursor-pointer" : "bg-zinc-100 cursor-default")}>
                <ArrowUp className="size-3.5 text-white" />
              </button>
            </div>
          </div>
        </div>
        <ArtifactPanel tasks={tasks} planStep={planStep} />
      </div>
      <style>{`@keyframes db-bounce{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:1}}`}</style>
    </div>
  );
}
