import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeIndianRupee, BarChart3, BriefcaseBusiness,
  Check, ChevronRight, CircleHelp, ClipboardList, ExternalLink,
  FileText, Globe2, LayoutDashboard, LogOut, Mail, Menu, MessageSquareText, Pencil,
  Plus, Search, Settings2, Shapes, Sparkles, Trash2, TrendingUp, Users, X
} from "lucide-react";
import { api } from "./api";

const sections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "inquiries", label: "Inquiries", icon: MessageSquareText },
  { id: "site", label: "Brand & site", icon: Settings2, group: "WEBSITE CONTENT" },
  { id: "services", label: "Services", icon: Shapes },
  { id: "projects", label: "Projects", icon: BriefcaseBusiness },
  { id: "packages", label: "Packages & pricing", icon: BadgeIndianRupee },
  { id: "process", label: "How we work", icon: ClipboardList },
  { id: "industries", label: "Industries", icon: Globe2 },
  { id: "stats", label: "Quick facts", icon: BarChart3 },
  { id: "faqs", label: "FAQs", icon: CircleHelp },
  { id: "testimonials", label: "Testimonials", icon: Users },
  { id: "socials", label: "Social links", icon: ExternalLink }
];

const contentFields = {
  site: [
    { key: "brand", label: "Brand name", required: true },
    { key: "tagline", label: "Tagline", required: true },
    { key: "eyebrow", label: "Brand descriptor" },
    { key: "headline", label: "Homepage headline", type: "textarea" },
    { key: "description", label: "Homepage introduction", type: "textarea" },
    { key: "heroBadge", label: "Hero badge" },
    { key: "heroNote", label: "Short hero note" },
    { key: "heroArtMeta", label: "Hero artwork top-right label" },
    { key: "heroArtFooter", label: "Hero artwork footer" },
    { key: "heroArtBadge", label: "Hero artwork badge" },
    { key: "logoUrl", label: "Logo image URL" },
    { key: "primaryCta", label: "Main button label" },
    { key: "secondaryCta", label: "Secondary button label" },
    { key: "footerStatement", label: "About / footer statement", type: "textarea" },
    { key: "aboutEyebrow", label: "About section label" },
    { key: "aboutTitle", label: "About section heading (use | for accent)", type: "textarea" },
    { key: "servicesEyebrow", label: "Services section label" },
    { key: "servicesTitle", label: "Services section heading (use | for accent)", type: "textarea" },
    { key: "servicesDescription", label: "Services section introduction", type: "textarea" },
    { key: "workEyebrow", label: "Work section label" },
    { key: "workTitle", label: "Work section heading (use | for accent)", type: "textarea" },
    { key: "workDescription", label: "Work section introduction", type: "textarea" },
    { key: "approachEyebrow", label: "Approach section label" },
    { key: "approachTitle", label: "Approach section heading (use | for accent)", type: "textarea" },
    { key: "approachDescription", label: "Approach section introduction", type: "textarea" },
    { key: "industriesEyebrow", label: "Industries section label" },
    { key: "industriesTitle", label: "Industries section heading (use | for accent)", type: "textarea" },
    { key: "pricingEyebrow", label: "Pricing section label" },
    { key: "pricingTitle", label: "Pricing section heading (use | for accent)", type: "textarea" },
    { key: "pricingDescription", label: "Pricing section introduction", type: "textarea" },
    { key: "faqEyebrow", label: "FAQ section label" },
    { key: "faqTitle", label: "FAQ section heading (use | for accent)", type: "textarea" },
    { key: "faqDescription", label: "FAQ introduction", type: "textarea" },
    { key: "contactEyebrow", label: "Contact section label" },
    { key: "contactTitle", label: "Contact section heading (use | for accent)", type: "textarea" },
    { key: "contactDescription", label: "Contact introduction", type: "textarea" },
    { key: "navServices", label: "Navigation: services" },
    { key: "navWork", label: "Navigation: work" },
    { key: "navApproach", label: "Navigation: approach" },
    { key: "navPricing", label: "Navigation: pricing" },
    { key: "navContact", label: "Navigation: contact button" },
    { key: "navAudit", label: "Navigation: free audit" },
    { key: "footerExplore", label: "Footer navigation heading" },
    { key: "footerSayHello", label: "Footer contact heading" },
    { key: "servicesPageEyebrow", label: "Services page label" },
    { key: "servicesPageTitle", label: "Services page heading (use | for accent)", type: "textarea" },
    { key: "servicesPageDescription", label: "Services page introduction", type: "textarea" },
    { key: "workPageEyebrow", label: "Work page label" },
    { key: "workPageTitle", label: "Work page heading (use | for accent)", type: "textarea" },
    { key: "workPageDescription", label: "Work page introduction", type: "textarea" },
    { key: "approachPageEyebrow", label: "Approach page label" },
    { key: "approachPageTitle", label: "Approach page heading (use | for accent)", type: "textarea" },
    { key: "approachPageDescription", label: "Approach page introduction", type: "textarea" },
    { key: "industriesPageEyebrow", label: "Industries page label" },
    { key: "industriesPageTitle", label: "Industries page heading (use | for accent)", type: "textarea" },
    { key: "industriesPageDescription", label: "Industries page introduction", type: "textarea" },
    { key: "pricingPageEyebrow", label: "Pricing page label" },
    { key: "pricingPageTitle", label: "Pricing page heading (use | for accent)", type: "textarea" },
    { key: "pricingPageDescription", label: "Pricing page introduction", type: "textarea" },
    { key: "faqPageEyebrow", label: "FAQ page label" },
    { key: "faqPageTitle", label: "FAQ page heading (use | for accent)", type: "textarea" },
    { key: "faqPageDescription", label: "FAQ page introduction", type: "textarea" },
    { key: "auditPageEyebrow", label: "Free audit page label" },
    { key: "auditPageTitle", label: "Free audit page heading (use | for accent)", type: "textarea" },
    { key: "auditPageDescription", label: "Free audit introduction", type: "textarea" },
    { key: "auditCta", label: "Audit consultation button label" },
    { key: "auditCalloutEyebrow", label: "Audit callout label" },
    { key: "auditCalloutTitle", label: "Audit callout heading" },
    { key: "auditCalloutDescription", label: "Audit callout description", type: "textarea" },
    { key: "auditCalloutButton", label: "Audit callout button label" },
    { key: "auditDisclaimer", label: "Audit limitations note", type: "textarea" },
    { key: "auditInputHint", label: "Audit URL field hint" },
    { key: "email", label: "Contact email", type: "email" },
    { key: "phone", label: "Phone number" },
    { key: "whatsapp", label: "WhatsApp number (include country code)" },
    { key: "location", label: "Location line" }
  ],
  services: [
    { key: "number", label: "Display number" }, { key: "title", label: "Service name", required: true },
    { key: "slug", label: "Dedicated page URL slug" }, { key: "startingPrice", label: "Starting price" },
    { key: "icon", label: "Icon name" }, { key: "description", label: "Description", type: "textarea" },
    { key: "longDescription", label: "Detailed service page introduction", type: "textarea" },
    { key: "idealFor", label: "Who this service is for", type: "textarea" },
    { key: "deliverables", label: "Deliverables (one per line)", type: "list" },
    { key: "outcomes", label: "Benefits and outcomes (one per line)", type: "list" },
    { key: "process", label: "Service steps (one per line)", type: "list" },
    { key: "tags", label: "Service tags (one per line)", type: "list" }, { key: "featured", label: "Feature this service", type: "checkbox" }
  ],
  projects: [
    { key: "title", label: "Project name", required: true }, { key: "slug", label: "Dedicated page URL slug" }, { key: "category", label: "Project category" },
    { key: "summary", label: "Project description", type: "textarea" }, { key: "outcome", label: "Result or project note", type: "textarea" },
    { key: "challenge", label: "Challenge", type: "textarea" }, { key: "solution", label: "Approach / solution", type: "textarea" },
    { key: "resultDetail", label: "Result detail or concept disclaimer", type: "textarea" },
    { key: "image", label: "Image URL" }, { key: "liveUrl", label: "Live project URL", type: "url" },
    { key: "caseUrl", label: "Case study URL", type: "url" }, { key: "tags", label: "Project tags (one per line)", type: "list" },
    { key: "featured", label: "Feature this project", type: "checkbox" }
  ],
  packages: [
    { key: "name", label: "Package name", required: true }, { key: "price", label: "Starting price" },
    { key: "description", label: "Description", type: "textarea" }, { key: "bullets", label: "What's included (one per line)", type: "list" },
    { key: "featured", label: "Highlight this package", type: "checkbox" }
  ],
  process: [
    { key: "number", label: "Step number" }, { key: "title", label: "Step title", required: true },
    { key: "description", label: "Short description", type: "textarea" }, { key: "detail", label: "Detailed explanation", type: "textarea" },
    { key: "deliverables", label: "What happens in this step (one per line)", type: "list" }
  ],
  industries: [
    { key: "title", label: "Industry / audience", required: true }, { key: "description", label: "Description", type: "textarea" },
    { key: "detail", label: "Detailed page copy", type: "textarea" }, { key: "solutions", label: "Relevant solutions (one per line)", type: "list" }
  ],
  stats: [
    { key: "value", label: "Value", required: true }, { key: "label", label: "Caption", required: true }
  ],
  faqs: [
    { key: "question", label: "Question", required: true }, { key: "answer", label: "Answer", type: "textarea", required: true }
  ],
  testimonials: [
    { key: "quote", label: "Testimonial", type: "textarea", required: true }, { key: "name", label: "Client name" },
    { key: "role", label: "Role / company" }, { key: "image", label: "Portrait URL" }
  ],
  socials: [
    { key: "instagram", label: "Instagram URL", type: "url" }, { key: "linkedin", label: "LinkedIn URL", type: "url" },
    { key: "facebook", label: "Facebook URL", type: "url" }, { key: "youtube", label: "YouTube URL", type: "url" }
  ]
};

