import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import HireMindHeroScene from "../components/HireMindHeroScene";

const navigation = [
  ["Platform", "#platform"],
  ["Intelligence", "#intelligence"],
  ["Workflows", "#workflows"],
  ["Overview", "#overview"],
];

const metrics = [
  { value: 1248, suffix: "+", label: "Candidate profiles", note: "Illustrative demo data" },
  { value: 32, suffix: "", label: "Active roles", note: "Illustrative demo data" },
  { value: 486, suffix: "", label: "Applications in view", note: "Illustrative demo data" },
  { value: 82, suffix: "%", label: "Role skill signal", note: "Example match only" },
];

const workflow = [
  { number: "01", title: "Resume parsing", text: "Extract job-related experience and skill evidence from a candidate's resume." },
  { number: "02", title: "Skill extraction", text: "Normalize role criteria and surface equivalent language for human review." },
  { number: "03", title: "Evidence matching", text: "Compare role criteria with source excerpts and make gaps visible." },
  { number: "04", title: "Interview planning", text: "Create a consistent guide so each conversation tests the same competencies." },
];

const pipeline = [
  ["Applied", "08", "violet"],
  ["In review", "05", "blue"],
  ["Interview", "03", "cyan"],
  ["Offer", "01", "white"],
];

function Counter({ value, suffix = "" }) {
  const node = useRef(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    const element = node.current;
    if (!element) return undefined;
    if (!("IntersectionObserver" in window)) {
      setCount(value);
      return undefined;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      observer.disconnect();
      if (reduced.matches) {
        setCount(value);
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / 1150, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={node} aria-label={`${value}${suffix}`}>{count.toLocaleString()}{suffix}</span>;
}

function useScrollReveal() {
  useEffect(() => {
    const items = document.querySelectorAll(".hm-reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }
    document.documentElement.classList.add("hm-js");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("hm-js");
    };
  }, []);
}

function PlatformPreview() {
  return (
    <div className="hm-dashboard" aria-label="Illustrative HireMind dashboard preview">
      <div className="hm-dashboard-top">
        <div className="hm-dashboard-brand"><span className="hm-brand-mark">H</span><span>HIREMIND <small>RECRUITMENT WORKSPACE</small></span></div>
        <span className="hm-demo-label">ILLUSTRATIVE PREVIEW</span>
      </div>
      <div className="hm-dashboard-heading"><div><p className="hm-eyebrow">MONDAY / PIPELINE OVERVIEW</p><h3>Good morning, team.</h3></div><span className="hm-date-chip">All roles · Demo</span></div>
      <div className="hm-dashboard-stats">
        {[["Open roles", "12", "+2 this month"], ["Candidates", "486", "Demo records"], ["Interviews", "08", "This week"]].map(([title, value, note]) => (
          <article key={title}><p>{title}</p><strong>{value}</strong><span>{note}</span></article>
        ))}
      </div>
      <div className="hm-pipeline">
        <div className="hm-pipeline-title"><span>APPLICATION PIPELINE</span><span>SAMPLE COUNTS</span></div>
        {pipeline.map(([label, value, color]) => (
          <div className="hm-pipeline-row" key={label}><span className={`hm-pipeline-dot ${color}`}/><span>{label}</span><div className="hm-pipeline-track"><i style={{ width: `${Math.max(18, Number(value) * 9)}%` }}/></div><b>{value}</b></div>
        ))}
      </div>
      <p className="hm-dashboard-foot">Preview only. Values are illustrative and are not connected to your live workspace.</p>
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  useScrollReveal();

  return (
    <>
      <Head>
        <title>HireMind AI | Intelligent recruitment, with people in control</title>
        <meta name="description" content="Explore an evidence-led hiring workspace for candidates, recruiters and administrators." />
        <meta name="theme-color" content="#03040b" />
      </Head>
      <main className="hm-experience">
        <header className="hm-nav">
          <Link href="/" className="hm-logo" aria-label="HireMind home"><span className="hm-logo-glyph">H</span><span>HIREMIND<small>INTELLIGENT RECRUITMENT</small></span></Link>
          <nav className={menuOpen ? "hm-links is-open" : "hm-links"} aria-label="Main navigation">
            {navigation.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <Link href="/login" className="hm-mobile-login" onClick={() => setMenuOpen(false)}>Log in</Link>
          </nav>
          <div className="hm-nav-actions"><Link href="/login" className="hm-login">Log in</Link><Link href="/register" className="hm-button hm-button-small">Get started <span>↗</span></Link></div>
          <button className="hm-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><span/><span/></button>
        </header>

        <section id="home" className="hm-hero">
          <div className="hm-hero-grid" aria-hidden="true"/><div className="hm-hero-glow" aria-hidden="true"/>
          <div className="hm-hero-copy">
            <p className="hm-eyebrow hm-enter"><span className="hm-live-dot"/> HIREMIND INTELLIGENCE / 01</p>
            <h1 className="hm-title hm-enter hm-delay-one">THE FUTURE OF<br/>INTELLIGENT<br/><em>RECRUITMENT.</em></h1>
            <p className="hm-hero-description hm-enter hm-delay-two">Discover, evaluate and connect with the right talent through intelligent, evidence-led recruitment.</p>
            <div className="hm-hero-actions hm-enter hm-delay-two"><Link href="/login" className="hm-button">Explore platform <span>↗</span></Link><a className="hm-text-link" href="#platform">See how it works <span>↓</span></a></div>
            <div className="hm-human-review hm-enter hm-delay-two"><span className="hm-review-icon">✳</span><span>Human review at every decision</span></div>
          </div>
          <div className="hm-hero-art">
            <div className="hm-orbit hm-orbit-one" aria-hidden="true"/><div className="hm-orbit hm-orbit-two" aria-hidden="true"/>
            <HireMindHeroScene />
            <div className="hm-float-card hm-float-left"><span className="hm-card-kicker">CANDIDATE SIGNAL</span><strong>Evidence ready</strong><span className="hm-card-meta"><i/> Role criteria mapped</span></div>
            <div className="hm-float-card hm-float-right"><span className="hm-card-kicker">HIRING STAGE</span><strong>Interview plan</strong><span className="hm-card-meta">Human-led review ↗</span></div>
            <div className="hm-hero-index">01 <i/> 08</div>
          </div>
          <div className="hm-scroll-note"><span>SCROLL TO EXPLORE</span><i/></div>
        </section>

        <section id="platform" className="hm-section hm-intro">
          <div className="hm-section-top"><span>02 / THE PLATFORM</span><span>ONE CLEAR HIRING JOURNEY</span></div>
          <div className="hm-intro-layout">
            <h2 className="hm-display hm-reveal">ONE PLATFORM.<br/><span>FOR SMARTER</span><br/>HIRING.</h2>
            <div className="hm-intro-side hm-reveal"><p className="hm-lead">Bring candidate profiles, role criteria and interview planning into one considered workspace.</p><p className="hm-copy">HireMind helps teams see the evidence behind a match, keep candidates informed and coordinate a consistent hiring process. People stay in charge of every decision.</p><Link href="/register" className="hm-arrow-link">Explore the platform <span>↗</span></Link></div>
          </div>
          <div className="hm-role-strip hm-reveal"><span>BUILT FOR</span><span>CANDIDATES</span><i/><span>RECRUITERS</span><i/><span>ADMINISTRATORS</span></div>
        </section>

        <section id="signals" className="hm-stats-section">
          <div className="hm-section hm-stats-inner">
            <div className="hm-section-top"><span>03 / LIVE PLATFORM VIEW</span><span className="hm-demo-label">ILLUSTRATIVE DEMO DATA</span></div>
            <div className="hm-stats-heading hm-reveal"><h2 className="hm-display">A CLEARER VIEW<br/><span>OF EVERY SIGNAL.</span></h2><p>Sample values show how platform summaries can be presented. They are not live performance claims.</p></div>
            <div className="hm-metric-grid">
              {metrics.map((metric, index) => <article className="hm-metric hm-reveal" key={metric.label} style={{ "--metric-delay": `${index * 90}ms` }}><span className="hm-metric-number"><Counter value={metric.value} suffix={metric.suffix}/></span><span className="hm-metric-label">{metric.label}</span><span className="hm-metric-note">{metric.note}</span><span className="hm-metric-spark" aria-hidden="true"/></article>)}
            </div>
          </div>
        </section>

        <section id="intelligence" className="hm-section hm-intelligence">
          <div className="hm-section-top"><span>04 / RECRUITMENT INTELLIGENCE</span><span>ROLE-RELATED EVIDENCE, MADE CLEAR</span></div>
          <div className="hm-intel-heading hm-reveal"><p className="hm-eyebrow">FROM RESUME TO CONVERSATION</p><h2 className="hm-display">MAKE THE<br/><span>SIGNAL VISIBLE.</span></h2><p>Organize relevant information. Keep the person reviewing it responsible for what happens next.</p></div>
          <div className="hm-workflow-list">
            {workflow.map((item) => <article className="hm-workflow-item hm-reveal" key={item.number}><span className="hm-workflow-number">{item.number}</span><h3>{item.title}</h3><p>{item.text}</p><span className="hm-workflow-arrow">↗</span></article>)}
          </div>
          <p className="hm-fairness-note"><span>✳</span> AI-supported evidence is a review aid. HireMind does not make hiring decisions.</p>
        </section>

        <section id="workflows" className="hm-section hm-signal-section">
          <div className="hm-section-top"><span>05 / A MORE CONSIDERED PROCESS</span><span>SET CRITERIA / REVIEW / CONNECT</span></div>
          <div className="hm-signal-layout">
            <div className="hm-signal-copy hm-reveal"><p className="hm-eyebrow">BETTER CONTEXT FOR EVERY CONVERSATION</p><h2 className="hm-display">TALENT IS<br/>MORE THAN<br/><em>A NUMBER.</em></h2><p className="hm-copy">A match signal should point back to the role criteria and the evidence that supports it. Recruiters can review context, verify gaps and bring consistent questions to the interview.</p><Link href="/ai-agent" className="hm-arrow-link">Open recruiter agent <span>↗</span></Link></div>
            <div className="hm-signal-cards">
              {[["01", "ROLE CRITERIA", "Clear skills and expectations, visible before review."], ["02", "SOURCE EVIDENCE", "Resume excerpts show where a skill signal came from."], ["03", "HUMAN REVIEW", "Interviewers decide what the evidence means." ]].map(([number, title, text]) => <article className="hm-signal-card hm-reveal" key={number}><span>{number} / {title}</span><div className="hm-signal-line"/><p>{text}</p><span className="hm-signal-glyph" aria-hidden="true">✳</span></article>)}
            </div>
          </div>
        </section>

        <section id="overview" className="hm-overview-section">
          <div className="hm-section hm-overview">
            <div className="hm-section-top"><span>06 / PLATFORM OVERVIEW</span><span className="hm-demo-label">SAMPLE UI / NOT LIVE DATA</span></div>
            <div className="hm-overview-head hm-reveal"><div><p className="hm-eyebrow">ONE CONNECTED WORKSPACE</p><h2 className="hm-display">KEEP THE<br/><span>PROCESS MOVING.</span></h2></div><p>Candidate profiles, job management, applications and interview details live in one place. Sign in to use the actual workspace.</p></div>
            <PlatformPreview />
            <div className="hm-module-links hm-reveal"><Link href="/find-jobs"><span>01</span> Candidate portal <b>↗</b></Link><Link href="/jobs"><span>02</span> Role management <b>↗</b></Link><Link href="/applications"><span>03</span> Application pipeline <b>↗</b></Link><Link href="/interviews"><span>04</span> Interview coordination <b>↗</b></Link></div>
          </div>
        </section>

        <section className="hm-section hm-performance">
          <div className="hm-section-top"><span>07 / PERFORMANCE SNAPSHOT</span><span>ILLUSTRATIVE DEMO DATA</span></div>
          <div className="hm-performance-grid">
            <div className="hm-performance-copy hm-reveal"><p className="hm-eyebrow">A PRACTICAL VIEW OF THE WORK</p><h2 className="hm-display">SEE THE<br/><span>WHOLE JOURNEY.</span></h2><p>Use the dashboard to follow roles and application stages. The figures at right are sample values for the design preview, not measured product results.</p></div>
            <div className="hm-stage-card hm-reveal"><div className="hm-stage-head"><span>APPLICATION STAGES</span><span>DEMO</span></div>{pipeline.map(([label, value, color], index) => <div className="hm-stage-row" key={label}><span className="hm-stage-name"><i className={color}/>{label}</span><div className="hm-stage-meter"><i style={{ width: `${Math.max(15, 80 - index * 17)}%` }}/></div><b>{value}</b></div>)}<p>Sample records only · no live hiring decisions</p></div>
          </div>
        </section>

        <section className="hm-final-cta">
          <div className="hm-final-glow" aria-hidden="true"/><div className="hm-final-ring hm-ring-one" aria-hidden="true"/><div className="hm-final-ring hm-ring-two" aria-hidden="true"/>
          <div className="hm-final-content hm-reveal"><span className="hm-eyebrow">08 / PEOPLE FIRST RECRUITMENT</span><div className="hm-final-symbol">✳</div><h2 className="hm-display">BUILD YOUR<br/><em>FUTURE TEAM.</em></h2><p>Give people better context to find the right next step.</p><Link href="/register" className="hm-button">Open HireMind AI <span>↗</span></Link></div>
          <div className="hm-final-foot"><Link href="/" className="hm-logo"><span className="hm-logo-glyph">H</span><span>HIREMIND<small>INTELLIGENT RECRUITMENT</small></span></Link><span>PEOPLE FIRST / HUMAN REVIEW ALWAYS</span><Link href="/login">Already have an account? Sign in ↗</Link></div>
        </section>
      </main>
    </>
  );
}
