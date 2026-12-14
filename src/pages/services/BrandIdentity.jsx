import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// Keep this export name and filename to preserve the existing router import.
// Change PAGE_PATH only if you move the page to a dedicated lead-generation route.
const PAGE_PATH = "/services/brand-identity";
const STRATEGY_PATH = "/contact";
const AD_BUDGET = 1250;
const MANAGEMENT = 250;
const TOTAL = AD_BUDGET + MANAGEMENT;
const BENCHMARK = "https://www.wordstream.com/blog/facebook-ads-benchmarks-2026";
const MEDIA = `${import.meta.env.BASE_URL}lead-generation/`;

// Job values are rounded examples of Angi 2026 national project averages.
// CPL, close rate and contribution margin are editable modeling assumptions,
// NOT measured niche averages or Techuvo campaign results.
const trades = {
  plumbing: { name: "Plumbing", job: "Water heater replacement", cpl: 45, close: 20, value: 1350, margin: 40, source: "https://www.angi.com/articles/how-much-does-water-heater-installation-cost.htm" },
  hvac: { name: "HVAC", job: "HVAC system replacement", cpl: 65, close: 10, value: 7500, margin: 30, source: "https://www.angi.com/articles/insider-s-price-guide-new-heating-and-cooling-system.htm" },
  roofing: { name: "Roofing", job: "Roof replacement", cpl: 80, close: 8, value: 9600, margin: 30, source: "https://www.angi.com/articles/how-much-does-roof-replacement-cost.htm" },
  cleaning: { name: "Cleaning", job: "One-time deep cleaning", cpl: 30, close: 25, value: 260, margin: 45, source: "https://www.angi.com/articles/deep-cleaning-house-cost.htm" },
  landscaping: { name: "Landscaping", job: "Landscaping installation project", cpl: 50, close: 15, value: 3500, margin: 35, source: "https://www.angi.com/articles/how-much-does-landscaping-cost.htm" },
  remodeling: { name: "Remodeling", job: "Bathroom remodel", cpl: 100, close: 6, value: 12200, margin: 30, source: "https://www.angi.com/articles/how-much-does-bathroom-remodel-cost.htm" },
};
const steps = [
  ["Understand your business", "We identify your services, target locations, ideal customers and acquisition goals."],
  ["Build & launch", "We develop advertising creatives, lead capture forms and targeted campaigns."],
  ["Deliver customer opportunities", "Incoming inquiries are routed directly to your business for follow-up."],
  ["Optimize & improve", "We monitor campaign performance, lead quality and acquisition costs, using your feedback to improve the campaign."],
];
const responsibilities = {
  ours: ["Advertising strategy and campaign management", "Custom advertising creatives", "Geographic targeting", "Lead capture and initial filtering", "Direct lead delivery", "Ongoing performance optimization"],
  yours: ["Promptly contact incoming leads", "Further qualify prospective customers", "Schedule consultations and estimates", "Close sales and fulfill services", "Provide feedback on lead quality"],
};
const fit = ["Have the capacity to take on additional customers.", "Have someone available to follow up with inquiries.", "Understand the value of investing in customer acquisition.", "Are prepared to invest $1,500 into their initial campaign."];
const faqs = [
  ["Do you guarantee a specific number of leads?", "No. Markets, seasons, offers and customer behavior vary. We continuously optimize for lead volume, relevance and acquisition costs, but cannot guarantee a specific result."],
  ["Where does my advertising budget go?", "Your dedicated $1,250 advertising budget is allocated toward paid campaigns promoting your services within your target market. The introductory $250 management fee is separate."],
  ["How will I receive my leads?", "Incoming inquiries are delivered through the agreed lead delivery system, such as CRM or email notifications. We confirm the workflow before launch."],
  ["Do you close the leads for me?", "No. We generate customer opportunities and capture relevant information. Your team handles follow-up, final qualification and closing."],
  ["Am I locked into a long-term contract?", "No. The initial partnership is a 30-day pilot. Continuation and standard management pricing are discussed and agreed upon before enrollment."],
  ["Who owns the advertising assets?", "Advertising assets are owned and managed by Techuvo. Access, lead delivery, data handling and any other asset terms are clarified before enrollment."],
  ["Will all the leads become paying customers within 30 days?", "No. Some inquiries will not qualify or convert. Larger projects may take weeks or months to close and complete. The calculator models potential revenue from the cohort of leads, not cash guaranteed during the pilot."],
];
// Static Tailwind strings for production scanning.
const colors = ["bg-[#ffdf80]", "bg-[#aeecef]", "bg-[#ddd2fa]", "bg-[#ffc1b8]", "bg-[#bfead3]", "bg-[#ffdf80]"];
const frame = "border-[3px] border-slate-950 shadow-[6px_7px_0_#0f172a]";
const primary = "inline-flex min-h-14 items-center justify-center gap-3 rounded-full border-[3px] border-slate-950 bg-[#ffe465] px-5 py-3 text-center text-sm font-black text-slate-950 shadow-[5px_6px_0_#0f172a] transition hover:-translate-y-0.5 hover:bg-[#ffda40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
const secondary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[2px] border-slate-950 bg-white px-5 py-3 text-center text-sm font-black text-slate-950 shadow-[4px_4px_0_#0f172a] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";
const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const one = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
const multiple = (n) => `${n.toFixed(1)}×`;
const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));

