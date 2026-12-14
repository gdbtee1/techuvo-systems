import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

// Optional: set VITE_LEADGEN_CALENDLY_URL in .env.local to enable live bookings.
const rawUrl = import.meta.env.VITE_LEADGEN_CALENDLY_URL || "";
const bookingUrl = /^https:\/\/calendly\.com\/[\w-]+\/[\w-]+(?:[/?#]|$)/i.test(rawUrl) ? rawUrl : "";
const formEndpoint = "https://formspree.io/f/mnjprdge";
const zone = "America/Detroit";
const requestTimes = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];
const services = ["Plumbing", "HVAC", "Roofing", "Cleaning", "Landscaping", "Remodeling", "Electrical", "Other home services"];
const budgetOptions = ["Yes — ready to invest $1,500 if we are a good fit", "Not yet — exploring options"];
const dateKey = (date) => date.toISOString().slice(0, 10);
const todayInDetroit = () => { const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()); const get = (type) => parts.find((part) => part.type === type).value; return `${get("year")}-${get("month")}-${get("day")}`; };
const fromKey = (key) => new Date(`${key}T12:00:00Z`);
const formatDate = (key) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(fromKey(key));
const monthText = (month) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(month);
const firstOfMonth = (date, offset = 0) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1, 12));
const track = (name, params) => { try { if (typeof window.fbq === "function") window.fbq("track", name, params); } catch (e) { console.warn("Meta tracking unavailable", e); } };

function Icon({ name, className = "h-5 w-5" }) {
  const paths = { calendar: "M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z", clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", home: "m3 10 9-7 9 7M5 9v11h14V9m-10 11v-6h6v6", check: "m5 12 4 4L19 6", left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6", globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" };
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

function usePageMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Lead Generation Strategy Call | Techuvo LLC";
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", "Request a 30-minute strategy call to discuss Techuvo’s fully managed lead generation pilot for home service businesses.");
    return () => { document.title = previousTitle; if (created) meta.remove(); else if (previous === null) meta.removeAttribute("content"); else meta.setAttribute("content", previous); };
  }, []);
}

let calendlyLoader;
function loadCalendly() {
  if (window.Calendly?.initInlineWidget) return Promise.resolve(window.Calendly);
  if (!calendlyLoader) {
    calendlyLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      script.onload = () => window.Calendly?.initInlineWidget ? resolve(window.Calendly) : reject(new Error("Calendly unavailable"));
      script.onerror = () => { script.remove(); reject(new Error("Calendly unavailable")); };
      document.head.appendChild(script);
    }).catch((error) => { calendlyLoader = undefined; throw error; });
  }
  return calendlyLoader;
}

function LiveBooking() {
  const host = useRef(null);
  const booked = useRef(new Set());
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    let active = true;
    const node = host.current;
    const onMessage = (event) => {
      if (event.origin !== "https://calendly.com" || event.source !== node.querySelector("iframe")?.contentWindow || event.data?.event !== "calendly.event_scheduled") return;
      const uri = event.data?.payload?.invitee?.uri || event.data?.payload?.event?.uri;
      if (!uri || booked.current.has(uri)) return;
      booked.current.add(uri);
      track("Lead", { content_name: "Lead Generation Strategy Call Booking", content_category: "Home Service Lead Generation" });
      track("Schedule", { content_name: "Lead Generation Strategy Call" });
    };
    window.addEventListener("message", onMessage);
    loadCalendly().then((calendly) => {
      if (!active) return;
      const url = new URL(bookingUrl);
      url.searchParams.set("primary_color", "d83e49");
      calendly.initInlineWidget({ url: url.toString(), parentElement: node });
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; window.removeEventListener("message", onMessage); node.replaceChildren(); };
  }, []);
  return <div className="min-w-0 max-w-full overflow-hidden rounded-[1.5rem] border-[3px] border-slate-950 bg-white shadow-[7px_8px_0_#0f172a]">
    {status === "loading" && <p role="status" className="p-4 text-center text-sm text-slate-500">Loading appointment calendar…</p>}
    {status === "error" && <p role="alert" className="p-4 text-center text-sm text-red-700">The calendar could not load. Use the scheduling link below.</p>}
    <div ref={host} className="w-full" style={{ height: status === "error" ? 0 : 780 }} />
    <p className="border-t border-slate-100 p-4 text-center text-sm text-slate-500">Calendar not displaying? <a href={bookingUrl} target="_blank" rel="noreferrer" className="font-semibold text-slate-950 underline">Open scheduling page</a></p>
  </div>;
}