const newRecord = {
  services: { number: "05", title: "", slug: "", description: "", longDescription: "", idealFor: "", startingPrice: "", deliverables: [], outcomes: [], process: [], icon: "PanelsTopLeft", tags: [], featured: false },
  projects: { title: "", slug: "", category: "", summary: "", outcome: "", challenge: "", solution: "", resultDetail: "", image: "", liveUrl: "", caseUrl: "", tags: [], featured: false },
  packages: { name: "", price: "", description: "", bullets: [], featured: false },
  process: { number: "05", title: "", description: "", detail: "", deliverables: [] },
  industries: { title: "", description: "", detail: "", solutions: [] },
  stats: { value: "", label: "" },
  faqs: { question: "", answer: "" },
  testimonials: { quote: "", name: "", role: "", image: "" }
};

const titleMap = Object.fromEntries(sections.map(item => [item.id, item.label]));

function createId(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `${Date.now()}`;
}

function Field({ field, value, onChange }) {
  const displayValue = field.type === "list" ? (Array.isArray(value) ? value.join("\n") : "") : value ?? "";
  if (field.type === "checkbox") return <label className="editor-checkbox"><input type="checkbox" checked={Boolean(value)} onChange={event => onChange(event.target.checked)} /><span>{field.label}</span></label>;
  return <label className="editor-field">{field.label}{field.type === "textarea" || field.type === "list" ?
    <textarea rows={field.type === "list" ? 4 : 3} value={displayValue} onChange={event => onChange(field.type === "list" ? event.target.value.split("\n").map(line => line.trim()).filter(Boolean) : event.target.value)} required={field.required} /> :
    <input type={field.type || "text"} value={displayValue} onChange={event => onChange(event.target.value)} required={field.required} />}</label>;
}