function calculate({ cpl, close, value, margin }) {
  const leads = AD_BUDGET / Math.max(1, cpl);
  const jobs = leads * close / 100;
  const revenue = jobs * value;
  const perJob = value * margin / 100;
  const contribution = jobs * perJob;
  return { leads, jobs, revenue, contribution, net: contribution - TOTAL,
    roas: revenue / AD_BUDGET, allInReturn: revenue / TOTAL,
    cac: jobs > 0 ? TOTAL / jobs : null,
    breakEvenJobs: perJob > 0 ? Math.ceil(TOTAL / perJob) : null,
    maxCpl: perJob * close / 100 * AD_BUDGET / TOTAL,
  };
}
function Eyebrow({ children }) { return <p className="text-[11px] font-black uppercase tracking-[0.2em] sm:text-xs">{children}</p>; }
function Heading({ children, className = "" }) { return <h2 className={`mt-3 text-[clamp(2rem,5vw,4.2rem)] font-black leading-[0.98] tracking-[-0.055em] ${className}`}>{children}</h2>; }
function Copy({ children, className = "" }) { return <p className={`text-base font-medium leading-relaxed text-slate-600 sm:text-lg ${className}`}>{children}</p>; }
function Section({ id, background = "bg-[#fff8e9]", children }) { return <section id={id} className={`scroll-mt-24 border-t-[3px] border-slate-950 ${background}`}><div className="mx-auto w-full max-w-[86rem] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">{children}</div></section>; }
function StrategyButton({ children = "Get my custom lead generation strategy", className = "" }) { return <a href="#apply" className={`${primary} ${className}`}>{children}<span aria-hidden="true">↗</span></a>; }
function CheckList({ items }) { return <ul className="mt-6 space-y-3">{items.map((item) => <li key={item} className="flex items-start gap-3 text-sm font-semibold leading-6 sm:text-base"><span aria-hidden="true" className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-slate-950 bg-[#a7eed0] text-xs font-black">✓</span><span>{item}</span></li>)}</ul>; }
function Metric({ value, label, description, color, dark = false }) { return <article className={`${frame} min-w-0 p-4 sm:p-6 ${dark ? "bg-slate-950 text-white" : color}`}><p className="break-words text-3xl font-black leading-none tracking-[-0.055em] sm:text-4xl">{value}</p><h3 className="mt-3 text-sm font-black sm:text-base">{label}</h3>{description && <p className={`mt-2 text-xs font-medium leading-relaxed sm:text-sm ${dark ? "text-slate-300" : "text-slate-600"}`}>{description}</p>}</article>; }
function ProofImage({ file, title, description }) {
  const [status, setStatus] = useState("loading");
  return <article className={`${frame} min-w-0 overflow-hidden bg-white`}>
    {status !== "missing" && <img src={`${MEDIA}${file}`} alt={title} loading="lazy" onLoad={() => setStatus("ready")} onError={() => setStatus("missing")} className="block max-h-[30rem] w-full border-b-[3px] border-slate-950 object-contain bg-slate-100" />}
    <div className="p-5"><Eyebrow>{status === "ready" ? "Campaign screenshot" : "What we track"}</Eyebrow><h3 className="mt-2 text-xl font-black tracking-tight">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>{status === "missing" && <p className="mt-3 text-xs font-semibold text-slate-500">Screenshot not currently published.</p>}</div>
  </article>;
}
function NumberField({ label, value, onChange, min, max, suffix, step = 1 }) {
  return <label className="block min-w-0"><span className="block text-sm font-black">{label}</span><div className="mt-2 flex min-w-0 items-center border-2 border-slate-950 bg-white focus-within:ring-2 focus-within:ring-slate-500"><input type="number" inputMode="decimal" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value === "" ? "" : e.target.value)} onBlur={() => onChange(clamp(value, min, max))} className="w-full min-w-0 bg-transparent px-3 py-3 text-lg font-black outline-none"/><span className="shrink-0 px-3 text-xs font-bold text-slate-500">{suffix}</span></div></label>;
}
function Calculator() {
  const [trade, setTrade] = useState("plumbing");
  const [inputs, setInputs] = useState(() => ({ ...trades.plumbing }));
  const selectTrade = (key) => { setTrade(key); setInputs({ ...trades[key] }); };
  const update = (key, value) => setInputs((prev) => ({ ...prev, [key]: value }));
  const model = { cpl: clamp(inputs.cpl, 1, 5000), close: clamp(inputs.close, 0, 100), value: clamp(inputs.value, 0, 1000000), margin: clamp(inputs.margin, 0, 100) };
  const r = calculate(model);
  const downside = calculate({ ...model, cpl: model.cpl * 1.5, close: model.close * 0.5 });
  const cards = [
    [money(AD_BUDGET), "Dedicated ad spend", "Plus $250 first-month management."],
    [money(model.cpl), "Cost per inquiry", "Assumed advertising cost per raw lead."],
    [one(r.leads), "Expected inquiries", "Advertising budget ÷ cost per lead."],
    [`${one(model.close)}%`, "Lead-to-customer rate", "Out of all inquiries, including those that do not qualify."],
    [one(r.jobs), "Expected customers", "Statistical estimate, not guaranteed jobs."],
    [money(model.value), "Average job revenue", "Your average collected revenue per acquired customer."],
  ];
  return <Section id="calculator">
    <div className="max-w-4xl"><Eyebrow>01 / The acquisition model</Eyebrow><Heading>What could $1,250 in advertising <span className="text-[#d83e49]">generate?</span></Heading><Copy className="mt-5">Select your industry and adjust the numbers to match your business. See what it takes to recover your full $1,500 campaign cost — before committing to a pilot.</Copy></div>
    <div className="mt-9 grid gap-7 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
      <div className={`${frame} bg-[#ddd2fa] p-5 sm:p-7`}>
        <Eyebrow>Your business</Eyebrow>
        <label className="mt-5 block text-sm font-black" htmlFor="trade-select">Select your industry</label><select id="trade-select" value={trade} onChange={(e) => selectTrade(e.target.value)} className="mt-2 w-full min-w-0 border-2 border-slate-950 bg-white px-3 py-3 text-lg font-black">{Object.entries(trades).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}</select>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-slate-600">Example service: {trades[trade].job}. Change the job value for the services you actually advertise.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <NumberField label="Cost per lead" value={inputs.cpl} min={1} max={5000} suffix="USD" onChange={(v) => update("cpl", v)} />
          <NumberField label="Lead-to-sale rate" value={inputs.close} min={0} max={100} suffix="%" onChange={(v) => update("close", v)} />
          <NumberField label="Average job revenue" value={inputs.value} min={0} max={1000000} suffix="USD" onChange={(v) => update("value", v)} />
          <NumberField label="Job contribution margin" value={inputs.margin} min={0} max={100} suffix="%" onChange={(v) => update("margin", v)} />
        </div>
        <p className="mt-4 text-xs font-semibold leading-relaxed text-slate-600">Margin means revenue remaining after direct job costs (labor, materials, subcontractors, etc.), before this campaign's costs and fixed overhead.</p>
        <button type="button" onClick={() => selectTrade(trade)} className="mt-5 border-b-2 border-slate-950 pb-1 text-sm font-black">Reset example numbers ↺</button>
        <div className="mt-5 border-t-2 border-slate-950 pt-4 text-xs leading-relaxed text-slate-700"><p>Market reference: $42.95 per home-improvement Meta lead, <a href={BENCHMARK} target="_blank" rel="noreferrer" className="font-bold underline">WordStream 2026</a>. This is a broad category, not a quote for your trade.</p><p className="mt-2">Job price example: <a href={trades[trade].source} target="_blank" rel="noreferrer" className="font-bold underline">Angi 2026 national project data</a>, rounded. All CPL presets, closing rates and margins are illustrative assumptions.</p></div>
      </div>
      <div aria-live="polite" className="min-w-0 space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-5">{cards.map(([v, label, desc], i) => <Metric key={label} value={v} label={label} description={desc} color={colors[i]} />)}</div>
        <div className={`${frame} bg-slate-950 p-5 text-white sm:p-7`}><Eyebrow>Modeled campaign economics</Eyebrow><div className="mt-5 grid gap-5 sm:grid-cols-2"><div><p className="text-4xl font-black tracking-tight text-[#a7eed0] sm:text-5xl">{money(r.revenue)}</p><p className="mt-2 text-sm font-bold">Potential job revenue</p></div><div><p className="text-4xl font-black tracking-tight text-[#ffe465] sm:text-5xl">{multiple(r.roas)}</p><p className="mt-2 text-sm font-bold">Revenue / ad spend (ROAS)</p></div></div><div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/20 pt-5"><div><p className="text-xl font-black">{r.cac === null ? "—" : money(r.cac)}</p><p className="mt-1 text-xs text-slate-300">All-in cost per customer</p></div><div><p className="text-xl font-black">{multiple(r.allInReturn)}</p><p className="mt-1 text-xs text-slate-300">Revenue / full $1,500 cost</p></div><div><p className="text-xl font-black">{money(r.contribution)}</p><p className="mt-1 text-xs text-slate-300">Contribution before marketing</p></div><div><p className={`text-xl font-black ${r.net >= 0 ? "text-[#a7eed0]" : "text-[#ffc1b8]"}`}>{money(r.net)}</p><p className="mt-1 text-xs text-slate-300">Contribution after campaign cost*</p></div></div></div>
        <div className={`${frame} bg-[#bfead3] p-5`}><Eyebrow>Break-even target</Eyebrow><h3 className="mt-2 text-2xl font-black tracking-tight">{r.breakEvenJobs === null ? "No break-even at this margin" : `${r.breakEvenJobs.toLocaleString()} completed ${r.breakEvenJobs === 1 ? "job" : "jobs"} to recover campaign cost`}</h3><p className="mt-2 text-sm leading-relaxed">At the selected closing rate and margin, the modeled maximum break-even ad cost per lead is <strong>{money(r.maxCpl)}</strong>.</p></div>
        <div className={`${frame} bg-[#ffc1b8] p-5`}><Eyebrow>Downside scenario / stress test</Eyebrow><p className="mt-2 text-sm leading-relaxed">If lead costs rise 50% and your closing rate is cut in half, the same budget models {one(downside.leads)} inquiries, {one(downside.jobs)} customers and <strong>{money(downside.net)}</strong> in contribution after the campaign cost.</p></div>
        <p className="text-xs font-medium leading-relaxed text-slate-600">*Not net profit: excludes fixed overhead, taxes and other sales costs. Fractional customer counts represent expected values, not actual jobs. Revenue assumes completed, collected jobs from the leads generated; it may arrive after the 30-day pilot. Zero sales are possible. This is a planning illustration, not a forecast or guarantee.</p>
      </div>
    </div>
    <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t-[3px] border-slate-950 pt-6 sm:flex-row sm:items-center"><p className="max-w-2xl text-lg font-black">Once real lead costs, close rates and margins are measured, we can make better-informed decisions about the next dollar of spend.</p><StrategyButton className="w-full shrink-0 sm:w-auto">Discuss my numbers</StrategyButton></div>
  </Section>;
}

function BrandIdentity() {
  useEffect(() => {
    const title = document.title;
    document.title = "Home Service Lead Generation | 30-Day Pilot | Techuvo";
    const cleanups = [];
    const setHead = (selector, tag, attrs, field, value) => {
      let el = document.querySelector(selector); const created = !el;
      if (created) { el = document.createElement(tag); Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k,v)); document.head.appendChild(el); }
      const old = el.getAttribute(field); el.setAttribute(field, value);
      cleanups.push(() => { if (created) el.remove(); else if (old === null) el.removeAttribute(field); else el.setAttribute(field, old); });
    };
    setHead('meta[name="description"]', "meta", { name: "description" }, "content", "Fully managed lead generation for home-service businesses. Start with a $1,500 pilot, including $1,250 in advertising and $250 introductory management.");
    setHead('link[rel="canonical"]', "link", { rel: "canonical" }, "href", `https://techuvo.dev${PAGE_PATH}`);
    return () => { document.title = title; cleanups.forEach((fn) => fn()); };
  }, []);
  return <div className="min-h-screen overflow-x-clip bg-[#fff8e9] pb-24 text-slate-950 lg:pb-0" style={{ fontFamily: 'inherit' }}>
    <section className="relative" style={{ backgroundImage: "linear-gradient(rgba(15,23,42,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,.035) 1px, transparent 1px)", backgroundSize: "32px 32px" }}>
      <div className="mx-auto flex max-w-[94rem] items-center justify-between gap-3 px-5 py-5 sm:px-8 lg:px-12"><Link to="/" className="flex items-center gap-3 font-black tracking-tight" aria-label="Techuvo company home"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-[3px] border-slate-950 bg-[#2bbdcc] shadow-[3px_4px_0_#0f172a]">T</span><span>Techuvo LLC</span></Link><Link to="/" className={`${secondary} !min-h-10 !px-3 !py-2 text-xs sm:text-sm`}>Company site ↗</Link></div>
      <div className="mx-auto grid max-w-[94rem] items-center gap-10 px-5 pb-14 pt-7 sm:px-8 sm:pb-20 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14 lg:px-12 lg:pt-12">
        <div><Eyebrow>Fully managed lead generation / Home services</Eyebrow><h1 className="mt-5 text-[clamp(2.75rem,7vw,6.6rem)] font-black leading-[0.93] tracking-[-0.065em]">We generate the <span className="text-[#d83e49]">opportunities.</span><br/>You close the deals.</h1><Copy className="mt-6 max-w-2xl">Stop relying solely on referrals and inconsistent customer inquiries. Techuvo builds and manages targeted campaigns designed to connect your business with homeowners interested in your services.</Copy><p className="mt-5 text-lg font-black tracking-tight">$1,500 first-month investment <span className="block text-sm font-semibold text-slate-600 sm:inline">· $250 management + $1,250 ad spend</span></p><div className="mt-7 max-w-xl"><StrategyButton className="w-full"/><a href="#calculator" className={`${secondary} mt-3 w-full`}>See what your budget could generate ↓</a></div><p className="mt-6 text-xs font-bold leading-relaxed text-slate-600 sm:text-sm">Plumbing · HVAC · Roofing · Cleaning · Landscaping · Remodeling &amp; more</p></div>
        <div className={`${frame} relative rounded-[1.8rem] bg-[#aeecef] p-4 sm:p-6`}><div className="rounded-[1.1rem] border-[3px] border-slate-950 bg-white p-5 sm:p-7"><div className="flex items-center justify-between gap-2 border-b-2 border-slate-950 pb-4"><Eyebrow>30-day pilot</Eyebrow><span className="rounded-full border-2 border-slate-950 bg-[#bfead3] px-3 py-1 text-[10px] font-black uppercase">First month</span></div><p className="mt-5 text-[clamp(3rem,8vw,5.4rem)] font-black leading-none tracking-[-0.07em]">$1,500</p><p className="mt-2 font-black">Total initial investment</p><div className="mt-6 space-y-3"><div className="flex items-center justify-between gap-3 border-2 border-slate-950 bg-[#ffdf80] p-4"><span className="text-sm font-black">Dedicated ad budget</span><strong className="text-2xl tracking-tight">$1,250</strong></div><div className="flex items-center justify-between gap-3 border-2 border-slate-950 bg-[#ddd2fa] p-4"><span className="text-sm font-black">Introductory management</span><strong className="text-2xl tracking-tight">$250</strong></div></div><div className="mt-5 flex h-4 overflow-hidden border-2 border-slate-950" aria-label="83.3 percent ad spend, 16.7 percent management"><div className="bg-[#ffdf80]" style={{width: `${AD_BUDGET/TOTAL*100}%`}}/><div className="flex-1 border-l-2 border-slate-950 bg-[#ddd2fa]"/></div><p className="mt-3 text-xs font-bold leading-relaxed text-slate-600">83% of your initial budget goes toward paid advertising. No long-term commitment.</p></div></div>
      </div>
    </section>
    <Section background="bg-[#ddd2fa]"><div className="grid gap-8 lg:grid-cols-2 lg:items-center"><div><Eyebrow>Built for customer acquisition</Eyebrow><Heading>Your business needs customers, <span className="text-[#b92d3e]">not just clicks.</span></Heading><Copy className="mt-5">We focus on relevant customer inquiries within your service area, delivered directly to your business. No complicated ad platforms to manage or creatives to develop yourself.</Copy></div><div className="grid gap-4"><article className={`${frame} bg-[#aeecef] p-5`}><Eyebrow>Techuvo handles the marketing</Eyebrow><h3 className="mt-2 text-2xl font-black tracking-tight">Target → capture → deliver</h3><p className="mt-2 text-sm font-medium leading-relaxed">Campaigns, creatives and initial lead filtering designed around your services and location.</p></article><article className={`${frame} bg-[#ffe465] p-5`}><Eyebrow>Your team handles sales</Eyebrow><h3 className="mt-2 text-2xl font-black tracking-tight">Contact → qualify → close</h3><p className="mt-2 text-sm font-medium leading-relaxed">Respond promptly, schedule estimates and turn the right opportunities into completed jobs.</p></article></div></div></Section>
    <Calculator />
    <Section background="bg-[#aeecef]"><Eyebrow>02 / Campaign activity</Eyebrow><Heading>Real campaigns. Real lead activity.</Heading><Copy className="mt-5 max-w-3xl">We use targeted advertising, lead capture and direct delivery systems. Our approach is built around measurable performance, continuous testing and feedback on lead quality.</Copy><div className="mt-8 grid gap-6 md:grid-cols-2"><ProofImage file="meta-dashboard.jpg" title="Advertising campaign dashboard" description="Spend, cost per lead, campaign performance and testing."/><ProofImage file="lead-activity.jpg" title="Incoming lead activity" description="Captured inquiries and their follow-up status."/></div><p className="mt-5 text-xs font-semibold leading-relaxed text-slate-600">Any published screenshots show historical activity, not a promise of future performance. Lead inquiries are not the same as closed sales.</p></Section>
    <Section><Eyebrow>03 / Our process</Eyebrow><Heading>How it works.</Heading><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([name, text], i) => <article key={name} className={`${frame} ${colors[i]} p-5 sm:p-6`}><p className="text-3xl font-black tracking-tight">0{i+1}</p><h3 className="mt-5 text-2xl font-black leading-tight tracking-tight">{name}</h3><p className="mt-3 text-sm font-medium leading-relaxed">{text}</p></article>)}</div></Section>
    <Section background="bg-[#ddd2fa]"><Eyebrow>04 / Clear responsibilities</Eyebrow><Heading>One partnership. Two roles.</Heading><div className="mt-8 grid gap-6 md:grid-cols-2"><article className={`${frame} bg-[#aeecef] p-6 sm:p-8`}><h3 className="text-3xl font-black tracking-tight">Our responsibility</h3><CheckList items={responsibilities.ours}/></article><article className={`${frame} bg-[#ffe465] p-6 sm:p-8`}><h3 className="text-3xl font-black tracking-tight">Your responsibility</h3><CheckList items={responsibilities.yours}/></article></div><p className="mt-8 max-w-4xl text-2xl font-black leading-tight tracking-tight sm:text-3xl">Our job is to generate opportunities and customer interest. Your team's job is to convert those opportunities into revenue.</p></Section>
    <Section id="pilot"><Eyebrow>05 / The offer</Eyebrow><Heading>Start with a 30-day pilot.</Heading><div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.9fr]"><article className={`${frame} bg-[#ffdf80] p-6 sm:p-8`}><p className="text-6xl font-black leading-none tracking-[-0.07em] sm:text-7xl">$1,500</p><p className="mt-2 text-lg font-black">Total initial investment</p><div className="mt-7 space-y-5"><div className="border-t-2 border-slate-950 pt-5"><h3 className="text-2xl font-black tracking-tight">$250 — First-month management</h3><p className="mt-2 text-sm leading-relaxed">Campaign setup, creative development, management, lead delivery and optimization.</p></div><div className="border-t-2 border-slate-950 pt-5"><h3 className="text-2xl font-black tracking-tight">$1,250 — Advertising budget</h3><p className="mt-2 text-sm leading-relaxed">Allocated toward paid campaigns promoting your services.</p></div></div></article><article className={`${frame} bg-white p-6 sm:p-8`}><h3 className="text-2xl font-black tracking-tight">Everything you need to launch</h3><CheckList items={["Fully managed advertising", "Transparent budget allocation", "Direct lead delivery", "Performance tracking", "No long-term commitment"]}/><StrategyButton className="mt-7 w-full">Request my custom strategy</StrategyButton></article></div><p className="mt-6 max-w-4xl text-sm leading-relaxed text-slate-600">Advertising assets are owned and managed by Techuvo. Lead volume, acquisition costs and sales outcomes vary by market, budget and sales performance. Renewal and standard pricing are agreed upon before enrollment.</p></Section>
    <Section background="bg-[#bfead3]"><div className="grid gap-7 lg:grid-cols-2 lg:items-center"><div><Eyebrow>06 / A good fit</Eyebrow><Heading>Built for businesses ready to grow.</Heading><Copy className="mt-5">Our service is best suited for established home-service businesses with the ability to act on the opportunities they receive.</Copy></div><article className={`${frame} bg-white p-6 sm:p-8`}><CheckList items={fit}/></article></div></Section>
    <Section><Eyebrow>07 / Before you start</Eyebrow><Heading>Frequently asked questions.</Heading><div className="mt-8 grid gap-3">{faqs.map(([question, answer]) => <details key={question} className="group border-[2px] border-slate-950 bg-white px-5 py-4 open:shadow-[4px_4px_0_#0f172a]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black sm:text-lg">{question}<span aria-hidden="true" className="text-xl group-open:rotate-45">+</span></summary><p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-600 sm:text-base">{answer}</p></details>)}</div></Section>
    <Section id="apply" background="bg-[#ddd2fa]"><div className={`${frame} bg-slate-950 p-6 text-white sm:p-10 lg:p-14`}><Eyebrow>08 / Strategy call</Eyebrow><Heading>Ready to generate more <span className="text-[#ffe465]">customer opportunities?</span></Heading><p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-slate-300 sm:text-lg">Tell us about your business. We'll evaluate your market, services and customer acquisition goals to determine whether our partnership is a good fit.</p><div className="mt-7 flex flex-col gap-4 sm:flex-row"><Link to={STRATEGY_PATH} className={`${primary} !shadow-none`}>Apply for a strategy call ↗</Link><a href="tel:+13134507265" className="inline-flex min-h-14 items-center justify-center rounded-full border-2 border-white px-5 text-center text-sm font-black text-white">Call (313) 450-7265</a></div><p className="mt-5 text-xs font-semibold text-slate-300">$1,500 initial investment · 30-day pilot · No long-term commitment</p></div></Section>
    <footer className="border-t-[3px] border-slate-950 bg-[#fff8e9] px-5 py-8 text-center text-xs font-black uppercase tracking-widest">Techuvo LLC | Digital Growth Partner</footer>
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-slate-950 bg-[#fff8e9] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"><a href="#apply" className={`${primary} w-full !min-h-12 !shadow-[3px_3px_0_#0f172a]`}>Get my strategy · $1,500 pilot ↗</a></div>
  </div>;
}
export default BrandIdentity;