function RequestCalendar() {
  const today = todayInDetroit();
  const todayDate = fromKey(today);
  const maxDate = new Date(todayDate); maxDate.setUTCDate(maxDate.getUTCDate() + 60);
  const maxKey = dateKey(maxDate);
  const [month, setMonth] = useState(() => firstOfMonth(todayDate));
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState("idle");
  const [submissionError, setSubmissionError] = useState("");
  const [details, setDetails] = useState({ name: "", email: "", phone: "", business: "", market: "", service: "", budget: "", website: "", message: "" });
  const heading = useRef(null);
  const lock = useRef(false);
  const setField = (e) => setDetails((old) => ({ ...old, [e.target.name]: e.target.value }));
  const moveStep = (next) => { setStep(next); setStatus("idle"); requestAnimationFrame(() => heading.current?.focus()); };
  const chooseDate = (key) => { setSelectedDate(key); setSelectedTime(""); setStatus("idle"); };
  const validDate = (key) => key > today && key <= maxKey && fromKey(key).getUTCDay() !== 0;
  const canContinue = validDate(selectedDate) && requestTimes.includes(selectedTime);
  const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0, 12)).getUTCDate();
  const firstDay = month.getUTCDay();
  const inputClass = "mt-1.5 min-w-0 max-w-full w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 outline-none focus:border-slate-950 focus:ring-2 focus:ring-[#aeecef]";
  const buttonClass = "w-full rounded-xl border-2 border-slate-950 bg-[#ffe465] px-5 py-3.5 text-sm font-black text-slate-950 shadow-[3px_4px_0_#0f172a] transition hover:bg-[#ffdf80] disabled:cursor-not-allowed disabled:opacity-40";
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    if (!validDate(selectedDate) || !requestTimes.includes(selectedTime)) { moveStep(1); return; }
    if (Object.entries(details).some(([key, value]) => !["message", "website"].includes(key) && !value.trim()) || details.phone.replace(/\D/g, "").length < 10 || !services.includes(details.service) || !budgetOptions.includes(details.budget)) { setStatus("validation"); return; }
    lock.current = true;
    setStatus("submitting");
    setSubmissionError("");
    const data = new FormData();
    Object.entries(details).forEach(([key, value]) => data.append(key, value.trim()));
    data.append("_subject", "New Techuvo lead generation strategy call request");
    data.append("appointment_date", selectedDate);
    data.append("appointment_time", selectedTime);
    data.append("appointment_timezone", zone);
    data.append("appointment_status", "Requested – pending confirmation");
    data.append("appointment_duration_minutes", "30");
    data.append("offer", "$1,500 pilot: $250 management + $1,250 ad spend");
    const utm = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => { if (utm.has(key)) data.append(key, utm.get(key)); });
    try {
      const response = await fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok === false || result?.errors?.length) {
        const message = result?.errors?.map((item) => item.message).filter(Boolean).join("; ") || result?.error || `Formspree returned HTTP ${response.status}`;
        throw new Error(message);
      }
      track("Lead", { content_name: "Lead Generation Strategy Call Request", content_category: "Home Service Lead Generation" });
      moveStep(3);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "Network error");
      setStatus("error");
    }
    finally { lock.current = false; }
  }
  return <div className="min-w-0 max-w-full overflow-hidden rounded-[1.5rem] border-[3px] border-slate-950 bg-white shadow-[7px_8px_0_#0f172a]">
    <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 sm:px-7">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-950">{step === 3 ? "Request received" : `Step ${step} of 2`}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-950 transition-all" style={{ width: step === 1 ? "50%" : "100%" }} /></div>
    </div>
    <div className="min-w-0 p-3 sm:p-7">
      {step === 1 && <>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-slate-950 outline-none">Select a date & time</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Choose your preferred time for a 30-minute phone consultation. We will confirm availability after receiving your request.</p>
        <div className="mt-7 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2">
              <button type="button" aria-label="Previous month" disabled={month <= firstOfMonth(todayDate)} onClick={() => setMonth(firstOfMonth(month, -1))} className="grid h-10 w-10 place-items-center rounded-full text-slate-950 hover:bg-blue-50 disabled:opacity-25"><Icon name="left" /></button>
              <h3 className="text-sm font-bold text-slate-900 sm:text-base">{monthText(month)}</h3>
              <button type="button" aria-label="Next month" disabled={month >= firstOfMonth(maxDate)} onClick={() => setMonth(firstOfMonth(month, 1))} className="grid h-10 w-10 place-items-center rounded-full text-slate-950 hover:bg-blue-50 disabled:opacity-25"><Icon name="right" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day} className="pb-2 text-[11px] font-medium text-slate-500">{day}</span>)}
              {Array.from({ length: firstDay }, (_, i) => <span key={`blank-${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const day = i + 1;
                const key = dateKey(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), day, 12)));
                const enabled = validDate(key);
                const selected = key === selectedDate;
                return <button key={key} type="button" disabled={!enabled} aria-label={formatDate(key)} aria-pressed={selected} onClick={() => chooseDate(key)} className={`mx-auto flex aspect-square w-full max-w-[44px] items-center justify-center rounded-full text-sm font-semibold transition ${selected ? "bg-slate-950 text-white" : enabled ? "bg-[#aeecef] text-slate-950 hover:bg-[#ddd2fa]" : "cursor-not-allowed text-slate-300"}`}>{day}</button>;
              })}
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><Icon name="globe" className="h-4 w-4" /> Eastern Time – Detroit</p>
          </div>
          <div className="min-w-0 sm:border-l sm:border-slate-100 sm:pl-5">
            <h3 className="text-sm font-semibold text-slate-900">{selectedDate ? formatDate(selectedDate) : "Choose a date first"}</h3>
            {selectedDate ? <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-1">{requestTimes.map((time) => <button key={time} type="button" aria-pressed={selectedTime === time} onClick={() => setSelectedTime(time)} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${selectedTime === time ? "border-slate-950 bg-slate-950 text-white" : "border-slate-300 text-slate-950 hover:bg-[#fff8e9]"}`}>{time}</button>)}</div> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">Your preferred time options will appear here.</p>}
          </div>
        </div>
        <button type="button" disabled={!canContinue} onClick={() => moveStep(2)} className={`${buttonClass} mt-7`}>Continue to business details</button>
      </>}
      {step === 2 && <>
        <button type="button" disabled={status === "submitting"} onClick={() => moveStep(1)} className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-slate-950"><Icon name="left" className="h-4 w-4" /> Change date or time</button>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-slate-950 outline-none">Tell us about your business</h2>
        <p className="mt-3 rounded-xl bg-[#aeecef] px-4 py-3 text-sm font-medium leading-6 text-slate-950">{formatDate(selectedDate)} · {selectedTime} ET<br />Preferred appointment – pending confirmation</p>
        <form onSubmit={submit} className="mt-6 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Full name<input className={inputClass} name="name" autoComplete="name" value={details.name} onChange={setField} required /></label>
            <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Phone number<input className={inputClass} name="phone" type="tel" autoComplete="tel" value={details.phone} onChange={setField} required /></label>
          </div>
          <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Email address<input className={inputClass} name="email" type="email" autoComplete="email" value={details.email} onChange={setField} required /></label>
          <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Business name<input className={inputClass} name="business" autoComplete="organization" value={details.business} onChange={setField} required /></label>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Industry<select className={inputClass} name="service" value={details.service} onChange={setField} required><option value="" disabled>Select your industry</option>{services.map((service) => <option key={service}>{service}</option>)}</select></label>
            <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Target service area<input className={inputClass} name="market" value={details.market} onChange={setField} placeholder="City / state or region" required /></label>
          </div>
          <label className="min-w-0 break-words text-sm font-semibold text-slate-700">Business website (optional)<input className={inputClass} name="website" inputMode="url" value={details.website} onChange={setField} placeholder="yourbusiness.com" /></label>
          <fieldset className="min-w-0 w-full max-w-full rounded-xl border-2 border-slate-950 bg-[#fff8e9] p-3 sm:p-4">
            <legend className="max-w-full whitespace-normal break-words px-1 text-sm font-black text-slate-950">Are you prepared to invest $1,500 into a 30-day pilot?</legend>
            <p className="mb-3 text-xs leading-5 text-slate-600">$250 management + $1,250 dedicated advertising budget. No payment is required to request this call.</p>
            {budgetOptions.map((option) => <label key={option} className="mb-2 grid min-w-0 w-full cursor-pointer grid-cols-[20px_minmax(0,1fr)] items-start gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm font-semibold"><input type="radio" className="!m-0 !mt-1 !h-5 !w-5 !min-w-0 !max-w-[20px] !min-h-0 !p-0 !rounded-full !appearance-auto accent-slate-950" name="budget" value={option} checked={details.budget === option} onChange={setField} required /><span className="min-w-0 whitespace-normal break-words leading-6">{option}</span></label>)}
          </fieldset>
          <label className="min-w-0 break-words text-sm font-semibold text-slate-700">What are your customer acquisition goals? (optional)<textarea className={inputClass} rows={3} name="message" value={details.message} onChange={setField} placeholder="Services you want to promote, average job value or number of new customers you need" /></label>
          {status === "validation" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Complete the required fields and enter a valid phone number.</p>}
          {status === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Your request could not be submitted. {submissionError} Please try again.</p>}
          <button type="submit" disabled={status === "submitting"} className={buttonClass}>{status === "submitting" ? "Submitting…" : "Request my strategy call"}</button>
          <p className="text-xs leading-5 text-slate-500">By submitting, you agree to be contacted by Techuvo about this request. Your information is used to evaluate fit and coordinate the call. No payment or confirmed appointment is created.</p>
        </form>
      </>}
      {step === 3 && <div className="py-10 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-700"><Icon name="check" className="h-8 w-8" /></div>
        <h2 ref={heading} tabIndex={-1} className="mt-5 text-2xl font-bold text-slate-950 outline-none">Your strategy call request is received!</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">Thank you, {details.name.trim().split(/\s+/)[0]}. We received your preferred appointment time. Techuvo will contact you to confirm the time and discuss your business.</p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-left text-sm leading-7 text-slate-700"><p className="font-bold text-slate-900">Requested appointment</p><p>{formatDate(selectedDate)} · {selectedTime} ET</p><p>{details.business} · {details.market}</p><p>{details.service}</p><p className="mt-2 font-semibold text-amber-700">Pending confirmation</p></div>
      </div>}
    </div>
  </div>;
}