function Editor({ section, initialValue, isNew, onClose, onSave, saving }) {
  const [values, setValues] = useState(initialValue || newRecord[section] || {});
  const fields = contentFields[section] || [];
  function update(key, value) { setValues(current => ({ ...current, [key]: value })); }
  function submit(event) {
    event.preventDefault();
    const labelField = fields.find(field => field.required) || fields[0];
    const withId = { ...values };
    if (isNew && !withId.id) withId.id = createId(withId.title || withId.name || withId.question || withId.label || labelField?.key || "item");
    onSave(withId);
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div className="editor-modal" initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.99 }}>
      <div className="editor-modal-heading"><div><span className="admin-eyebrow">{isNew ? "ADD SOMETHING NEW" : "EDIT CONTENT"}</span><h2>{isNew ? `New ${singular(section)}` : `Edit ${singular(section)}`}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close editor"><X size={18} /></button></div>
      <form className="editor-form" onSubmit={submit}>
        <div className="editor-fields">{fields.map(field => <Field key={field.key} field={field} value={values[field.key]} onChange={value => update(field.key, value)} />)}</div>
        <div className="editor-actions"><button type="button" className="admin-button admin-button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"} <Check size={15} /></button></div>
      </form>
    </motion.div>
  </div>;
}

function singular(section) {
  return ({ services: "service", projects: "project", packages: "package", process: "step", industries: "industry", stats: "quick fact", faqs: "FAQ", testimonials: "testimonial", site: "brand setting", socials: "social links" })[section] || "item";
}

