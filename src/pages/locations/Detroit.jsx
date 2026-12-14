import { useEffect, useState } from "react";

// Confirm this is still your Cash App account before publishing.
const CASH_TAG = "$LuanHunt";
const CASH_APP_URL = "https://cash.app/$LuanHunt";
const PHONE_DISPLAY = "(313) 450-7265";
const PHONE_LINK = "+13134507265";
const AMOUNTS = [10, 25, 50, 100, 250];
const IMAGE_BASE = `${import.meta.env.BASE_URL}fundraiser/`;

// Put the original images in public/fundraiser/ using these filenames.
const photos = {
  hero: "portrait.jpg",
  childhood: "childhood.jpg",
  meta: "meta-dashboard.jpg",
  registration: "business-registration.jpg",
  software: "software-project.jpg",
  portfolio: "client-project.jpg",
};

const evidence = [
  { image: photos.meta, title: "Investing in my own growth", detail: "I have put my own money into advertising, learning customer acquisition and improving my sales process.", alt: "My Meta advertising dashboard" },
  { image: photos.registration, title: "Building a real business", detail: "I registered Techuvo LLC and began building a digital services business serving real clients.", alt: "Techuvo LLC registration document" },
  { image: photos.software, title: "Developing software", detail: "I am building software projects, including a 3D architectural design platform, while continuing to improve my technical skills.", alt: "Screenshot of my architectural software project" },
  { image: photos.portfolio, title: "Putting my skills to work", detail: "I have developed websites and digital systems for businesses and organizations through Techuvo.", alt: "Screenshot of a client website project" },
];

// Add dated updates here only after the activity has actually happened.
// Example: { date: "2027-01-10", title: "...", detail: "..." }
const updates = [];

const button = "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";
const primary = `${button} bg-emerald-800 text-white hover:bg-emerald-900`;
const secondary = `${button} border border-stone-300 bg-white text-stone-900 hover:bg-stone-100`;
const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const section = "py-16 sm:py-24";
const eyebrow = "text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-800";
const heading = "mt-3 text-3xl font-bold leading-tight tracking-tight text-stone-950 sm:text-5xl";
const body = "text-base leading-8 text-stone-600 sm:text-lg";
const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n).replace(/\.00$/, "");

function Arrow() {
  return <span aria-hidden="true">→</span>;
}

function Photo({ file, alt, className = "", eager = false }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={`${IMAGE_BASE}${file}`}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`block w-full ${className}`}
    />
  );
}

function DonationCard() {
  const [selected, setSelected] = useState(25);
  const [custom, setCustom] = useState("");
  const amount = selected === "custom" ? Number(custom) : selected;
  const valid = selected !== "custom" || (/^\d+(\.\d{1,2})?$/.test(custom) && Number.isFinite(amount) && amount > 0);

  return (
    <div className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-xl sm:p-8">
      <span className={eyebrow}>Make a contribution</span>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-950">Help me take the next step.</h2>
      <p className="mt-3 text-sm leading-7 text-stone-600">Choose an amount that feels right for you. Every contribution is voluntary and appreciated.</p>
      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-bold text-stone-900">Select your donation amount</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[...AMOUNTS, "custom"].map((item) => (
            <button key={item} type="button" aria-pressed={selected === item}
              onClick={() => setSelected(item)}
              className={`min-h-[54px] rounded-xl border px-2 py-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:text-base ${selected === item ? "border-emerald-800 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-800" : "border-stone-200 bg-white text-stone-800 hover:border-emerald-700"}`}>
              {item === "custom" ? "Custom" : money(item)}
            </button>
          ))}
        </div>
      </fieldset>
      {selected === "custom" && (
        <div className="mt-4">
          <label htmlFor="custom-donation" className="text-sm font-bold text-stone-800">Custom amount (USD)</label>
          <input id="custom-donation" type="text" inputMode="decimal" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Enter amount" className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 text-base outline-none focus:border-emerald-800 focus:ring-1 focus:ring-emerald-800" />
          {custom && !valid && <p className="mt-2 text-sm text-red-700">Enter a positive dollar amount with up to two decimal places.</p>}
        </div>
      )}
      {valid ? (
        <a href={CASH_APP_URL} target="_blank" rel="noopener noreferrer" className={`${primary} mt-5 w-full`}>
          Continue to Cash App <Arrow />
        </a>
      ) : (
        <button type="button" disabled className="mt-5 min-h-[52px] w-full rounded-full bg-stone-200 px-6 text-sm font-bold text-stone-500">Enter a valid amount to continue</button>
      )}
      <div aria-live="polite" className="mt-4 rounded-xl bg-stone-50 p-4 text-sm leading-6 text-stone-700">
        {valid ? <>Your selected amount: <strong>{money(amount)}</strong>. Enter this amount in Cash App and confirm the recipient is <strong>{CASH_TAG}</strong> before sending.</> : "Select an amount to continue."}
      </div>
      <p className="mt-4 text-xs leading-6 text-stone-500">This is a personal fundraiser, not a registered charity or an investment offering. Contributions do not purchase equity, services, or a financial return. Payments are completed in Cash App, not on this website.</p>
    </div>
  );
}