export default function Contact() {
  usePageMeta();
  return <main className="min-w-0 min-h-screen bg-[#fff8e9] pb-12 text-slate-950">
    <div className="mx-auto min-w-0 max-w-6xl px-4 py-7 sm:px-6 sm:py-12 lg:py-16">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-3 font-black"><span className="grid h-11 w-11 place-items-center rounded-xl border-[3px] border-slate-950 bg-[#2bbdcc] shadow-[3px_4px_0_#0f172a]">T</span>Techuvo LLC</Link>
        <Link to="/services/brand-identity" className="rounded-full border-2 border-slate-950 bg-white px-4 py-2 text-xs font-black shadow-[2px_3px_0_#0f172a]">← Back to the offer</Link>
      </div>
      <div className="mb-8 max-w-4xl sm:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-slate-950 bg-[#ddd2fa] px-4 py-2 text-xs font-black uppercase tracking-wider">Home service businesses</span>
        <h1 className="mt-5 break-words text-[clamp(2rem,6.5vw,4.8rem)] font-black leading-[0.95] tracking-[-0.06em]">Let's map out your <span className="text-[#d83e49]">customer acquisition strategy.</span></h1>
        <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-slate-600">Choose a time to discuss your market, lead costs, sales process and the economics of your next customer.</p>
      </div>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.55fr)] lg:gap-8">
        <aside className="rounded-[1.5rem] border-[3px] border-slate-950 bg-[#aeecef] p-5 shadow-[6px_7px_0_#0f172a] sm:p-7">
          <div className="grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-950 bg-white"><Icon name="calendar" className="h-6 w-6" /></div>
          <h2 className="mt-4 text-2xl font-black tracking-tight">Lead Generation Strategy Call</h2>
          <div className="mt-4 space-y-2 text-sm font-semibold text-slate-700"><p className="flex items-center gap-3"><Icon name="clock" /> 30 minutes</p><p className="flex items-center gap-3"><Icon name="globe" /> Phone consultation · Eastern Time</p></div>
          <div className="mt-5 rounded-xl border-2 border-slate-950 bg-[#ffe465] p-4"><p className="text-xs font-black uppercase tracking-wider">30-day pilot</p><p className="mt-1 text-4xl font-black tracking-tight">$1,500</p><p className="mt-2 text-sm font-semibold">$250 management + $1,250 ad spend</p><p className="mt-2 text-xs font-medium">No payment required to request a call.</p></div>
          <div className="mt-5 border-t-2 border-slate-950 pt-4"><h3 className="text-sm font-black">What we'll discuss</h3><ul className="mt-3 space-y-2">{["Your services and target market", "Average job value and closing rate", "Lead costs and break-even economics", "Whether the 30-day pilot is a fit"].map((item) => <li key={item} className="flex items-start gap-2 text-sm leading-6 text-slate-700"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />{item}</li>)}</ul></div>
          <p className="mt-4 border-t border-slate-950/30 pt-4 text-xs leading-5 text-slate-700">Techuvo generates customer opportunities. Your team handles qualification, follow-up and closing. Results vary.</p>
        </aside>
        {bookingUrl ? <LiveBooking /> : <RequestCalendar />}
      </div>
      <p className="mt-7 text-center text-xs font-medium leading-6 text-slate-600">{bookingUrl ? "Select a time in the calendar and complete the booking details." : "Requested times are not confirmed until Techuvo contacts you."}</p>
    </div>
  </main>;
}