function AuthScreen({ onAuthenticated }) {
  const [status, setStatus] = useState(null);
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    Promise.all([api("/auth/me").catch(() => null), api("/auth/status")])
      .then(([admin, authStatus]) => {
        if (admin) onAuthenticated(admin.email);
        else {
          setStatus(authStatus);
          if (authStatus.setupAvailable) setMode("setup");
        }
      })
      .catch(error => setError(error.message));
  }, [onAuthenticated]);
  async function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const endpoint = mode === "setup" ? "/auth/setup" : "/auth/login";
      const result = await api(endpoint, { method: "POST", body: JSON.stringify(Object.fromEntries(formData.entries())) });
      onAuthenticated(result.email);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }
  return <div className="auth-page">
    <div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" />
    <a className="auth-back" href="/"><ArrowLeft size={15} /> Back to the website</a>
    <div className="auth-card">
      <div className="auth-logo"><img src="/brand-mark.png" alt="" /><span>CODECANVAS <i>/ ADMIN</i></span></div>
      <div className="auth-intro"><span className="admin-eyebrow">{mode === "setup" ? "FIRST-TIME SETUP" : "YOUR PRIVATE WORKSPACE"}</span><h1>{mode === "setup" ? "Make yourself at home." : "Welcome back."}</h1><p>{mode === "setup" ? "Create your owner account to start managing CodeCanvas." : "Sign in to shape what the world sees."}</p></div>
      {!status && !error ? <div className="auth-loading">Checking admin access…</div> : <form onSubmit={submit} className="auth-form">
        {mode === "setup" && <label>One-time setup key<input name="setupKey" type="password" autoComplete="off" placeholder="Set in your server .env file" required /></label>}
        <label>Email address<input name="email" type="email" autoComplete="username" placeholder="you@codecanvas.in" required /></label>
        <label>Password<input name="password" type="password" autoComplete={mode === "setup" ? "new-password" : "current-password"} placeholder={mode === "setup" ? "At least 12 characters" : "Your password"} minLength={mode === "setup" ? 12 : 1} required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        {mode === "setup" && <p className="setup-note">This one-time setup is only available before the first admin account is created. Keep the setup key private.</p>}
        <button className="admin-button admin-button-primary auth-submit" disabled={busy}>{busy ? "One moment…" : mode === "setup" ? "Create admin account" : "Sign in"} <ArrowUpRight size={16} /></button>
        {status?.setupAvailable && <button className="auth-switch" type="button" onClick={() => { setMode(mode === "setup" ? "login" : "setup"); setError(""); }}>{mode === "setup" ? "Already set up? Sign in" : "First visit? Set up admin"}</button>}
      </form>}
      <div className="auth-foot"><span>SECURE ADMIN ACCESS</span><span>SESSION EXPIRES AFTER 8 HOURS</span></div>
    </div>
    <span className="auth-copyright">© CodeCanvas · Made with intention</span>
  </div>;
}

