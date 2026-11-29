import { useState, useRef, useEffect } from "react";

// ============================================================
// API CONFIGURATION
// All API keys and service endpoints go here.
// To add a new integration, define a new key in this object
// and call it from the relevant service function below.
// ============================================================
const API_CONFIG = {
  // Legal chat goes through our own server route (src/setupProxy.js), which
  // holds ANTHROPIC_API_KEY and the system prompt. Never put the key in
  // REACT_APP_* variables: those are bundled into the browser.
  CHAT: {
    endpoint: "/api/chat",
  },

  // ============================================================
  // ADD ADDITIONAL API INTEGRATIONS BELOW
  // Uncomment and fill in to activate each service.
  // ============================================================

  // eCourts case status lookup (India)
  // ECOURTS: {
  //   endpoint: "https://api.ecourts.gov.in/v1/case-status",
  //   apiKey: "YOUR_ECOURTS_API_KEY",
  // },

  // Legal document generation
  // DOC_GEN: {
  //   endpoint: "https://your-doc-gen-api.com/v1/generate",
  //   apiKey: "YOUR_DOC_GEN_API_KEY",
  // },

  // Lawyer booking / calendar slots
  // BOOKING: {
  //   endpoint: "https://your-booking-api.com/v1/slots",
  //   apiKey: "YOUR_BOOKING_API_KEY",
  // },

  // SMS / WhatsApp notifications (e.g. Twilio, Msg91)
  // NOTIFY: {
  //   endpoint: "https://api.msg91.com/api/v2/sendsms",
  //   apiKey: "YOUR_MSG91_API_KEY",
  // },

  // Payment gateway for consultation fees (Razorpay)
  // PAYMENTS: {
  //   endpoint: "https://api.razorpay.com/v1/orders",
  //   apiKey: "YOUR_RAZORPAY_KEY_ID",
  // },
};

// ============================================================
// SERVICE LAYER
// Add new API functions here as the platform grows.
// ============================================================
const Services = {
  async legalChat(conversationHistory, userMessage) {
    const response = await fetch(API_CONFIG.CHAT.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [...conversationHistory, { role: "user", content: userMessage }],
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.error || `Chat request failed (${response.status} ${response.statusText})`);
    }
    if (typeof data?.text !== "string" || !data.text) {
      throw new Error("Chat server returned an empty response");
    }
    return data.truncated ? `${data.text}\n\n*(Response was cut off — ask me to continue.)*` : data.text;
  },

  // Placeholder: fetch eCourts case status
  // async getCaseStatus(caseNumber, court) { ... },

  // Placeholder: generate legal document draft
  // async generateDocument(type, details) { ... },

  // Placeholder: get available lawyer slots
  // async getLawyerSlots(lawyerId, date) { ... },
};

// ============================================================
// STATIC DATA — Replace with real API/DB calls in production
// ============================================================
const CATEGORIES = [
  { name: "Criminal",      icon: "ti-gavel",         color: "coral",  desc: "IPC offences, Bail, FIR, Trial" },
  { name: "Civil",         icon: "ti-scale",         color: "blue",   desc: "Contracts, Torts, Disputes" },
  { name: "Family",        icon: "ti-users",         color: "pink",   desc: "Divorce, Custody, Maintenance" },
  { name: "Property",      icon: "ti-building",      color: "amber",  desc: "Land, RERA, Title disputes" },
  { name: "Labour",        icon: "ti-briefcase",     color: "green",  desc: "Employment, PF, ESI, Wages" },
  { name: "Consumer",      icon: "ti-shopping-bag",  color: "teal",   desc: "Consumer courts, Deficient services" },
  { name: "Constitutional",icon: "ti-book",          color: "purple", desc: "Fundamental Rights, PIL, Writs" },
  { name: "Corporate",     icon: "ti-building-bank", color: "gray",   desc: "Companies, SEBI, Mergers" },
];