function ShareButton({ className }) {
  const [message, setMessage] = useState("");
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Help me build a new future", url });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied.");
      } else {
        setMessage("Copy the page address from your browser to share it.");
      }
    } catch (err) {
      if (err?.name !== "AbortError") setMessage("Copy the page address from your browser to share it.");
    }
  }
  return <div><button type="button" onClick={share} className={className}>Share my story <Arrow /></button><span aria-live="polite" className="block mt-1 text-xs">{message}</span></div>;
}

// Keep the existing component name and export so your current route still works.
function Detroit() {
  useEffect(() => {
    const oldTitle = document.title;
    document.title = "My Past Was Not My Choice. My Future Is. | Personal Fundraiser";
    const description = "Support my journey toward medical care, independence and building a sustainable future through entrepreneurship.";
    const cleanups = [];
    const setMeta = (selector, attributes, value) => {
      let el = document.head.querySelector(selector);
      const created = !el;
      if (created) {
        el = document.createElement("meta");
        Object.entries(attributes).forEach(([key, val]) => el.setAttribute(key, val));
        document.head.appendChild(el);
      }
      const previous = el.getAttribute("content");
      el.setAttribute("content", value);
      cleanups.push(() => created ? el.remove() : previous === null ? el.removeAttribute("content") : el.setAttribute("content", previous));
    };
    setMeta('meta[name="description"]', { name: "description" }, description);
    setMeta('meta[property="og:title"]', { property: "og:title" }, document.title);
    setMeta('meta[property="og:description"]', { property: "og:description" }, description);
    setMeta('meta[property="og:image"]', { property: "og:image" }, new URL(`${IMAGE_BASE}${photos.hero}`, window.location.origin).href);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    const createdCanonical = !canonical;
    if (createdCanonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const previousCanonical = canonical.getAttribute("href");
    canonical.href = `${window.location.origin}${window.location.pathname}${window.location.hash.split("?")[0]}`;
    return () => {
      document.title = oldTitle;
      cleanups.forEach((cleanup) => cleanup());
      if (createdCanonical) canonical.remove();
      else if (previousCanonical === null) canonical.removeAttribute("href");
      else canonical.setAttribute("href", previousCanonical);
    };
  }, []);

  // Using scrollIntoView instead of hash links also works with HashRouter.
  function goTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }

  return (
    <main className="bg-[#f7f5ef] text-stone-950 pb-20 sm:pb-0">
      {/* 01 — HERO */}
      <section className="border-b border-stone-200 py-10 sm:py-16 lg:py-24">
        <div className={`${container} grid items-center gap-9 lg:grid-cols-2 lg:gap-14`}>
          <div>
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-emerald-900">A personal fundraiser · Michigan</span>
            <h1 className="mt-6 text-[clamp(2.6rem,6vw,5.5rem)] font-bold leading-[1.04] tracking-[-0.055em]">My past was not my choice. <span className="text-emerald-800">My future is.</span></h1>
            <p className={`${body} mt-6`}>I’m 18 years old, rebuilding my life after childhood instability, foster care and vision loss. I’m working to address my medical needs and build a business that can help me become financially independent.</p>
            <p className="mt-4 text-base leading-7 text-stone-700">I cannot change where I started, but I can change what comes next.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => goTo("fundraiser-donate")} className={primary}>Support my journey <Arrow /></button>
              <button type="button" onClick={() => goTo("fundraiser-story")} className={secondary}>Read my story</button>
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-lg">
            <Photo file={photos.hero} alt="My original personal portrait" eager className="max-h-[650px] object-contain" />
            <div className="border-t border-stone-100 p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">From survival to independence</p>
              <p className="mt-2 text-xl font-bold">Building a life of my own.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — DONATION */}
      <section id="fundraiser-donate" tabIndex={-1} className={`${section} scroll-mt-24 bg-[#e9eee6] outline-none`}>
        <div className={`${container} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <p className={eyebrow}>Support my next chapter</p>
            <h2 className={heading}>A chance to build something lasting.</h2>
            <p className={`${body} mt-5`}>Your support can help me move closer to getting the medical care I need while continuing to develop the skills, tools and business that I hope will provide long-term stability.</p>
            <p className="mt-4 text-base leading-7 text-stone-700">If you cannot contribute financially, sharing my story is also a meaningful way to help.</p>
            <div className="mt-6"><ShareButton className={secondary} /></div>
          </div>
          <DonationCard />
        </div>
      </section>

      {/* 03 — MY STORY */}
      <section id="fundraiser-story" tabIndex={-1} className={`${section} scroll-mt-24 bg-white outline-none`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
          <div>
            <Photo file={photos.childhood} alt="An original photograph from my childhood" className="rounded-[1.75rem] border border-stone-200 object-contain" />
            <div className="mt-5 border-l-4 border-emerald-800 pl-5 py-2"><p className="text-2xl font-bold leading-snug tracking-tight">I want to build the stability I never had growing up.</p></div>
          </div>
          <div>
            <span className={eyebrow}>01 / My story</span>
            <h2 className={heading}>I refuse to let my childhood determine the rest of my life.</h2>
            <div className={`${body} mt-6 space-y-5`}>
              <p>Growing up, I experienced things that no child should have to face. My father struggled with alcohol, and as a result of his actions during my childhood, I lost vision in one eye. My mother left me to the foster care system, and stability was something I rarely experienced.</p>
              <p>Now, at 18, I am taking responsibility for building my own future. I still face medical needs related to my eye, but I have also found a direction through technology, software development and entrepreneurship.</p>
              <p>I decided to start building my life now rather than wait for my circumstances to improve on their own. I want to create a sustainable business, support myself and have control over the direction of my life.</p>
              <p>I am sharing my story because I want people to understand both where I have come from and the effort I am already putting into where I am going.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — MY COMMITMENT */}
      <section className={section}>
        <div className={container}>
          <span className={eyebrow}>02 / My commitment</span>
          <h2 className={`${heading} max-w-3xl`}>I’m not waiting for my future to happen. I’m building it.</h2>
          <p className={`${body} mt-5 max-w-3xl`}>Before asking for support, I began investing in myself: learning technology, registering my business, building software and testing how to acquire customers.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-900 p-6 text-white sm:p-8"><p className="text-4xl font-bold tracking-tight">$1,800+</p><p className="mt-2 font-bold">Personally invested</p><p className="mt-2 text-sm leading-6 text-emerald-100">My own reported spending on learning, lead generation and developing my business skills.</p></div>
            <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8"><p className="text-4xl font-bold tracking-tight">Techuvo LLC</p><p className="mt-2 font-bold">Registered business</p><p className="mt-2 text-sm leading-6 text-stone-600">Building websites, software and digital systems for businesses.</p><a className="mt-4 inline-flex text-sm font-bold text-emerald-800 underline" href="https://techuvo.dev/" target="_blank" rel="noopener noreferrer">Visit my business <Arrow /></a></div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {evidence.map((item) => (
              <article key={item.title} className="overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white">
                <Photo file={item.image} alt={item.alt} className="max-h-[360px] border-b border-stone-100 bg-stone-50 object-contain" />
                <div className="p-6"><h3 className="text-xl font-bold tracking-tight">{item.title}</h3><p className="mt-3 text-sm leading-7 text-stone-600 sm:text-base">{item.detail}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — HOW FUNDS WILL BE USED */}
      <section className={`${section} bg-white`}>
        <div className={container}>
          <span className={eyebrow}>03 / Where your contribution goes</span>
          <h2 className={heading}>Two priorities. One future.</h2>
          <p className={`${body} mt-5 max-w-3xl`}>Contributions will support my medical needs and business development. I will prioritize these based on actual costs and needs as they arise.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[{ n: "01", title: "Medical expenses", detail: "Eye-related treatment, medical consultations, procedures and associated expenses." }, { n: "02", title: "Business startup capital", detail: "Software tools, development infrastructure, equipment and responsible marketing to help establish a sustainable source of income." }].map((item) => (
              <article key={item.n} className="rounded-[1.5rem] border border-stone-200 bg-[#f7f5ef] p-6 sm:p-9"><span className="text-sm font-extrabold text-emerald-800">{item.n}</span><h3 className="mt-4 text-2xl font-bold tracking-tight">{item.title}</h3><p className="mt-4 leading-7 text-stone-600">{item.detail}</p></article>
            ))}
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-6 text-stone-500">These are intended uses, not fixed allocations. I will document how contributions are used through updates on this page.</p>
        </div>
      </section>

      {/* 06 — PROGRESS UPDATES */}
      <section className={section}>
        <div className={container}>
          <span className={eyebrow}>04 / Progress and accountability</span>
          <h2 className={heading}>Follow my journey.</h2>
          <p className={`${body} mt-5 max-w-3xl`}>I plan to share meaningful milestones, medical progress I am comfortable making public, business accomplishments and how contributions have been used.</p>
          <div className="mt-8 rounded-[1.5rem] border border-stone-200 bg-white p-6 sm:p-8">
            <h3 className="text-xl font-bold">Where I am today</h3>
            <ul className="mt-4 space-y-3 text-stone-700">
              {["Registered Techuvo LLC", "Developed websites and software projects", "Invested my own money into business growth"].map((item) => <li key={item} className="flex gap-3 leading-7"><span aria-hidden="true" className="font-bold text-emerald-800">✓</span>{item}</li>)}
            </ul>
          </div>
          <div className="mt-5 space-y-4">
            {updates.length ? updates.map((update, index) => <article key={`${update.date}-${index}`} className="rounded-2xl border border-stone-200 bg-white p-6"><time dateTime={update.date} className={eyebrow}>{update.date}</time><h3 className="mt-3 text-xl font-bold">{update.title}</h3><p className="mt-3 leading-7 text-stone-600">{update.detail}</p></article>) : <p className="rounded-2xl border border-stone-200 p-5 text-sm leading-7 text-stone-600">Fundraiser-specific spending and milestone updates will appear here as they become available.</p>}
          </div>
        </div>
      </section>

      {/* 07 — CONTACT AND FINAL CALL TO ACTION */}
      <section className="bg-emerald-950 py-16 text-white sm:py-24">
        <div className={`${container} max-w-3xl text-center`}>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Be part of my next chapter</p>
          <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">Help me turn survival into independence.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-emerald-100">Whether you contribute, share my story or reach out with encouragement, thank you for taking the time to hear me.</p>
          <div className="mt-8 flex flex-wrap items-start justify-center gap-3">
            <button type="button" onClick={() => goTo("fundraiser-donate")} className={`${button} bg-white text-emerald-950 hover:bg-emerald-50`}>Make a contribution <Arrow /></button>
            <ShareButton className={`${button} border border-emerald-400 text-white hover:bg-emerald-900`} />
          </div>
          <p className="mt-8 text-sm text-emerald-100">Questions about my fundraiser? Contact me directly.</p>
          <a href={`tel:${PHONE_LINK}`} className="mt-2 inline-block text-xl font-bold underline underline-offset-4">{PHONE_DISPLAY}</a>
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <button type="button" onClick={() => goTo("fundraiser-donate")} className={`${primary} w-full`}>Support my journey <Arrow /></button>
      </div>
    </main>
  );
}

export default Detroit;