function Overview({ content, leads, onNavigate }) {
  const newLeads = leads.filter(item => item.status === "new");
  const monthLeads = leads.filter(item => new Date(item.createdAt).getMonth() === new Date().getMonth() && new Date(item.createdAt).getFullYear() === new Date().getFullYear());
  const publishedProjects = (content?.projects || []).filter(item => item.liveUrl).length;
  const cards = [
    { label: "New inquiries", value: newLeads.length, note: newLeads.length ? "Needs a thoughtful reply" : "You’re all caught up", icon: MessageSquareText, action: () => onNavigate("inquiries") },
    { label: "This month", value: monthLeads.length, note: "Project conversations", icon: TrendingUp, action: () => onNavigate("inquiries") },
    { label: "Live projects", value: publishedProjects, note: "With a published link", icon: BriefcaseBusiness, action: () => onNavigate("projects") },
    { label: "Services", value: content?.services?.length || 0, note: "On the public website", icon: Shapes, action: () => onNavigate("services") }
  ];
  return <div className="overview-content">
    <div className="welcome-panel"><div><span className="admin-eyebrow"><i /> YOUR STUDIO, AT A GLANCE</span><h2>Make it a good day<br /><em>to make something.</em></h2><p>Keep the details fresh, respond to good people and make your next idea real.</p><button className="admin-button admin-button-light" onClick={() => onNavigate("projects")}>Update your work <ArrowUpRight size={15} /></button></div><div className="welcome-graphic"><span className="graphic-orbit" /><span className="graphic-square" /><span className="graphic-spark">✳</span><span className="graphic-label">IDEAS<br />IN MOTION</span></div></div>
    <div className="overview-stats">{cards.map(card => <button className="overview-stat" onClick={card.action} key={card.label}><span className="overview-stat-icon"><card.icon size={17} /></span><span className="overview-stat-label">{card.label}</span><strong>{card.value}</strong><span className="overview-stat-note">{card.note}<ArrowUpRight size={13} /></span></button>)}</div>
    <div className="overview-bottom">
      <section className="admin-panel recent-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">LATEST CONVERSATIONS</span><h3>Recent inquiries</h3></div><button className="admin-text-link" onClick={() => onNavigate("inquiries")}>View all <ArrowUpRight size={14} /></button></div>
        {leads.slice(0, 4).length ? <div className="recent-list">{leads.slice(0, 4).map(lead => <button className="recent-item" key={lead._id} onClick={() => onNavigate("inquiries")}><span className="recent-avatar">{lead.name?.slice(0, 1).toUpperCase()}</span><span className="recent-person"><b>{lead.name}</b><small>{lead.service}</small></span><span className={`status-pill status-${lead.status}`}>{lead.status}</span><ArrowUpRight size={14} /></button>)}</div> : <div className="empty-inline"><MessageSquareText size={22} /><span>Your next good conversation starts here.</span><button onClick={() => onNavigate("inquiries")}>See how inquiries work <ArrowRight size={14} /></button></div>}
      </section>
      <section className="admin-panel shortcuts-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">QUICK EDITS</span><h3>Make it yours</h3></div><Sparkles size={18} /></div><div className="shortcut-list">
        {[["site", "Tune your first impression", "Update the homepage words and contact details", Settings2], ["projects", "Share a piece of your work", "Add live links, images and project stories", BriefcaseBusiness], ["packages", "Set clear expectations", "Keep offers and starting prices current", BadgeIndianRupee]].map(([id, title, copy, Icon]) => <button className="shortcut-item" key={id} onClick={() => onNavigate(id)}><span className="shortcut-icon"><Icon size={16} /></span><span><b>{title}</b><small>{copy}</small></span><ChevronRight size={15} /></button>)}
      </div></section>
    </div>
  </div>;
}

