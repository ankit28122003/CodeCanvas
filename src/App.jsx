import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronDown,
  Command, Menu, MoveUpRight, X, Sparkles, Plus, Minus, Globe2, CircleHelp
} from "lucide-react";
import { api } from "./api";
import Admin from "./Admin";

const iconMap = {
  PanelsTopLeft: Command,
  Workflow: Sparkles,
  ChartNoAxesCombined: Globe2,
  TrendingUp: MoveUpRight
};

function Logo({ site, inverse = false }) {
  return (
    <a className={`brand ${inverse ? "brand-inverse" : ""}`} href="/" aria-label={`${site.brand} home`}>
      {site.logoUrl && <img src={site.logoUrl} alt="" />}
      <span>{site.brand}</span>
    </a>
  );
}

function AccentTitle({ text }) {
  const [before, after] = (text || "").split("|", 2);
  return <>{before}{after !== undefined && <> <span>{after}</span></>}</>;
}

function Reveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title, copy, light = false }) {
  return (
    <div className={`section-heading ${light ? "section-heading-light" : ""}`}>
      <span className="eyebrow"><i />{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

function Header({ site }) {
  const [open, setOpen] = useState(false);
  const links = [[site.navServices, "/services"], [site.navWork, "/work"], [site.navApproach, "/approach"], [site.navPricing, "/pricing"], [site.navAudit || "Free audit", "/site-audit"]];
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Logo site={site} inverse />
        <nav className={`main-nav ${open ? "nav-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, href]) => <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="nav-mobile-cta" href="/contact" onClick={() => setOpen(false)}>{site.navContact} <ArrowUpRight size={15} /></a>
        </nav>
        <a className="button button-dark nav-cta" href="/contact">{site.navContact} <ArrowUpRight size={16} /></a>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}

function Hero({ site }) {
  const title = site.headline || "Build what moves your business forward.";
  return (
    <section className="hero" id="top">
      <div className="hero-orb hero-orb-one" />
      <div className="hero-orb hero-orb-two" />
      <div className="container hero-layout">
        <div className="hero-copy">
          <motion.div className="hero-kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="status-dot" /> {site.heroBadge}
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.06 }}>
            {title.split(" ").map((word, i) => <span className={i >= Math.max(0, title.split(" ").length - 3) ? "headline-accent" : ""} key={`${word}-${i}`}>{word} </span>)}
          </motion.h1>
          <motion.p className="hero-description" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.68, delay: 0.17 }}>
            {site.description}
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.62, delay: 0.27 }}>
            <a href="/contact" className="button button-lime">{site.primaryCta} <ArrowUpRight size={17} /></a>
            <a href="/work" className="text-link">{site.secondaryCta} <ArrowDownRight size={17} /></a>
          </motion.div>
          <motion.div className="hero-meta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: 0.45 }}>
            <div className="avatar-stack" aria-hidden="true"><span>C</span><span>+</span><span>↗</span></div>
            <span>{site.heroNote}</span>
          </motion.div>
        </div>
        <motion.div className="hero-art" initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}>
          <div className="hero-art-top"><span><i /> {site.eyebrow}</span><span>{site.heroArtMeta}</span></div>
          <div className="art-canvas">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="art-sun"><span /></div>
            <div className="art-cross art-cross-one">+</div><div className="art-cross art-cross-two">+</div>
            <div className="art-word">Make<br /><em>meaning.</em></div>
            <div className="art-index">CC — 001 <span>▲</span></div>
            <div className="art-pill">{site.heroArtBadge}</div>
          </div>
          <div className="hero-art-bottom"><span>{site.heroArtFooter}</span><span>01 — 04</span></div>
          <div className="hero-sticker"><Sparkles size={16} /> Made for momentum</div>
        </motion.div>
      </div>
      <div className="hero-bottom container">
        <span>SCROLL TO EXPLORE</span><ArrowDown size={16} />
        <span className="hero-bottom-right">{site.tagline}</span>
      </div>
    </section>
  );
}

function Intro({ site, stats }) {
  return (
    <section className="intro-section section-pad">
      <div className="container intro-grid">
        <Reveal><span className="eyebrow eyebrow-dark"><i /> {site.aboutEyebrow}</span></Reveal>
        <Reveal delay={0.06}>
          <div className="intro-main">
            <h2><AccentTitle text={site.aboutTitle} /></h2>
            <p>{site.footerStatement}</p>
            <a href="#approach" className="underlined-link">A little about how we work <ArrowRight size={16} /></a>
          </div>
        </Reveal>
        <Reveal className="intro-stats" delay={0.12}>
          <div className="stats-grid">
            {stats.map((item, index) => <div className="stat-item" key={item.id || item.label}>
              <span className="stat-index">0{index + 1} / {String(stats.length).padStart(2, "0")}</span>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Services({ services, site }) {
  return (
    <section className="services-section section-pad" id="services">
      <div className="container">
        <Reveal><SectionHeading eyebrow={site.servicesEyebrow} title={<AccentTitle text={site.servicesTitle} />} copy={site.servicesDescription} /></Reveal>
        <div className="service-grid">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon] || Command;
            return <Reveal key={service.id || service.title} delay={index * 0.07}>
              <article className={`service-card ${service.featured ? "service-featured" : ""}`}>
                <div className="service-top"><span>{service.number}</span><Icon size={22} strokeWidth={1.6} /></div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="tag-row">{(service.tags || []).map(tag => <span key={tag}>{tag}</span>)}</div>
                <a className="service-arrow" href={`/services/${service.slug || service.id}`} aria-label={`Explore ${service.title}`}><ArrowUpRight size={18} /></a>
              </article>
            </Reveal>;
          })}
        </div>
      </div>
    </section>
  );
}

function Work({ projects, site }) {
  const sortedProjects = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  return (
    <section className="work-section section-pad" id="work">
      <div className="container">
        <div className="work-heading">
          <Reveal><SectionHeading eyebrow={site.workEyebrow} title={<AccentTitle text={site.workTitle} />} /></Reveal>
          <Reveal delay={0.12}><p className="work-side-copy">{site.workDescription}</p></Reveal>
        </div>
        <div className="project-grid">
          {sortedProjects.map((project, index) => <Reveal className={`project-shell project-shell-${index + 1}`} key={project.id || project.title} delay={index * 0.08}>
            <article className={`project-card project-visual-${index % 3}`}>
              {project.image ? <img className="project-image" src={project.image} alt="" /> : <div className={`project-art project-art-${index % 3}`}>
                {index % 3 === 0 && <><div className="shop-window"><div className="shop-nav"><span>{project.title.split(" ")[0].toUpperCase()} / STUDIO</span><span>MENU&nbsp;&nbsp; BAG (0)</span></div><div className="shop-hero"><span>THE NEW<br />EVERYDAY.</span><div className="shop-product"><i /><b>FORM<br />FOLLOWS<br />FEELING.</b></div></div><div className="shop-footer">OBJECTS WITH INTENTION <span>DISCOVER THE COLLECTION ↗</span></div></div></>}
                {index % 3 === 1 && <><div className="dashboard-art"><div className="dashboard-sidebar"><b>◈</b><i /><i /><i /><i /></div><div className="dashboard-main"><div className="dash-top">Your overview <span>•••</span></div><div className="dash-total">Good morning <b>✳</b><strong>Here’s the big picture.</strong></div><div className="dash-numbers"><span>Revenue <b>₹8.4L</b></span><span>Projects <b>28</b></span></div><div className="dash-chart"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div></div></>}
                {index % 3 === 2 && <><div className="flow-art"><div className="flow-node flow-trigger">New enquiry <span>↗</span></div><div className="flow-connector" /><div className="flow-node flow-action">Understand the need <span>✦</span></div><div className="flow-connector" /><div className="flow-node flow-done">A thoughtful reply <span>✓</span></div><div className="flow-caption">LESS REPETITION. MORE ROOM.</div></div></>}
              </div>}
              <div className="project-overlay">
                <span className="project-label">{project.category}</span>
                <span className="project-index">0{index + 1}</span>
              </div>
            </article>
            <div className="project-info">
              <div><a className="project-title-link" href={`/work/${project.slug || project.id}`}><h3>{project.title}</h3></a><p>{project.summary}</p>{project.outcome && <span className="project-outcome">{project.outcome}</span>}{project.tags?.length > 0 && <div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}</div>
              <div className="project-action">
                {project.liveUrl || project.caseUrl ? <a href={project.liveUrl || project.caseUrl} target="_blank" rel="noreferrer" aria-label={`View ${project.title}`}><ArrowUpRight size={17} /></a> : <span className="concept-badge">{project.outcome?.toLowerCase().includes("concept") ? "CONCEPT" : "COMING SOON"}</span>}
              </div>
            </div>
          </Reveal>)}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ items }) {
  if (!items.length) return null;
  return <section className="testimonial-section section-pad">
    <div className="container">
      <Reveal><span className="eyebrow eyebrow-dark"><i /> KIND WORDS, REAL PEOPLE</span></Reveal>
      <div className="testimonial-grid">{items.map((item, index) => <Reveal key={item.id || item.name} delay={index * 0.06}>
        <blockquote className="testimonial-card"><span className="quote-mark">“</span><p>{item.quote}</p><footer>{item.image && <img src={item.image} alt="" />}<span><b>{item.name}</b><small>{item.role}</small></span></footer></blockquote>
      </Reveal>)}</div>
    </div>
  </section>;
}

function Approach({ process, site }) {
  return (
    <section className="approach-section section-pad" id="approach">
      <div className="container approach-layout">
        <Reveal><div className="approach-intro">
          <span className="eyebrow"><i /> {site.approachEyebrow}</span>
          <h2><AccentTitle text={site.approachTitle} /></h2>
          <p>{site.approachDescription}</p>
          <a href="/contact" className="button button-lime">Let’s find your next step <ArrowUpRight size={16} /></a>
        </div></Reveal>
        <div className="process-list">
          {process.map((step, index) => <Reveal key={step.id || step.title} delay={index * 0.06}>
            <article className="process-item">
              <span className="process-number">{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.description}</p></div>
              <ArrowUpRight className="process-arrow" size={18} />
            </article>
          </Reveal>)}
        </div>
      </div>
    </section>
  );
}

function Industries({ industries, site }) {
  return <section className="industries-section">
    <div className="container industries-inner">
      <Reveal><div><span className="eyebrow eyebrow-dark"><i /> {site.industriesEyebrow}</span><h2><AccentTitle text={site.industriesTitle} /></h2></div></Reveal>
      <div className="industry-list">{industries.map((item, index) => <Reveal key={item.id || item.title} delay={index * 0.05}>
        <article className="industry-item"><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><ArrowUpRight size={17} /></article>
      </Reveal>)}</div>
    </div>
  </section>;
}

function Pricing({ packages, site }) {
  return <section className="pricing-section section-pad" id="pricing">
    <div className="container">
      <Reveal><SectionHeading eyebrow={site.pricingEyebrow} title={<AccentTitle text={site.pricingTitle} />} copy={site.pricingDescription} /></Reveal>
      <div className="pricing-grid">{packages.map((item, index) => <Reveal key={item.id || item.name} delay={index * 0.06}>
        <article className={`price-card ${item.featured ? "price-featured" : ""}`}>
          <div className="price-card-top"><span>{item.name}</span>{item.featured && <span className="popular-tag">A GOOD FIT</span>}</div>
          <strong className="price-value">{item.price}</strong>
          <p>{item.description}</p>
          <div className="price-divider" />
          <ul>{(item.bullets || []).map(line => <li key={line}><Check size={15} />{line}</li>)}</ul>
          <a className={item.featured ? "button button-lime" : "button button-outline"} href={`/contact?service=${encodeURIComponent(item.name)}`}>Talk about this <ArrowUpRight size={16} /></a>
        </article>
      </Reveal>)}</div>
      <p className="price-note"><CircleHelp size={15} /> Introductory starting prices. Final scope, third-party costs, taxes and timelines are agreed in a written proposal.</p>
    </div>
  </section>;
}

function FAQs({ faqs, site }) {
  const [open, setOpen] = useState(0);
  return <section className="faq-section section-pad">
    <div className="container faq-layout">
      <Reveal><div className="faq-intro"><span className="eyebrow eyebrow-dark"><i /> {site.faqEyebrow}</span><h2><AccentTitle text={site.faqTitle} /></h2><p>{site.faqDescription}</p><a className="underlined-link" href="/contact">Ask us directly <ArrowRight size={16} /></a></div></Reveal>
      <div className="faq-list">{faqs.map((faq, index) => <Reveal key={faq.id || faq.question} delay={index * 0.04}>
        <article className={`faq-item ${open === index ? "faq-open" : ""}`}>
          <button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}><span>{faq.question}</span>{open === index ? <Minus size={17} /> : <Plus size={17} />}</button>
          <AnimatePresence initial={false}>{open === index && <motion.div className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}><p>{faq.answer}</p></motion.div>}</AnimatePresence>
        </article>
      </Reveal>)}</div>
    </div>
  </section>;
}

function Contact({ site, services }) {
  const [state, setState] = useState({ status: "idle", message: "" });
  const preferredService = new URLSearchParams(window.location.search).get("service") || "";
  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setState({ status: "sending", message: "" });
    try {
      const result = await api("/leads", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
      setState({ status: "success", message: result.message });
      formElement.reset();
    } catch (error) {
      setState({ status: "error", message: error.message });
    }
  }
  return <section className="contact-section section-pad" id="contact">
    <div className="container contact-layout">
      <Reveal><div className="contact-copy">
        <span className="eyebrow"><i /> {site.contactEyebrow}</span>
        <h2><AccentTitle text={site.contactTitle} /></h2>
        <p>{site.contactDescription}</p>
        <div className="contact-links">
          {site.email && <a href={`mailto:${site.email}`}><span>EMAIL US</span>{site.email}<ArrowUpRight size={16} /></a>}
          {site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}><span>CALL US</span>{site.phone}<ArrowUpRight size={16} /></a>}
          {site.whatsapp && <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><span>WHATSAPP</span>Start a conversation<ArrowUpRight size={16} /></a>}
          <div className="contact-location"><span>BASED IN</span>{site.location}</div>
        </div>
      </div></Reveal>
      <Reveal delay={0.12}><form className="inquiry-form" onSubmit={submit}>
        <div className="form-heading"><span>01 — A LITTLE ABOUT YOUR PROJECT</span><span>ALL FIELDS MARKED * REQUIRED</span></div>
        <div className="form-row">
          <label>Your name *<input name="name" autoComplete="name" placeholder="How should we address you?" required minLength="2" maxLength="120" /></label>
          <label>Business name<input name="business" autoComplete="organization" placeholder="If you have one" maxLength="160" /></label>
        </div>
        <div className="form-row">
          <label>Email address *<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength="254" /></label>
          <label>WhatsApp number<input name="whatsapp" autoComplete="tel" placeholder="Optional" maxLength="32" /></label>
        </div>
        <div className="form-row">
          <label>What can we help with? *<select name="service" defaultValue={preferredService} required><option value="" disabled>Choose a service</option>{preferredService && !services.some(service => service.title === preferredService) && <option value={preferredService}>{preferredService}</option>}{services.map(service => <option value={service.title} key={service.id}>{service.title}</option>)}<option value="Website audit consultation">Website audit consultation</option><option value="Something else">Something else</option></select><ChevronDown className="select-chevron" size={16} /></label>
          <label>Estimated budget<select name="budget" defaultValue=""><option value="">Not sure yet</option><option>Under ₹10,000</option><option>₹10,000 – ₹25,000</option><option>₹25,000 – ₹50,000</option><option>₹50,000+</option></select><ChevronDown className="select-chevron" size={16} /></label>
        </div>
        <label>Tell us a little about the project *<textarea name="description" rows="4" placeholder="What are you hoping to make easier, better or possible?" required minLength="10" maxLength="5000" /></label>
        <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex="-1" autoComplete="off" /></label>
        <div className="form-bottom">
          <label className="timeline-label">Ideal timeline<select name="timeline" defaultValue=""><option value="">Flexible</option><option>As soon as possible</option><option>Within a month</option><option>1–3 months</option><option>Just exploring</option></select></label>
          <button className="button button-lime" type="submit" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Send your enquiry"} <ArrowUpRight size={16} /></button>
        </div>
        {state.message && <p className={`form-message ${state.status}`} role="status">{state.message}</p>}
        <p className="privacy-note">Your details stay with our team. We’ll only use them to respond to your enquiry.</p>
      </form></Reveal>
    </div>
  </section>;
}

function Footer({ site, socials }) {
  const socialLinks = [
    ["Instagram", socials.instagram],
    ["LinkedIn", socials.linkedin],
    ["Facebook", socials.facebook],
    ["YouTube", socials.youtube]
  ].filter(([, href]) => href);
  return <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand"><Logo site={site} inverse /><p>{site.footerStatement}</p><span className="footer-location"><i /> {site.location}</span></div>
      <div className="footer-column"><span>{site.footerExplore}</span><a href="/services">{site.navServices}</a><a href="/work">{site.workEyebrow}</a><a href="/approach">{site.navApproach}</a><a href="/industries">Industries</a><a href="/pricing">{site.navPricing}</a><a href="/faq">FAQs</a><a href="/site-audit">{site.navAudit || "Free website audit"}</a></div>
      <div className="footer-column"><span>{site.footerSayHello}</span>{site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}{site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}>{site.phone}</a>}{socialLinks.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={13} /></a>)}<a href="/contact">{site.navContact} <ArrowUpRight size={13} /></a></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} {site.brand}. Made with intention.</span><span>IDEAS INTO DIGITAL REALITY.</span><a href="/admin">Admin access <ArrowUpRight size={12} /></a></div>
  </footer>;
}

function PageFrame({ content, children }) {
  return <><Header site={content.site} /><main>{children}</main><Footer site={content.site} socials={content.socials || {}} /></>;
}

function PageHero({ eyebrow, title, description, children }) {
  return <section className="public-page-hero">
    <div className="container public-page-hero-inner">
      <span className="eyebrow"><i /> {eyebrow}</span>
      <h1><AccentTitle text={title} /></h1>
      <p>{description}</p>
      {children}
    </div>
  </section>;
}

function HomePage({ content }) {
  const { site } = content;
  const services = content.services || [];
  return <>
    <Hero site={site} />
    <Intro site={site} stats={content.stats || []} />
    <Services services={services} site={site} />
    <Work projects={content.projects || []} site={site} />
    <Testimonials items={content.testimonials || []} />
    <Approach process={content.process || []} site={site} />
    <Industries industries={content.industries || []} site={site} />
    <Pricing packages={content.packages || []} site={site} />
    <FAQs faqs={content.faqs || []} site={site} />
    <AuditCallout site={site} />
    <Contact site={site} services={services} />
  </>;
}

function ServicesPage({ content }) {
  const { site } = content;
  return <PageFrame content={content}>
    <PageHero eyebrow={site.servicesPageEyebrow} title={site.servicesPageTitle} description={site.servicesPageDescription}>
      <a className="button button-lime" href="/contact">{site.primaryCta} <ArrowUpRight size={16} /></a>
    </PageHero>
    <section className="page-section">
      <div className="container service-detail-grid">{(content.services || []).map((service, index) => {
        const Icon = iconMap[service.icon] || Command;
        return <article className="service-detail-card" key={service.id || service.title}>
          <div className="service-detail-top"><span>{service.number || String(index + 1).padStart(2, "0")}</span><Icon size={20} /></div>
          <h2>{service.title}</h2><p>{service.description}</p>
          {service.startingPrice && <span className="service-starting-price">{service.startingPrice}</span>}
          <div className="tag-row">{(service.tags || []).map(tag => <span key={tag}>{tag}</span>)}</div>
          <a className="underlined-link" href={`/services/${service.slug || service.id}`}>Explore this service <ArrowRight size={15} /></a>
        </article>;
      })}</div>
    </section>
    <AuditCallout site={site} />
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> NOT SURE WHAT YOU NEED?</span><h2>Let’s find the right<br />place to begin.</h2></div><a className="button button-dark" href="/contact">Talk through your project <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function ServiceDetailPage({ content, slug }) {
  const { site } = content;
  const service = (content.services || []).find(item => (item.slug || item.id) === slug);
  if (!service) return <NotFound content={content} />;
  const Icon = iconMap[service.icon] || Command;
  return <PageFrame content={content}>
    <PageHero eyebrow={`${service.number || "—"} / ${service.title}`} title={service.title} description={service.longDescription || service.description}>
      <a className="button button-lime" href={`/contact?service=${encodeURIComponent(service.title)}`}>Discuss this service <ArrowUpRight size={16} /></a>
    </PageHero>
    <section className="page-section service-overview">
      <div className="container service-overview-grid">
        <div className="service-overview-main"><span className="eyebrow eyebrow-dark"><i /> WHAT THIS CAN LOOK LIKE</span><h2>A practical solution,<br /><span>built around your goals.</span></h2>
          <p>{service.longDescription || service.description}</p>
          <div className="service-outcome-grid">{(service.outcomes || []).map((outcome, index) => <div className="service-outcome" key={outcome}><span>0{index + 1}</span><p>{outcome}</p></div>)}</div>
        </div>
        <aside className="service-sidebar"><div className="service-sidebar-icon"><Icon size={22} /></div><span className="admin-eyebrow">A GOOD FIT FOR</span><p>{service.idealFor || "Teams looking for a thoughtful, clearly scoped digital solution."}</p>{service.startingPrice && <div className="service-sidebar-price"><span>STARTING POINT</span><strong>{service.startingPrice}</strong><small>Final scope and pricing confirmed in a written proposal.</small></div>}</aside>
      </div>
    </section>
    <section className="page-section service-deliverables-section"><div className="container service-two-column">
      <div><span className="eyebrow eyebrow-dark"><i /> WHAT WE CAN DELIVER</span><h2>Made useful.<br /><span>Made to fit.</span></h2></div>
      <ul className="large-check-list">{(service.deliverables || []).map(item => <li key={item}><Check size={17} />{item}</li>)}</ul>
    </div></section>
    {service.process?.length > 0 && <section className="page-section service-process-section"><div className="container"><span className="eyebrow"><i /> HOW WE APPROACH IT</span><div className="service-step-grid">{service.process.map((step, index) => <article key={step}><span>0{index + 1}</span><p>{step}</p></article>)}</div></div></section>}
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> READY WHEN YOU ARE</span><h2>Let’s make this<br />work for you.</h2></div><a className="button button-dark" href={`/contact?service=${encodeURIComponent(service.title)}`}>Book a conversation <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function ProjectsPage({ content }) {
  const { site } = content;
  const projects = [...(content.projects || [])].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  return <PageFrame content={content}>
    <PageHero eyebrow={site.workPageEyebrow} title={site.workPageTitle} description={site.workPageDescription} />
    <section className="page-section"><div className="container case-study-list">{projects.map((project, index) => <article className="case-study-row" key={project.id || project.title}>
      <div className={`case-study-art project-art-${index % 3}`}>{project.image ? <img src={project.image} alt="" /> : <div className="case-art-placeholder"><span>{project.category || "DIGITAL EXPERIENCE"}</span><strong>{project.title}</strong><small>{project.outcome?.toUpperCase()}</small></div>}<span className="case-study-number">0{index + 1}</span></div>
      <div className="case-study-copy"><span className="eyebrow eyebrow-dark"><i /> {project.category}</span><h2>{project.title}</h2><p>{project.summary}</p>{project.outcome && <span className="project-outcome">{project.outcome}</span>}<div className="project-tags">{(project.tags || []).map(tag => <span key={tag}>{tag}</span>)}</div><a className="underlined-link" href={`/work/${project.slug || project.id}`}>Read the project story <ArrowRight size={15} /></a></div>
    </article>)}</div></section>
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> HAVE SOMETHING IN MIND?</span><h2>Your project could<br />be next.</h2></div><a className="button button-dark" href="/contact">Start a conversation <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function ProjectDetailPage({ content, slug }) {
  const { site } = content;
  const project = (content.projects || []).find(item => (item.slug || item.id) === slug);
  if (!project) return <NotFound content={content} />;
  return <PageFrame content={content}>
    <PageHero eyebrow={project.category || site.workPageEyebrow} title={project.title} description={project.summary}>
      {project.liveUrl && <a className="button button-lime" href={project.liveUrl} target="_blank" rel="noreferrer">Visit live project <ArrowUpRight size={16} /></a>}
    </PageHero>
    {project.image && <div className="container case-hero-image"><img src={project.image} alt="" /></div>}
    <section className="page-section"><div className="container case-story">
      {project.outcome && <div className="case-disclaimer"><Sparkles size={16} /><span>{project.outcome}</span></div>}
      <article><span className="eyebrow eyebrow-dark"><i /> THE CHALLENGE</span><h2>What needed<br /><span>to work better.</span></h2><p>{project.challenge || project.summary}</p></article>
      <article><span className="eyebrow eyebrow-dark"><i /> THE APPROACH</span><h2>A considered<br /><span>way forward.</span></h2><p>{project.solution || project.summary}</p></article>
      <article className="case-result"><span className="eyebrow eyebrow-dark"><i /> THE RESULT / PROJECT NOTE</span><p>{project.resultDetail || project.outcome || "Project details will be shared here as they become available."}</p></article>
      {project.caseUrl && <a className="button button-outline" href={project.caseUrl} target="_blank" rel="noreferrer">View external case study <ArrowUpRight size={15} /></a>}
    </div></section>
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> YOUR TURN</span><h2>Let’s make something<br />meaningful.</h2></div><a className="button button-dark" href="/contact">Tell us about your project <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function ApproachPage({ content }) {
  const { site } = content;
  return <PageFrame content={content}>
    <PageHero eyebrow={site.approachPageEyebrow} title={site.approachPageTitle} description={site.approachPageDescription}>
      <a className="button button-lime" href="/contact">Talk to the team <ArrowUpRight size={16} /></a>
    </PageHero>
    <section className="page-section"><div className="container approach-detail-list">{(content.process || []).map((step, index) => <article className="approach-detail-item" key={step.id || step.title}>
      <span className="approach-detail-number">{step.number || `0${index + 1}`}</span><div className="approach-detail-copy"><h2>{step.title}</h2><p>{step.detail || step.description}</p>{step.deliverables?.length > 0 && <ul>{step.deliverables.map(item => <li key={item}>{item}</li>)}</ul>}</div><ArrowUpRight size={18} />
    </article>)}</div></section>
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> CLEAR FROM DAY ONE</span><h2>Good work begins<br />with a good chat.</h2></div><a className="button button-dark" href="/contact">Start a conversation <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function IndustriesPage({ content }) {
  const { site } = content;
  return <PageFrame content={content}>
    <PageHero eyebrow={site.industriesPageEyebrow} title={site.industriesPageTitle} description={site.industriesPageDescription} />
    <section className="page-section"><div className="container industry-detail-grid">{(content.industries || []).map((industry, index) => <article className="industry-detail-card" key={industry.id || industry.title}>
      <span className="eyebrow eyebrow-dark"><i /> 0{index + 1} / {industry.title}</span><h2>{industry.title}</h2><p>{industry.detail || industry.description}</p><ul>{(industry.solutions || []).map(item => <li key={item}><ArrowUpRight size={14} />{item}</li>)}</ul><a className="underlined-link" href={`/contact?service=${encodeURIComponent(industry.title)}`}>Discuss your needs <ArrowRight size={15} /></a>
    </article>)}</div></section>
  </PageFrame>;
}

function PricingPage({ content }) {
  return <PageFrame content={content}>
    <PageHero eyebrow={content.site.pricingPageEyebrow} title={content.site.pricingPageTitle} description={content.site.pricingPageDescription} />
    <Pricing packages={content.packages || []} site={content.site} />
    <section className="pricing-clarity"><div className="container pricing-clarity-inner"><span className="eyebrow eyebrow-dark"><i /> WHAT THE STARTING PRICE MEANS</span><p>Starting prices are an invitation to scope a useful solution—not a promise that every project has the same cost. Hosting, domains, third-party subscriptions, taxes and out-of-scope work are agreed separately in writing.</p><a className="underlined-link" href="/faq">Read common questions <ArrowRight size={15} /></a></div></section>
  </PageFrame>;
}

function FAQPage({ content }) {
  return <PageFrame content={content}>
    <PageHero eyebrow={content.site.faqPageEyebrow} title={content.site.faqPageTitle} description={content.site.faqPageDescription} />
    <FAQs faqs={content.faqs || []} site={content.site} />
    <section className="page-bottom-cta"><div className="container page-bottom-cta-inner"><div><span className="eyebrow eyebrow-dark"><i /> STILL HAVE A QUESTION?</span><h2>We’re happy to<br />talk it through.</h2></div><a className="button button-dark" href="/contact">Get in touch <ArrowUpRight size={16} /></a></div></section>
  </PageFrame>;
}

function ContactPage({ content }) {
  return <PageFrame content={content}>
    <PageHero eyebrow={content.site.contactEyebrow} title={content.site.contactTitle} description={content.site.contactDescription} />
    <Contact site={content.site} services={content.services || []} />
  </PageFrame>;
}

function AuditCallout({ site }) {
  return <section className="audit-callout"><div className="container audit-callout-inner"><div className="audit-callout-mark"><span>CC</span><i /></div><div className="audit-callout-copy"><span className="eyebrow"><i /> {site.auditCalloutEyebrow || "A FREE FIRST LOOK"}</span><h2>{site.auditCalloutTitle || "Give your website a little check-up."}</h2><p>{site.auditCalloutDescription || "See practical opportunities across mobile readiness, search basics, accessibility and speed."}</p></div><a className="button button-lime" href="/site-audit">{site.auditCalloutButton || "Get your free site audit"} <ArrowUpRight size={16} /></a></div></section>;
}

function SiteAuditPage({ content }) {
  const [url, setUrl] = useState("");
  const [audit, setAudit] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setStatus("checking");
    setError("");
    setAudit(null);
    try {
      const result = await api("/audit", { method: "POST", body: JSON.stringify({ url }) });
      setAudit(result);
      setStatus("done");
    } catch (requestError) {
      setError(requestError.message);
      setStatus("error");
    }
  }
  return <PageFrame content={content}>
    <PageHero eyebrow={content.site.auditPageEyebrow} title={content.site.auditPageTitle} description={content.site.auditPageDescription}>
      <span className="audit-free-badge"><Check size={14} /> FREE · NO SIGN-UP</span>
    </PageHero>
    <section className="audit-tool-section"><div className="container audit-tool-layout">
      <div className="audit-tool-copy"><span className="eyebrow eyebrow-dark"><i /> YOUR WEBSITE, ONE URL AWAY</span><h2>Useful signals.<br /><span>Clear next steps.</span></h2><p>We check one public page for key technical and content fundamentals. It’s a quick starting point—not a replacement for a full performance or security review.</p><div className="audit-scope-list"><span><Check size={14} /> Search metadata</span><span><Check size={14} /> Mobile readiness</span><span><Check size={14} /> Accessibility hints</span><span><Check size={14} /> Response speed</span></div></div>
      <form className="audit-form" onSubmit={submit}><label htmlFor="audit-url">Website URL</label><div className="audit-input-row"><input id="audit-url" type="url" required value={url} onChange={event => setUrl(event.target.value)} placeholder={content.site.auditInputHint} autoComplete="url" /><button className="button button-dark" disabled={status === "checking"}>{status === "checking" ? <><span className="audit-spinner" /> Checking…</> : <>Run free audit <ArrowUpRight size={15} /></>}</button></div><p>Only enter a public website you’re authorized to review. No account or payment required.</p>{error && <div className="audit-error" role="alert">{error}</div>}</form>
    </div></section>
    {status === "checking" && <div className="container audit-loading-card" aria-live="polite"><div className="audit-spinner audit-spinner-large" /><div><b>Taking a careful look…</b><span>Checking the page and a couple of standard site files. This usually takes a few seconds.</span></div></div>}
    {audit && <section className="audit-results-section" aria-live="polite"><div className="container">
      <div className="audit-results-head"><div><span className="eyebrow eyebrow-dark"><i /> YOUR QUICK AUDIT</span><h2>Here’s what we found.</h2><a href={audit.url} target="_blank" rel="noreferrer">{audit.url} <ArrowUpRight size={13} /></a></div><button className="admin-button admin-button-quiet" onClick={() => { setAudit(null); setStatus("idle"); }}>Check another URL</button></div>
      <div className="audit-score-grid"><div className="audit-score-card"><div className="audit-score-ring" style={{ "--audit-score": `${audit.score}%` }}><div><strong>{audit.score}</strong><span>OUT OF 100</span></div></div><div><b>{audit.summary}</b><span>Checked {new Date(audit.checkedAt).toLocaleString()}</span></div></div>
        <div className="audit-result-list">{audit.checks.map(check => <article className={`audit-result audit-${check.status}`} key={check.id}><div className="audit-result-icon">{check.status === "good" ? <Check size={15} /> : check.status === "warning" ? <CircleHelp size={15} /> : <X size={15} />}</div><div><span>{check.category}</span><h3>{check.label}</h3><p>{check.detail}</p><small>{check.recommendation}</small></div><b>{check.status === "good" ? "GOOD" : check.status === "warning" ? "REVIEW" : "FIX"}</b></article>)}</div>
      </div>
      <div className="audit-results-cta"><div><span className="eyebrow"><i /> WANT A HUMAN REVIEW?</span><h3>Let’s turn the findings into a plan.</h3><p>Book a no-pressure consultation and we’ll talk through the improvements that matter most to your business.</p></div><a className="button button-lime" href={`/contact?service=${encodeURIComponent("Website audit consultation")}`}>{content.site.auditCta} <ArrowUpRight size={16} /></a></div>
    </div></section>}
    <div className="container audit-disclaimer"><CircleHelp size={15} /><p>{content.site.auditDisclaimer}</p></div>
  </PageFrame>;
}

function NotFound({ content }) {
  return <PageFrame content={content}><section className="not-found-page"><div className="container"><span className="eyebrow eyebrow-dark"><i /> 404 / PAGE NOT FOUND</span><h1>This page took<br />a different route.</h1><p>The page may have moved, or the link may be out of date.</p><a className="button button-dark" href="/">Back to homepage <ArrowRight size={16} /></a></div></section></PageFrame>;
}

function Site({ content }) {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  let slug = path.split("/").pop() || "";
  try {
    slug = decodeURIComponent(slug);
  } catch {
    return <NotFound content={content} />;
  }
  if (path === "/") return <PageFrame content={content}><HomePage content={content} /></PageFrame>;
  if (path === "/services") return <ServicesPage content={content} />;
  if (path.startsWith("/services/")) return <ServiceDetailPage content={content} slug={slug} />;
  if (path === "/work") return <ProjectsPage content={content} />;
  if (path.startsWith("/work/")) return <ProjectDetailPage content={content} slug={slug} />;
  if (path === "/approach") return <ApproachPage content={content} />;
  if (path === "/industries") return <IndustriesPage content={content} />;
  if (path === "/pricing") return <PricingPage content={content} />;
  if (path === "/faq") return <FAQPage content={content} />;
  if (path === "/contact") return <ContactPage content={content} />;
  if (path === "/site-audit") return <SiteAuditPage content={content} />;
  return <NotFound content={content} />;
}

function App() {
  const isAdmin = window.location.pathname.startsWith("/admin");
  const [content, setContent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAdmin) return;
    api("/content")
      .then(setContent)
      .catch((requestError) => setError(requestError.message));
  }, [isAdmin]);

  useEffect(() => {
    if (content?.site?.brand) {
      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      let slug = path.split("/").pop() || "";
      try {
        slug = decodeURIComponent(slug);
      } catch {
        slug = "";
      }
      const service = path.startsWith("/services/") && content.services?.find(item => (item.slug || item.id) === slug);
      const project = path.startsWith("/work/") && content.projects?.find(item => (item.slug || item.id) === slug);
      const pageMetadata = {
        "/services": ["servicesPageTitle", "servicesPageDescription"],
        "/work": ["workPageTitle", "workPageDescription"],
        "/approach": ["approachPageTitle", "approachPageDescription"],
        "/industries": ["industriesPageTitle", "industriesPageDescription"],
        "/pricing": ["pricingPageTitle", "pricingPageDescription"],
        "/faq": ["faqPageTitle", "faqPageDescription"],
        "/contact": ["contactTitle", "contactDescription"],
        "/site-audit": ["auditPageTitle", "auditPageDescription"]
      }[path];
      const routeTitle = service?.title || project?.title || (pageMetadata && content.site[pageMetadata[0]]) || content.site.tagline;
      const routeDescription = service?.longDescription || service?.description || project?.summary ||
        (pageMetadata && content.site[pageMetadata[1]]) || content.site.description;
      document.title = `${routeTitle.replace("|", " ")} — ${content.site.brand}`;
      const description = document.querySelector('meta[name="description"]');
      if (description) description.setAttribute("content", routeDescription);
    }
  }, [content]);

  if (isAdmin) return <Admin />;
  if (error) return <div className="load-state"><div><span className="eyebrow eyebrow-dark"><i /> CONNECTION ISSUE</span><h1>We couldn’t load the site.</h1><p>{error} Please check the server and database, then try again.</p><button className="button button-dark" onClick={() => window.location.reload()}>Try again <ArrowRight size={16} /></button></div></div>;
  if (!content) return <div className="loading-screen"><div className="loader-mark"><span /></div><span>CODECANVAS / LOADING</span></div>;
  return <Site content={content} />;
}

export default App;
