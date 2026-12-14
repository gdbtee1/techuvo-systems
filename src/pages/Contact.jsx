import { useEffect, useRef, useState } from "react";

// Optional: set VITE_PLUMBING_CALENDLY_URL in .env.local to enable live bookings.
const rawUrl = import.meta.env.VITE_PLUMBING_CALENDLY_URL || "";
const bookingUrl = /^https:\/\/calendly\.com\/[\w-]+\/[\w-]+(?:[/?#]|$)/i.test(rawUrl) ? rawUrl : "";
const formEndpoint = "https://formspree.io/f/mnjprdge";
const zone = "America/Detroit";
const requestTimes = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"];
const services = ["Tankless or standard water heater", "Main sewer line repair or replacement", "Whole-house re-piping or burst pipes", "Sump pump or basement protection", "Drain or other plumbing issue", "Not sure yet"];
const dateKey = (date) => date.toISOString().slice(0, 10);
const todayInDetroit = () => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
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
    document.title = "In-Home Plumbing Consultation & Estimate | Metro Detroit";
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    const previous = meta.getAttribute("content");
    meta.setAttribute("content", "Request an in-home plumbing consultation and estimate for water heaters, sewer lines, re-piping, sump pumps and other plumbing projects in Metro Detroit.");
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
      track("Lead", { content_name: "Plumbing Estimate Booking", content_category: "Plumbing" });
      track("Schedule", { content_name: "In-Home Plumbing Estimate" });
    };
    window.addEventListener("message", onMessage);
    loadCalendly().then((calendly) => {
      if (!active) return;
      const url = new URL(bookingUrl);
      url.searchParams.set("primary_color", "2563eb");
      calendly.initInlineWidget({ url: url.toString(), parentElement: node });
      setStatus("ready");
    }).catch(() => { if (active) setStatus("error"); });
    return () => { active = false; window.removeEventListener("message", onMessage); node.replaceChildren(); };
  }, []);
  return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    {status === "loading" && <p role="status" className="p-4 text-center text-sm text-slate-500">Loading appointment calendar…</p>}
    {status === "error" && <p role="alert" className="p-4 text-center text-sm text-red-700">The calendar could not load. Use the scheduling link below.</p>}
    <div ref={host} className="w-full" style={{ height: status === "error" ? 0 : 780 }} />
    <p className="border-t border-slate-100 p-4 text-center text-sm text-slate-500">Calendar not displaying? <a href={bookingUrl} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 underline">Open scheduling page</a></p>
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
  const [details, setDetails] = useState({ name: "", email: "", phone: "", address: "", city: "", zip: "", service: "", message: "" });
  const heading = useRef(null);
  const lock = useRef(false);
  const setField = (e) => setDetails((old) => ({ ...old, [e.target.name]: e.target.value }));
  const moveStep = (next) => { setStep(next); setStatus("idle"); requestAnimationFrame(() => heading.current?.focus()); };
  const chooseDate = (key) => { setSelectedDate(key); setSelectedTime(""); setStatus("idle"); };
  const validDate = (key) => key > today && key <= maxKey && fromKey(key).getUTCDay() !== 0;
  const canContinue = validDate(selectedDate) && requestTimes.includes(selectedTime);
  const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0, 12)).getUTCDate();
  const firstDay = month.getUTCDay();
  const inputClass = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-950 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
  const buttonClass = "w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40";
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    if (!validDate(selectedDate) || !requestTimes.includes(selectedTime)) { moveStep(1); return; }
    if (Object.entries(details).some(([key, value]) => key !== "message" && !value.trim()) || details.phone.replace(/\D/g, "").length < 10) { setStatus("validation"); return; }
    lock.current = true;
    setStatus("submitting");
    const data = new FormData();
    Object.entries(details).forEach(([key, value]) => data.append(key, value.trim()));
    data.append("_subject", "New in-home plumbing estimate request");
    data.append("appointment_date", selectedDate);
    data.append("appointment_time", selectedTime);
    data.append("appointment_timezone", zone);
    data.append("appointment_status", "Requested – pending confirmation");
    const utm = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => { if (utm.has(key)) data.append(key, utm.get(key)); });
    try {
      const response = await fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Submission failed");
      track("Lead", { content_name: "In-Home Plumbing Estimate Request", content_category: "Plumbing" });
      moveStep(3);
    } catch { setStatus("error"); }
    finally { lock.current = false; }
  }
  return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_16px_50px_rgba(15,23,42,0.07)]">
    <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 sm:px-7">
      <span className="text-xs font-bold uppercase tracking-wider text-blue-700">{step === 3 ? "Request received" : `Step ${step} of 2`}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: step === 1 ? "50%" : "100%" }} /></div>
    </div>
    <div className="p-5 sm:p-7">
      {step === 1 && <>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-slate-950 outline-none">Select a date & time</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Choose your preferred appointment. Your time will be confirmed after we review your request.</p>
        <div className="mt-7 grid gap-7 sm:grid-cols-[1.1fr_0.9fr]">
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2">
              <button type="button" aria-label="Previous month" disabled={month <= firstOfMonth(todayDate)} onClick={() => setMonth(firstOfMonth(month, -1))} className="grid h-10 w-10 place-items-center rounded-full text-blue-700 hover:bg-blue-50 disabled:opacity-25"><Icon name="left" /></button>
              <h3 className="text-sm font-bold text-slate-900 sm:text-base">{monthText(month)}</h3>
              <button type="button" aria-label="Next month" disabled={month >= firstOfMonth(maxDate)} onClick={() => setMonth(firstOfMonth(month, 1))} className="grid h-10 w-10 place-items-center rounded-full text-blue-700 hover:bg-blue-50 disabled:opacity-25"><Icon name="right" /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day} className="pb-2 text-[11px] font-medium text-slate-500">{day}</span>)}
              {Array.from({ length: firstDay }, (_, i) => <span key={`blank-${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const day = i + 1;
                const key = dateKey(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), day, 12)));
                const enabled = validDate(key);
                const selected = key === selectedDate;
                return <button key={key} type="button" disabled={!enabled} aria-label={formatDate(key)} aria-pressed={selected} onClick={() => chooseDate(key)} className={`mx-auto flex aspect-square w-full max-w-[44px] items-center justify-center rounded-full text-sm font-semibold transition ${selected ? "bg-blue-600 text-white" : enabled ? "bg-blue-50 text-blue-700 hover:bg-blue-100" : "cursor-not-allowed text-slate-300"}`}>{day}</button>;
              })}
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><Icon name="globe" className="h-4 w-4" /> Eastern Time – Detroit</p>
          </div>
          <div className="min-w-0 sm:border-l sm:border-slate-100 sm:pl-5">
            <h3 className="text-sm font-semibold text-slate-900">{selectedDate ? formatDate(selectedDate) : "Choose a date first"}</h3>
            {selectedDate ? <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-1">{requestTimes.map((time) => <button key={time} type="button" aria-pressed={selectedTime === time} onClick={() => setSelectedTime(time)} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${selectedTime === time ? "border-blue-600 bg-blue-600 text-white" : "border-blue-200 text-blue-700 hover:bg-blue-50"}`}>{time}</button>)}</div> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">Your preferred time options will appear here.</p>}
          </div>
        </div>
        <button type="button" disabled={!canContinue} onClick={() => moveStep(2)} className={`${buttonClass} mt-7`}>Continue to appointment details</button>
      </>}
      {step === 2 && <>
        <button type="button" disabled={status === "submitting"} onClick={() => moveStep(1)} className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-700"><Icon name="left" className="h-4 w-4" /> Change date or time</button>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight text-slate-950 outline-none">Enter your details</h2>
        <p className="mt-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium leading-6 text-blue-800">{formatDate(selectedDate)} · {selectedTime} ET<br />Preferred appointment – pending confirmation</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Full name<input className={inputClass} name="name" autoComplete="name" value={details.name} onChange={setField} required /></label>
            <label className="text-sm font-semibold text-slate-700">Phone number<input className={inputClass} name="phone" type="tel" autoComplete="tel" value={details.phone} onChange={setField} required /></label>
          </div>
          <label className="text-sm font-semibold text-slate-700">Email address<input className={inputClass} name="email" type="email" autoComplete="email" value={details.email} onChange={setField} required /></label>
          <label className="text-sm font-semibold text-slate-700">Property street address<input className={inputClass} name="address" autoComplete="street-address" value={details.address} onChange={setField} required /></label>
          <div className="grid grid-cols-[1fr_0.65fr] gap-4">
            <label className="text-sm font-semibold text-slate-700">City<input className={inputClass} name="city" autoComplete="address-level2" value={details.city} onChange={setField} required /></label>
            <label className="text-sm font-semibold text-slate-700">ZIP code<input className={inputClass} name="zip" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} value={details.zip} onChange={setField} required /></label>
          </div>
          <label className="text-sm font-semibold text-slate-700">Plumbing service needed<select className={inputClass} name="service" value={details.service} onChange={setField} required><option value="" disabled>Select a service</option>{services.map((service) => <option key={service}>{service}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Tell us about the plumbing issue (optional)<textarea className={inputClass} rows={3} name="message" value={details.message} onChange={setField} placeholder="What needs to be repaired, replaced or upgraded?" /></label>
          {status === "validation" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Complete the required fields and enter a valid phone number.</p>}
          {status === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">Your request could not be submitted. Please try again.</p>}
          <button type="submit" disabled={status === "submitting"} className={buttonClass}>{status === "submitting" ? "Submitting…" : "Request my in-home estimate"}</button>
          <p className="text-xs leading-5 text-slate-500">By submitting, you agree to be contacted about this estimate request. Your details are used to coordinate the requested visit. This does not confirm an appointment.</p>
        </form>
      </>}
      {step === 3 && <div className="py-10 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-700"><Icon name="check" className="h-8 w-8" /></div>
        <h2 ref={heading} tabIndex={-1} className="mt-5 text-2xl font-bold text-slate-950 outline-none">Your estimate request is received!</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">Thank you, {details.name.trim().split(/\s+/)[0]}. We received your preferred appointment time. A representative will contact you to confirm scheduling.</p>
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-left text-sm leading-7 text-slate-700"><p className="font-bold text-slate-900">Requested appointment</p><p>{formatDate(selectedDate)} · {selectedTime} ET</p><p>{details.address}, {details.city} {details.zip}</p><p>{details.service}</p><p className="mt-2 font-semibold text-amber-700">Pending confirmation</p></div>
      </div>}
    </div>
  </div>;
}

export default function Contact() {
  usePageMeta();
  return <main className="min-h-screen bg-slate-50 text-slate-950">
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14 lg:py-20">
      <div className="mb-8 text-center sm:mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-800"><Icon name="home" className="h-4 w-4" /> Metro Detroit homeowners</span>
        <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">Schedule your in-home plumbing estimate.</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">Choose a date and time to discuss your plumbing project and get a personalized estimate.</p>
      </div>
      <div className={bookingUrl ? "grid items-start gap-6" : "grid items-start gap-6 lg:grid-cols-[0.78fr_1.55fr]"}>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon name="calendar" className="h-6 w-6" /></div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight">In-Home Plumbing Consultation & Estimate</h2>
          <div className="mt-5 space-y-3 text-sm font-medium text-slate-600"><p className="flex items-center gap-3"><Icon name="home" /> At your property</p><p className="flex items-center gap-3"><Icon name="clock" /> Appointment-based visit</p><p className="flex items-center gap-3"><Icon name="globe" /> Metro Detroit, Michigan</p></div>
          <p className="mt-6 text-sm leading-7 text-slate-600">During your in-home consultation, discuss your plumbing concerns, review possible repair or replacement options, and receive an estimate based on the work your property needs.</p>
          <div className="mt-6 border-t border-slate-100 pt-5"><h3 className="text-sm font-bold">Projects we can discuss</h3><ul className="mt-4 space-y-3">{services.slice(0, 5).map((service) => <li key={service} className="flex items-start gap-2 text-sm leading-6 text-slate-600"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{service}</li>)}</ul></div>
          <p className="mt-6 border-t border-slate-100 pt-5 text-xs leading-5 text-slate-500">For active flooding, gas odors or other emergencies, contact an appropriate emergency service directly rather than waiting for an estimate appointment.</p>
        </aside>
        {bookingUrl ? <LiveBooking /> : <RequestCalendar />}
      </div>
      <p className="mt-6 text-center text-xs leading-6 text-slate-500">{bookingUrl ? "Select a time in the calendar and complete the booking details." : "Appointment requests are subject to service-area and schedule confirmation."}</p>
    </div>
  </main>;
}