function Inquiries({ leads, onRefresh, notify }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");
  const filtered = useMemo(() => leads.filter(lead => (filter === "all" || lead.status === filter) && `${lead.name} ${lead.business} ${lead.email} ${lead.service}`.toLowerCase().includes(search.toLowerCase())), [leads, filter, search]);
  async function changeStatus(id, status) {
    setBusyId(id);
    try { await api(`/leads/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }); await onRefresh(); notify("Inquiry status updated."); }
    catch (error) { notify(error.message, "error"); }
    finally { setBusyId(""); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this inquiry? This cannot be undone.")) return;
    setBusyId(id);
    try { await api(`/leads/${id}`, { method: "DELETE" }); await onRefresh(); notify("Inquiry deleted."); }
    catch (error) { notify(error.message, "error"); }
    finally { setBusyId(""); }
  }
  return <div className="admin-page-content">
    <div className="page-intro-row"><div><span className="admin-eyebrow">THE PEOPLE BEHIND THE PROJECTS</span><h2>Inquiries</h2><p>A good reply can be the beginning of something great.</p></div><a className="admin-button admin-button-quiet" href="mailto:"><Mail size={15} /> Open email</a></div>
    <div className="admin-toolbar"><div className="filter-tabs">{["all", "new", "contacted", "qualified", "closed"].map(name => <button key={name} className={filter === name ? "filter-active" : ""} onClick={() => setFilter(name)}>{name[0].toUpperCase() + name.slice(1)}{name === "all" && <span>{leads.length}</span>}</button>)}</div><label className="search-field"><Search size={16} /><input placeholder="Find an inquiry…" value={search} onChange={event => setSearch(event.target.value)} /></label></div>
    {filtered.length ? <div className="inquiry-list">{filtered.map(lead => <article className="inquiry-card" key={lead._id}>
      <div className="inquiry-top"><div className="inquiry-identity"><span className="inquiry-avatar">{lead.name?.slice(0, 1).toUpperCase()}</span><div><h3>{lead.name}</h3><span>{lead.business || "Independent"} · {new Date(lead.createdAt).toLocaleDateString()}</span></div></div>
        <div className="inquiry-controls"><span className={`status-pill status-${lead.status}`}>{lead.status}</span><select aria-label={`Set status for ${lead.name}`} value={lead.status} onChange={event => changeStatus(lead._id, event.target.value)} disabled={busyId === lead._id}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select><button className="icon-button icon-danger" onClick={() => remove(lead._id)} disabled={busyId === lead._id} aria-label="Delete inquiry"><Trash2 size={15} /></button></div>
      </div>
      <div className="inquiry-meta"><span><b>PROJECT</b>{lead.service}</span><span><b>EMAIL</b><a href={`mailto:${lead.email}`}>{lead.email}</a></span>{lead.whatsapp && <span><b>WHATSAPP</b><a href={`https://wa.me/${lead.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{lead.whatsapp}</a></span>}{lead.budget && <span><b>BUDGET</b>{lead.budget}</span>}{lead.timeline && <span><b>TIMELINE</b>{lead.timeline}</span>}</div>
      <p className="inquiry-description">{lead.description}</p>
    </article>)}</div> : <div className="admin-empty"><span className="empty-icon"><MessageSquareText size={22} /></span><h3>{search ? "No matches found" : "Nothing here just yet"}</h3><p>{search ? "Try a different search or status filter." : "When someone sends a project enquiry, it’ll arrive here."}</p>{search && <button className="admin-text-link" onClick={() => { setSearch(""); setFilter("all"); }}>Clear filters <X size={14} /></button>}</div>}
  </div>;
}