const COLOR = {
  coral:  { bg: "#F6E3DA", text: "#A9583E" },
  blue:   { bg: "#EFE6D6", text: "#6B5A3E" },
  pink:   { bg: "#F3E1DC", text: "#9A4A3F" },
  amber:  { bg: "#F8EAD4", text: "#8A5A1C" },
  green:  { bg: "#E4EFE5", text: "#3E7A4C" },
  teal:   { bg: "#E0F0EC", text: "#2F7A6B" },
  purple: { bg: "#EDE4E1", text: "#6E4A4A" },
  gray:   { bg: "#EFE9DE", text: "#6C6A64" },
};

const LAWYERS = [
  { id:1,  name:"Adv. Priya Sharma",     category:"Criminal",       exp:15, location:"Delhi",     rating:4.9, fee:"₹2,500/hr", specialization:"Murder, Bail, IPC offences",          available:true,  langs:["Hindi","English"] },
  { id:2,  name:"Adv. Rahul Verma",      category:"Criminal",       exp:10, location:"Mumbai",    rating:4.7, fee:"₹2,000/hr", specialization:"White-collar crime, Cybercrime",       available:true,  langs:["Marathi","Hindi","English"] },
  { id:3,  name:"Adv. Sunita Nair",      category:"Civil",          exp:20, location:"Chennai",   rating:4.8, fee:"₹3,000/hr", specialization:"Property disputes, Contracts",         available:false, langs:["Tamil","English"] },
  { id:4,  name:"Adv. Amit Patel",       category:"Civil",          exp:12, location:"Ahmedabad", rating:4.6, fee:"₹1,800/hr", specialization:"Torts, Negligence claims",             available:true,  langs:["Gujarati","Hindi"] },
  { id:5,  name:"Adv. Meera Krishnan",   category:"Family",         exp:18, location:"Bangalore", rating:4.9, fee:"₹2,200/hr", specialization:"Divorce, Custody, Maintenance",       available:true,  langs:["Kannada","Tamil","English"] },
  { id:6,  name:"Adv. Deepak Joshi",     category:"Family",         exp:8,  location:"Pune",      rating:4.5, fee:"₹1,500/hr", specialization:"Adoption, Domestic violence",          available:true,  langs:["Marathi","Hindi"] },
  { id:7,  name:"Adv. Sanjay Mehta",     category:"Property",       exp:22, location:"Delhi",     rating:4.8, fee:"₹3,500/hr", specialization:"Land acquisition, RERA disputes",     available:false, langs:["Hindi","English"] },
  { id:8,  name:"Adv. Lakshmi Rajan",    category:"Property",       exp:14, location:"Hyderabad", rating:4.7, fee:"₹2,800/hr", specialization:"Title disputes, Registration",        available:true,  langs:["Telugu","English"] },
  { id:9,  name:"Adv. Vikram Singh",     category:"Labour",         exp:16, location:"Kolkata",   rating:4.6, fee:"₹1,800/hr", specialization:"Employment disputes, PF/ESI",          available:true,  langs:["Bengali","Hindi"] },
  { id:10, name:"Adv. Anjali Gupta",     category:"Consumer",       exp:9,  location:"Jaipur",    rating:4.7, fee:"₹1,200/hr", specialization:"Consumer forums, E-commerce disputes", available:true,  langs:["Hindi"] },
  { id:11, name:"Adv. S. Raghunathan",   category:"Constitutional", exp:28, location:"Delhi",     rating:5.0, fee:"₹5,000/hr", specialization:"Fundamental Rights, PIL, Writs",       available:false, langs:["Tamil","Hindi","English"] },
  { id:12, name:"Adv. Neha Malhotra",    category:"Corporate",      exp:11, location:"Mumbai",    rating:4.8, fee:"₹4,000/hr", specialization:"Mergers, SEBI compliance, Contracts",  available:true,  langs:["Hindi","English"] },
];