function ContentManager({ section, content, onSaveSection, notify }) {
  const value = content[section];
  const isList = Array.isArray(value);
  const entries = isList ? value : [value || {}];
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const visible = entries.map((item, index) => ({ item, index })).filter(({ item }) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase()));
  const description = {
    site: "Your brand, homepage message, contact details and footer—all edited here.",
    services: "The services and capabilities visitors see on the homepage.",
    projects: "Showcase completed projects. Add a public image and live URL when ready.",
    packages: "Keep your offer names, starting prices and included deliverables up to date.",
    process: "The steps that make your delivery experience clear and reassuring.",
    industries: "The audiences and business types you work with.",
    stats: "The compact quick facts shown in the studio introduction.",
    faqs: "Answer the questions people ask before they get in touch.",
    testimonials: "Add real client feedback. Only publish quotes with permission.",
    socials: "Add your official public profile links. Blank links are hidden from visitors."
  }[section];

  async function saveRecord(record) {
    const next = isList ? [...entries] : { ...entries[0] };
    if (isList) {
      if (editor.isNew) next.push(record);
      else next[editor.index] = record;
    } else Object.assign(next, record);
    setSaving(true);
    try {
      await onSaveSection(section, next);
      setEditor(null);
      notify(`${titleMap[section]} saved successfully.`);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord(index) {
    if (!window.confirm(`Delete this ${singular(section)}? This cannot be undone.`)) return;
    const next = entries.filter((_, itemIndex) => itemIndex !== index);
    try {
      await onSaveSection(section, next);
      notify(`${singular(section)} deleted.`);
    } catch (error) { notify(error.message, "error"); }
  }

  function cardTitle(item) {
    return item.title || item.name || item.question || item.label || item.brand || "Untitled";
  }
  function cardSummary(item) {
    if (section === "site") return "Your public-facing brand and contact details";
    if (section === "socials") return "Public profile destinations across your website";
    return item.description || item.summary || item.answer || item.quote || (item.price ? `Starting at ${item.price}` : item.email || "No description yet");
  }
  return <div className="admin-page-content">
    <div className="page-intro-row"><div><span className="admin-eyebrow">WEBSITE CONTENT / {titleMap[section].toUpperCase()}</span><h2>{titleMap[section]}</h2><p>{description}</p></div>{isList && <button className="admin-button admin-button-primary" onClick={() => setEditor({ isNew: true, index: -1, value: newRecord[section] || {} })}><Plus size={16} /> Add {singular(section)}</button>}</div>
    <div className="content-tools"><span>{entries.length} {entries.length === 1 ? "item" : "items"} · Changes are saved to the live website</span><label className="search-field"><Search size={15} /><input placeholder={`Search ${titleMap[section].toLowerCase()}…`} value={query} onChange={event => setQuery(event.target.value)} /></label></div>
    <div className="content-records">{visible.map(({ item, index }) => <article className="content-record" key={item.id || item._id || `${section}-${index}`}>
      <div className="record-icon">{section === "site" ? <Settings2 size={17} /> : section === "socials" ? <ExternalLink size={17} /> : section === "projects" ? <BriefcaseBusiness size={17} /> : section === "faqs" ? <CircleHelp size={17} /> : <FileText size={17} />}</div>
      <div className="record-copy"><div className="record-title">{!isList && <span className="record-kicker">SITE-WIDE SETTINGS</span>}<h3>{cardTitle(item)}</h3></div><p>{cardSummary(item)}</p>
        {section === "projects" && <div className="record-inline-meta">{item.category && <span>{item.category}</span>}{item.liveUrl ? <a href={item.liveUrl} target="_blank" rel="noreferrer">Live project <ExternalLink size={12} /></a> : <span className="record-muted">No live URL added</span>}</div>}
        {section === "packages" && <div className="record-inline-meta"><strong>{item.price}</strong><span>{item.bullets?.length || 0} included items</span></div>}
        {!isList && section === "site" && <div className="record-inline-meta"><span>{item.email || "No email added"}</span><span>{item.location || "No location added"}</span></div>}
        {!isList && section === "socials" && <div className="record-inline-meta">{Object.entries(item).filter(([, link]) => link).map(([name]) => <span key={name}>{name}</span>)}{Object.values(item).every(link => !link) && <span className="record-muted">No social links added</span>}</div>}
      </div>
      <div className="record-actions">{item.featured && <span className="featured-pill"><Sparkles size={12} /> Featured</span>}<button className="admin-button admin-button-quiet" onClick={() => setEditor({ isNew: false, index, value: item })}><Pencil size={14} /> Edit</button>{isList && <button className="icon-button icon-danger" onClick={() => removeRecord(index)} aria-label={`Delete ${cardTitle(item)}`}><Trash2 size={15} /></button>}</div>
    </article>)}</div>
    {visible.length === 0 && <div className="admin-empty"><span className="empty-icon"><Search size={22} /></span><h3>No matching content</h3><p>Try another search term or add something new.</p></div>}
    <AnimatePresence>{editor && <Editor section={section} initialValue={editor.value} isNew={editor.isNew} saving={saving} onClose={() => setEditor(null)} onSave={saveRecord} />}</AnimatePresence>
  </div>;
}

function Admin() {
  const [email, setEmail] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [nav, setNav] = useState("overview");
  const [content, setContent] = useState(null);
  const [leads, setLeads] = useState([]);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const loadWorkspace = useCallback(async () => {
    const [pageContent, pageLeads] = await Promise.all([api("/content"), api("/leads")]);
    setContent(pageContent);
    setLeads(pageLeads);
  }, []);

  useEffect(() => {
    if (!authenticated) { setLoading(false); return; }
    setLoading(true);
    loadWorkspace().catch(requestError => setError(requestError.message)).finally(() => setLoading(false));
  }, [authenticated, loadWorkspace]);

  async function saveSection(section, value) {
    const result = await api(`/content/${section}`, { method: "PUT", body: JSON.stringify({ value }) });
    setContent(current => ({ ...current, [section]: result.value }));
  }

  async function logout() {
    try { await api("/auth/logout", { method: "POST" }); setAuthenticated(false); setContent(null); setLeads([]); }
    catch (requestError) { notify(requestError.message, "error"); }
  }

  if (!authenticated) return <AuthScreen onAuthenticated={nextEmail => { setEmail(nextEmail); setAuthenticated(true); }} />;
  const current = sections.find(item => item.id === nav) || sections[0];
  const Sidebar = ({ mobile = false }) => <aside className={`admin-sidebar ${mobile ? "admin-sidebar-mobile" : ""}`}>
    <a className="admin-brand" href="/"><img src="/brand-mark.png" alt="" /><span>CODECANVAS<small>STUDIO ADMIN</small></span></a>
    <div className="admin-nav-label">YOUR WORKSPACE</div>
    <nav className="admin-nav">
      {sections.map(item => {
        const Icon = item.icon;
        return <div key={item.id}>{item.group && <span className="admin-nav-group">{item.group}</span>}<button className={`admin-nav-item ${nav === item.id ? "admin-nav-active" : ""}`} onClick={() => { setNav(item.id); setSidebarOpen(false); }}><Icon size={16} /><span>{item.label}</span>{item.id === "inquiries" && leads.filter(lead => lead.status === "new").length > 0 && <i>{leads.filter(lead => lead.status === "new").length}</i>}</button></div>;
      })}
    </nav>
    <div className="sidebar-bottom">
      <a href="/" className="sidebar-site-link"><Globe2 size={15} /><span>View live website</span><ArrowUpRight size={13} /></a>
      <div className="sidebar-user"><span className="user-avatar">{email.slice(0, 1).toUpperCase()}</span><span className="user-details"><b>{email}</b><small>Owner access</small></span><button className="icon-button" onClick={logout} aria-label="Sign out"><LogOut size={15} /></button></div>
    </div>
  </aside>;

  return <div className="admin-app">
    <Sidebar />
    <AnimatePresence>{sidebarOpen && <motion.div className="sidebar-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)}><Sidebar mobile /></motion.div>}</AnimatePresence>
    <div className="admin-main">
      <header className="admin-topbar"><div className="topbar-left"><button className="menu-toggle admin-menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open workspace menu"><Menu size={19} /></button><div className="breadcrumb"><a href="/">Website</a><ChevronRight size={14} /><span>{current.label}</span></div></div><div className="topbar-right"><span className="admin-live-indicator"><i /> WEBSITE LIVE</span><a className="admin-view-site" href="/" target="_blank" rel="noreferrer">View site <ArrowUpRight size={14} /></a></div></header>
      <main className="admin-main-inner">
        {loading ? <div className="workspace-loading"><span className="loader-mark"><span /></span><p>Opening your studio…</p></div> :
          error ? <div className="admin-load-error"><span className="empty-icon"><MessageSquareText size={22} /></span><h2>Your workspace couldn’t load.</h2><p>{error}</p><button className="admin-button admin-button-primary" onClick={() => { setError(""); setLoading(true); loadWorkspace().catch(item => setError(item.message)).finally(() => setLoading(false)); }}>Try again <ArrowUpRight size={15} /></button></div> :
            !content ? <div className="admin-load-error"><h2>There’s no site content yet.</h2><button className="admin-button admin-button-primary" onClick={() => window.location.reload()}>Reload workspace</button></div> :
              nav === "overview" ? <Overview content={content} leads={leads} onNavigate={setNav} /> :
                nav === "inquiries" ? <Inquiries leads={leads} onRefresh={loadWorkspace} notify={notify} /> :
                  <ContentManager key={nav} section={nav} content={content} onSaveSection={saveSection} notify={notify} />}
      </main>
      <footer className="admin-footer"><span>CODECANVAS ADMIN / ALL CHANGES GO LIVE IMMEDIATELY</span><span>MADE WITH CARE <span className="footer-heart">✳</span></span></footer>
    </div>
    <AnimatePresence>{toast && <motion.div className={`admin-toast ${toast.type === "error" ? "toast-error" : ""}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><span>{toast.type === "error" ? <X size={15} /> : <Check size={15} />}</span>{toast.message}</motion.div>}</AnimatePresence>
  </div>;
}

export default Admin;