const CONSTITUTION = [
  { article:"Article 14",      title:"Right to Equality",              category:"Fundamental Rights", desc:"Guarantees equality before law and equal protection of laws to all persons within Indian territory." },
  { article:"Article 19",      title:"Right to Freedom",               category:"Fundamental Rights", desc:"Protects six freedoms: speech, assembly, association, movement, residence, and profession." },
  { article:"Article 21",      title:"Right to Life & Personal Liberty",category:"Fundamental Rights", desc:"No person shall be deprived of life or personal liberty except by procedure established by law." },
  { article:"Article 22",      title:"Protection Against Arrest",      category:"Fundamental Rights", desc:"Protects against arbitrary arrest — right to be informed of grounds, right to consult a lawyer, and limits on preventive detention." },
  { article:"Article 32",      title:"Right to Constitutional Remedies",category:"Fundamental Rights", desc:"Guarantees the right to move the Supreme Court for enforcement of Fundamental Rights. Writs: Habeas Corpus, Mandamus, Prohibition, Quo Warranto, Certiorari." },
  { article:"Article 39A",     title:"Free Legal Aid",                 category:"DPSP",               desc:"Directs the State to provide free legal aid to ensure justice is not denied on grounds of economic incapacity." },
  { article:"Article 226",     title:"Power of High Courts to Issue Writs",category:"Judiciary",     desc:"High Courts may issue writs for enforcement of rights or for any other purpose to any person or authority within their jurisdiction." },
  { article:"Section 498A IPC",title:"Cruelty by Husband/Relatives",   category:"Criminal Law",       desc:"Punishes husband or relatives of a husband who subject a woman to cruelty — with up to 3 years imprisonment." },
  { article:"Section 138 NI Act",title:"Dishonour of Cheque",          category:"Civil/Commercial",   desc:"Makes dishonour of cheque for insufficiency of funds a criminal offence, punishable with up to 2 years or fine up to twice the amount." },
  { article:"Consumer Protection Act 2019",title:"Consumer Rights",    category:"Consumer Law",       desc:"Establishes Consumer Disputes Redressal Commissions at district, state, and national levels. Covers e-commerce and product liability." },
];

const WELCOME = "Namaste! 🙏 I am LEGALEASE AI — your legal assistant specializing in Indian law and the Constitution of India.\n\nTell me about your legal situation in detail and I will:\n• Analyze your case under Indian law\n• Reference relevant Constitutional articles and Acts\n• Identify your case category\n• Recommend next steps and the right type of lawyer\n\n*This is for informational purposes only and does not constitute legal advice. Always consult a qualified advocate.*";

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function LegalEase() {
  const [tab, setTab]                     = useState("home");
  const [messages, setMessages]           = useState([{ role:"assistant", content:WELCOME, ts:new Date() }]);
  const [input, setInput]                 = useState("");
  const [loading, setLoading]             = useState(false);
  const [suggestedCat, setSuggestedCat]   = useState(null);
  const [filterCat, setFilterCat]         = useState("All");
  const [expandedConst, setExpandedConst] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setMessages(p => [...p, { role:"user", content:text, ts:new Date() }]);
    setInput("");
    setLoading(true);
    try {
      const history = messages.slice(1).filter(m => !m.error).map(m => ({ role: m.role, content: m.content }));
      const aiText = await Services.legalChat(history, text);
      const match = CATEGORIES.find(c => aiText.toLowerCase().includes(c.name.toLowerCase()));
      if (match) setSuggestedCat(match.name);
      setMessages(p => [...p, { role: "assistant", content: aiText, ts: new Date() }]);
    } catch (error) {
      console.error("AI chat failed:", error);
      const message = error?.message || "I'm having trouble connecting right now. Please try again shortly.";
      // Drop the unanswered user turn so the next request still alternates user/assistant.
      setMessages(p => [...p.slice(0, -1), { role: "user", content: text, ts: new Date(), error: true }, { role: "assistant", content: `AI connection failed: ${message}`, ts: new Date(), error: true }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const filteredLawyers = filterCat === "All" ? LAWYERS : LAWYERS.filter(l => l.category === filterCat);

  const initials = (name) => {
    const p = name.replace("Adv. ","").split(" ");
    return (p[0][0] + (p[1]?.[0] ?? "")).toUpperCase();
  };

  const catFor = (name) => CATEGORIES.find(c => c.name === name);

  const formatMsg = (content) => {
    return content.split("\n").map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**")) {
        return <p key={i} style={{ fontWeight:500, color:"var(--color-text-primary)", margin:"12px 0 2px", fontSize:15 }}>{line.slice(2,-2)}</p>;
      }
      if (line.startsWith("**") && line.includes("**")) {
        const endIdx = line.indexOf("**", 2);
        const bold = line.slice(2, endIdx);
        const rest = line.slice(endIdx + 2);
        return <p key={i} style={{ margin:"8px 0 2px", fontSize:15, color:"var(--color-text-primary)" }}><strong style={{fontWeight:500}}>{bold}</strong>{rest}</p>;
      }
      if (line.startsWith("•") || line.match(/^\d+\./)) {
        return <p key={i} style={{ margin:"2px 0", fontSize:15, color:"var(--color-text-body)", paddingLeft:8 }}>{line}</p>;
      }
      if (!line.trim()) return <div key={i} style={{height:4}} />;
      return <p key={i} style={{ margin:"2px 0", fontSize:15, lineHeight:1.6, color:"var(--color-text-primary)" }}>{line}</p>;
    });
  };

  return (
    <div style={{ fontFamily:"var(--font-sans)", display:"flex", flexDirection:"column", minHeight:"100vh", background:"var(--color-background-primary)" }}>

      {/* ── HEADER ── */}
      <header style={{ background:"var(--color-background-primary)", borderBottom:"1px solid var(--color-border-tertiary)", padding:"12px 24px", minHeight:40, display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:"var(--border-radius-md)", background:"var(--color-primary)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <i className="ti ti-gavel" style={{ fontSize:16, color:"var(--color-on-primary)" }} aria-hidden="true" />
          </div>
          <div>
            <div style={{ fontFamily:"var(--font-serif)", fontSize:22, fontWeight:600, lineHeight:1, letterSpacing:"-0.01em", color:"var(--color-text-primary)" }}>
              Legal<span style={{ color:"var(--color-primary)" }}>Ease</span>
            </div>
            <div style={{ fontSize:12, fontWeight:500, color:"var(--color-text-tertiary)", marginTop:3 }}>Indian Legal Platform</div>
          </div>
        </div>

        <nav style={{ display:"flex", gap:2 }}>
          {[
            ["home",         "ti-home",           "Home"],
            ["chat",         "ti-message-circle", "Legal Chat"],
            ["lawyers",      "ti-users",          "Lawyers"],
            ["constitution", "ti-book",           "Constitution"],
          ].map(([t, icon, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{ padding:"8px 14px", border:"none", borderRadius:"var(--border-radius-md)", background: tab===t ? "var(--color-background-secondary)" : "transparent", color: tab===t ? "var(--color-text-primary)" : "var(--color-text-secondary)", fontSize:14, cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
              <i className={`ti ${icon}`} style={{ fontSize:15 }} aria-hidden="true" />
              <span style={{ display:"inline" }}>{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:13, fontWeight:500, color:"var(--color-text-secondary)" }}>
          <span style={{ width:7, height:7, borderRadius:"50%", background:"var(--color-accent-teal)", display:"inline-block" }} />
          AI Online
        </div>
      </header>

      {/* ── CONTENT ── */}
      <div style={{ flex:1, overflow:"auto" }}>

        {/* ────────────── HOME ────────────── */}
        {tab === "home" && (
          <div style={{ maxWidth:880, margin:"0 auto", padding:"72px 16px 96px" }}>

            <div style={{ textAlign:"center", marginBottom:64 }}>
              <div style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"4px 12px", background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-pill)", fontSize:13, fontWeight:500, color:"var(--color-text-primary)", marginBottom:24 }}>
                <i className="ti ti-map-pin" style={{ fontSize:13 }} aria-hidden="true" />
                Powered by Indian Constitution & Law
              </div>
              <h1 style={{ fontSize:"clamp(40px, 8vw, 68px)", margin:"0 0 20px", lineHeight:1.02, letterSpacing:"-0.02em" }}>
                Your Legal Rights,<br />
                <span style={{ color:"var(--color-primary)" }}>Understood.</span>
              </h1>
              <p style={{ fontSize:17, color:"var(--color-text-body)", maxWidth:520, margin:"0 auto 32px", lineHeight:1.55 }}>
                AI-powered legal guidance grounded in the Constitution of India.
                Understand your rights, get case analysis, and find the right lawyer.
              </p>
              <button className="le-btn-primary" onClick={() => setTab("chat")} style={{ padding:"12px 20px", minHeight:40, background:"var(--color-primary)", color:"var(--color-on-primary)", border:"none", borderRadius:"var(--border-radius-md)", fontSize:14, cursor:"pointer" }}>
                Describe Your Problem ↗
              </button>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))", gap:12, marginBottom:48 }}>
              {CATEGORIES.map(cat => (
                <div key={cat.name} onClick={() => { setTab("lawyers"); setFilterCat(cat.name); }} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTab("lawyers"); setFilterCat(cat.name); } }} style={{ padding:20, background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-lg)", cursor:"pointer" }}>
                  <div style={{ width:36, height:36, borderRadius:"var(--border-radius-md)", background:COLOR[cat.color].bg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
                    <i className={`ti ${cat.icon}`} style={{ fontSize:18, color:COLOR[cat.color].text }} aria-hidden="true" />
                  </div>
                  <p style={{ fontWeight:500, fontSize:16, margin:"0 0 4px", color:"var(--color-text-primary)" }}>{cat.name}</p>
                  <p style={{ fontSize:14, color:"var(--color-text-secondary)", margin:0, lineHeight:1.5 }}>{cat.desc}</p>
                </div>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:12 }}>
              {[
                ["ti-robot",      "AI Case Analysis",       "Instant legal assessment under Indian law"],
                ["ti-book",       "Constitution-backed",    "Cites relevant Articles of the Indian Constitution"],
                ["ti-user-check", "Verified Lawyers",       "Connects you to specialists matching your case type"],
              ].map(([icon, title, desc]) => (
                <div key={title} style={{ padding:24, background:"var(--color-background-primary)", border:"1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)" }}>
                  <i className={`ti ${icon}`} style={{ fontSize:22, color:"var(--color-primary)", display:"block", marginBottom:12 }} aria-hidden="true" />
                  <p style={{ fontWeight:500, fontSize:16, margin:"0 0 4px", color:"var(--color-text-primary)" }}>{title}</p>
                  <p style={{ fontSize:14, color:"var(--color-text-secondary)", margin:0, lineHeight:1.55 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ────────────── CHAT ────────────── */}
        {tab === "chat" && (
          <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 66px)" }}>

            {suggestedCat && (
              <div style={{ padding:"7px 20px", background:"var(--color-background-info)", borderBottom:"1px solid var(--color-border-info)", display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
                <span style={{ fontSize:14, color:"var(--color-text-info)" }}>
                  <i className="ti ti-sparkles" style={{ fontSize:12, marginRight:5 }} aria-hidden="true" />
                  Case identified as <strong style={{fontWeight:500}}>{suggestedCat}</strong> law — lawyers pre-filtered for you
                </span>
                <button onClick={() => { setTab("lawyers"); setFilterCat(suggestedCat); }} style={{ fontSize:13, padding:"4px 12px", background:"transparent", border:"1px solid var(--color-border-info)", borderRadius:"var(--border-radius-md)", color:"var(--color-text-info)", cursor:"pointer" }}>
                  View Lawyers ↗
                </button>
              </div>
            )}

            <div style={{ flex:1, overflowY:"auto", padding:"1.25rem 1rem" }}>
              <div style={{ maxWidth:620, margin:"0 auto", display:"flex", flexDirection:"column", gap:14 }}>
                {messages.map((msg, i) => (
                  <div key={i} style={{ display:"flex", gap:8, flexDirection: msg.role==="user" ? "row-reverse" : "row", alignItems:"flex-start" }}>
                    <div style={{ width:26, height:26, borderRadius:"50%", background: msg.role==="user" ? "var(--color-surface-dark)" : "var(--color-background-info)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2 }}>
                      <i className={`ti ${msg.role==="user" ? "ti-user" : "ti-robot"}`} style={{ fontSize:12, color: msg.role==="user" ? "var(--color-text-on-dark)" : "var(--color-primary)" }} aria-hidden="true" />
                    </div>
                    <div style={{ maxWidth:"85%", padding:"12px 16px", background: msg.role==="user" ? "var(--color-background-secondary)" : "var(--color-background-primary)", border: msg.role==="user" ? "1px solid transparent" : "1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)" }}>
                      {msg.role === "assistant" ? formatMsg(msg.content) : (
                        <p style={{ margin:0, fontSize:15, lineHeight:1.6, color:"var(--color-text-primary)" }}>{msg.content}</p>
                      )}
                      <div style={{ fontSize:12, color:"var(--color-text-tertiary)", marginTop:6 }}>
                        {msg.ts?.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" })}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                    <div style={{ width:26, height:26, borderRadius:"50%", background:"var(--color-background-info)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2 }}>
                      <i className="ti ti-robot" style={{ fontSize:12, color:"var(--color-primary)" }} aria-hidden="true" />
                    </div>
                    <div style={{ padding:"10px 13px", background:"var(--color-background-primary)", border:"1px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", fontSize:14, color:"var(--color-text-secondary)" }}>
                      Analyzing under Indian law...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>

            <div style={{ borderTop:"1px solid var(--color-border-tertiary)", padding:"12px 20px", background:"var(--color-background-primary)" }}>
              <div style={{ maxWidth:620, margin:"0 auto", display:"flex", gap:8 }}>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Describe your legal situation in detail... (e.g. 'My landlord is refusing to return my security deposit after I vacated...')"
                  style={{ flex:1, padding:"8px 12px", border:"1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", fontSize:15, resize:"none", height:72, fontFamily:"var(--font-sans)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", lineHeight:1.6 }}
                />
                <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                  <button
                    className="le-btn-primary"
                    aria-label="Send message"
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    style={{ padding:"8px 14px", background: loading || !input.trim() ? "var(--color-primary-disabled)" : "var(--color-primary)", color: loading || !input.trim() ? "var(--color-text-secondary)" : "var(--color-on-primary)", border:"none", borderRadius:"var(--border-radius-md)", cursor: loading || !input.trim() ? "not-allowed" : "pointer", flex:1, fontSize:13 }}>
                    <i className="ti ti-send" style={{ fontSize:14 }} aria-hidden="true" />
                  </button>
                  <button
                    onClick={() => { setMessages([{ role:"assistant", content:WELCOME, ts:new Date() }]); setSuggestedCat(null); }}
                    title="New conversation"
                    style={{ padding:"7px", background:"transparent", border:"1px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-md)", cursor:"pointer", color:"var(--color-text-tertiary)", fontSize:11 }}>
                    <i className="ti ti-refresh" style={{ fontSize:13 }} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p style={{ fontSize:12, color:"var(--color-text-tertiary)", textAlign:"center", marginTop:5, maxWidth:620, margin:"5px auto 0" }}>
                For informational purposes only — not a substitute for professional legal advice. Consult a qualified advocate for your specific situation.
              </p>
            </div>
          </div>
        )}

        {/* ────────────── LAWYERS ────────────── */}
        {tab === "lawyers" && (
          <div style={{ maxWidth:760, margin:"0 auto", padding:"48px 16px 96px" }}>
            <div style={{ marginBottom:24 }}>
              <h2 style={{ fontSize:36, margin:"0 0 6px", lineHeight:1.1, letterSpacing:"-0.015em" }}>Find a Lawyer</h2>
              <p style={{ fontSize:15, color:"var(--color-text-secondary)", margin:"0 0 20px" }}>Verified advocates across India — filter by your case category</p>
              <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                {["All", ...CATEGORIES.map(c => c.name)].map(cat => (
                  <button key={cat} onClick={() => setFilterCat(cat)} style={{ padding:"6px 14px", borderRadius:"var(--border-radius-md)", fontSize:13, border: filterCat===cat ? "1px solid transparent" : "1px solid var(--color-border-secondary)", background: filterCat===cat ? "var(--color-background-secondary)" : "transparent", color: filterCat===cat ? "var(--color-text-primary)" : "var(--color-text-secondary)", cursor:"pointer" }}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {filteredLawyers.map(lawyer => {
                const cat = catFor(lawyer.category);
                const c   = cat ? COLOR[cat.color] : COLOR.gray;
                return (
                  <div key={lawyer.id} style={{ padding:24, background:"var(--color-background-primary)", border:"1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)" }}>
                    <div style={{ display:"flex", gap:12 }}>
                      <div style={{ width:40, height:40, borderRadius:"50%", background:c.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:14, fontWeight:500, color:c.text }}>
                        {initials(lawyer.name)}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", gap:8, flexWrap:"wrap", marginBottom:3 }}>
                          <div>
                            <p style={{ fontWeight:500, fontSize:16, margin:"0 0 2px", color:"var(--color-text-primary)" }}>{lawyer.name}</p>
                            <p style={{ fontSize:14, color:"var(--color-text-secondary)", margin:0 }}>{lawyer.specialization}</p>
                          </div>
                          <div style={{ display:"flex", gap:5, alignItems:"center", flexShrink:0 }}>
                            <span style={{ fontSize:12, fontWeight:500, padding:"3px 10px", borderRadius:"var(--border-radius-pill)", background:c.bg, color:c.text }}>{lawyer.category}</span>
                            <span style={{ fontSize:12, fontWeight:500, padding:"3px 10px", borderRadius:"var(--border-radius-pill)", background: lawyer.available ? "#E4EFE5" : "#F6E1E1", color: lawyer.available ? "#3E7A4C" : "#A33A3A" }}>
                              {lawyer.available ? "Available" : "Busy"}
                            </span>
                          </div>
                        </div>

                        <div style={{ display:"flex", gap:14, flexWrap:"wrap", margin:"8px 0" }}>
                          {[
                            ["ti-star",             `${lawyer.rating}`],
                            ["ti-briefcase",        `${lawyer.exp} yrs`],
                            ["ti-map-pin",          lawyer.location],
                            ["ti-currency-rupee",   lawyer.fee],
                          ].map(([icon, val]) => (
                            <span key={val} style={{ fontSize:13, color:"var(--color-text-secondary)", display:"flex", alignItems:"center", gap:4 }}>
                              <i className={`ti ${icon}`} style={{ fontSize:14 }} aria-hidden="true" />{val}
                            </span>
                          ))}
                        </div>

                        <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center", marginTop:8 }}>
                          <button className="le-btn-primary" style={{ fontSize:13, padding:"8px 14px", background:"var(--color-primary)", color:"var(--color-on-primary)", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer", display:"flex", alignItems:"center", gap:4 }}>
                            <i className="ti ti-phone" style={{ fontSize:14 }} aria-hidden="true" />Contact
                          </button>
                          <button
                            onClick={() => { setTab("chat"); setInput(`I need guidance about a ${lawyer.category} law matter. Can you help me understand my options and whether I should consult a specialist like ${lawyer.name}?`); }}
                            style={{ fontSize:13, padding:"8px 14px", background:"var(--color-background-primary)", border:"1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-md)", color:"var(--color-text-primary)", cursor:"pointer" }}>
                            Ask AI about this case ↗
                          </button>
                          <div style={{ marginLeft:"auto", display:"flex", gap:4 }}>
                            {lawyer.langs.map(l => (
                              <span key={l} style={{ fontSize:12, padding:"3px 8px", background:"var(--color-background-secondary)", borderRadius:"var(--border-radius-md)", color:"var(--color-text-tertiary)" }}>{l}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredLawyers.length === 0 && (
              <div style={{ textAlign:"center", padding:"3rem 1rem", color:"var(--color-text-secondary)" }}>
                <i className="ti ti-users-off" style={{ fontSize:32, display:"block", marginBottom:8 }} aria-hidden="true" />
                <p style={{ fontSize:15, margin:0 }}>No lawyers found for this category yet.</p>
              </div>
            )}
          </div>
        )}

        {/* ────────────── CONSTITUTION ────────────── */}
        {tab === "constitution" && (
          <div style={{ maxWidth:760, margin:"0 auto", padding:"48px 16px 96px" }}>
            <h2 style={{ fontSize:36, margin:"0 0 6px", lineHeight:1.1, letterSpacing:"-0.015em" }}>Indian Constitution & Laws</h2>
            <p style={{ fontSize:15, color:"var(--color-text-secondary)", margin:"0 0 24px" }}>Key provisions cited in everyday legal cases — click any article to expand</p>

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {CONSTITUTION.map((ref, i) => {
                const open = expandedConst === i;
                return (
                  <div key={i} style={{ background:"var(--color-background-primary)", border:"1px solid var(--color-border-secondary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden" }}>
                    <div role="button" tabIndex={0} aria-expanded={open} onClick={() => setExpandedConst(open ? null : i)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setExpandedConst(open ? null : i); } }} style={{ padding:"16px 20px", display:"flex", alignItems:"center", gap:12, cursor:"pointer" }}>
                      <div style={{ padding:"4px 12px", background:"var(--color-background-info)", borderRadius:"var(--border-radius-pill)", fontSize:12, fontWeight:500, color:"var(--color-text-info)", flexShrink:0, whiteSpace:"nowrap" }}>
                        {ref.article}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontWeight:500, fontSize:16, margin:"0 0 2px", color:"var(--color-text-primary)" }}>{ref.title}</p>
                        <p style={{ fontSize:13, color:"var(--color-text-secondary)", margin:0 }}>{ref.category}</p>
                      </div>
                      <i className={`ti ${open ? "ti-chevron-up" : "ti-chevron-down"}`} style={{ fontSize:14, color:"var(--color-text-tertiary)", flexShrink:0 }} aria-hidden="true" />
                    </div>
                    {open && (
                      <div style={{ padding:"0 20px 18px", borderTop:"1px solid var(--color-border-tertiary)" }}>
                        <p style={{ fontSize:15, color:"var(--color-text-body)", margin:"14px 0", lineHeight:1.6 }}>{ref.desc}</p>
                        <button
                          onClick={() => { setTab("chat"); setInput(`Explain ${ref.article} — ${ref.title} of Indian law in detail, with practical examples of when it applies.`); }}
                          className="le-btn-primary" style={{ fontSize:13, padding:"8px 14px", background:"var(--color-primary)", color:"var(--color-on-primary)", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer" }}>
                          Ask AI to explain this ↗
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop:48, padding:32, background:"var(--color-surface-dark)", borderRadius:"var(--border-radius-lg)" }}>
              <p style={{ fontFamily:"var(--font-serif)", fontSize:26, fontWeight:500, margin:"0 0 8px", lineHeight:1.2, color:"var(--color-text-on-dark)" }}>
                <i className="ti ti-info-circle" style={{ fontSize:20, marginRight:8, color:"var(--color-primary)" }} aria-hidden="true" />
                Want deeper guidance?
              </p>
              <p style={{ fontSize:15, color:"var(--color-text-on-dark-soft)", margin:"0 0 20px", lineHeight:1.55 }}>
                Ask LEGALEASE AI to explain any article, section, or Act in the context of your specific situation.
              </p>
              <button className="le-btn-primary" onClick={() => setTab("chat")} style={{ fontSize:14, padding:"12px 20px", background:"var(--color-primary)", color:"var(--color-on-primary)", border:"none", borderRadius:"var(--border-radius-md)", cursor:"pointer" }}>
                Go to Legal Chat ↗
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

