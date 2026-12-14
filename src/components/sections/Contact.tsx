import { useRef, useState } from "react";
import { SignalTrace } from "@/components/ui-kit/SignalTrace";
import { Check, Copy, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { profile } from "@/data/profile";
import { useReveal } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent" | "error";
type Fields = { name: string; email: string; subject: string; message: string };
const EMPTY: Fields = { name: "", email: "", subject: "", message: "" };

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-paper/80">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-paper/10 bg-panel/90 px-4 py-3 text-paper placeholder:text-haze/60 transition-colors focus:border-paper/50 focus:bg-panel focus:outline-none disabled:opacity-60";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [data, setData] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState("");
  const [copied, setCopied] = useState(false);
  const another = useRef<HTMLButtonElement>(null);
  useReveal(root);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success("Email address copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy not available here", { description: `The address is ${profile.email}.` });
    }
  };

  const validate = (d: Fields) => {
    const e: Partial<Fields> = {};
    if (!d.name.trim()) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Enter an email address I can reply to.";
    if (d.message.trim().length < 10) e.message = "Write a little more so I know how to help.";
    return e;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(profile.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...data,
          _subject: `Portfolio message from ${data.name}${data.subject ? `: ${data.subject}` : ""}`,
          _replyto: data.email,
        }),
      });
      if (!res.ok) throw new Error(`Form service responded ${res.status}`);
      setSentTo(data.email.trim());
      setStatus("sent");
      setData(EMPTY);
      window.setTimeout(() => another.current?.focus(), 50);
    } catch {
      setStatus("error");
      toast.error("Message not sent", { description: `Check your connection and try again, or email ${profile.email}.` });
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setData((d) => ({ ...d, [e.target.name]: e.target.value }));
    if (errors[e.target.name as keyof Fields]) setErrors((x) => ({ ...x, [e.target.name]: undefined }));
    if (status === "sent" || status === "error") setStatus("idle");
  };

  const sending = status === "sending";

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-paper/[0.06] pb-24 pt-24 md:pb-32 md:pt-36">
      <div aria-hidden className="pointer-events-none absolute -bottom-1/2 left-1/2 h-[90vmax] w-[90vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(245,245,242,0.05),transparent)]" />
      <div className="container relative">
        <p className="kicker" data-reveal>
          06 / Contact
        </p>
        <h2 id="contact-title" className="text-display-xl font-medium" data-reveal>
          Let's build
          <br />
          <span className="serif-accent text-metal">something useful.</span>
          <SignalTrace />
        </h2>

        <div className="mt-16 grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className="max-w-[28rem] text-lg text-paper/75">
              I'm looking for software development and cloud engineering roles, and I'm happy to talk about any of the projects
              above. If you'd like my resume, ask in your message and I'll send the latest version.
            </p>
            <ul className="mt-10 space-y-5">
              <li className="flex items-center gap-3">
                <a href={`mailto:${profile.email}`} className="group flex min-w-0 items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/10 transition-colors group-hover:border-steel/60">
                    <Mail className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-haze">Email</span>
                    <span className="link-underline break-all">{profile.email}</span>
                  </span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? "Email address copied" : "Copy email address"}
                  title="Copy email address"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-haze transition-colors hover:bg-paper/5 hover:text-paper"
                >
                  {copied ? <Check className="h-4 w-4 text-steel" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                </button>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-paper/10 transition-colors group-hover:border-steel/60">
                    <Linkedin className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm text-haze">LinkedIn</span>
                    <span className="link-underline">rajath-hegde</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-paper/10 transition-colors group-hover:border-steel/60">
                    <Github className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm text-haze">GitHub</span>
                    <span className="link-underline">{profile.githubHandle}</span>
                  </span>
                </a>
              </li>
              <li className="flex items-center gap-4">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-paper/10">
                  <MapPin className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm text-haze">Based in</span>
                  {profile.location}, India
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-7" data-reveal>
          {status === "sent" ? (
            <div role="status" className="flex min-h-[420px] flex-col items-start justify-center rounded-3xl border border-paper/[0.08] bg-panel/70 p-8 md:p-12">
              <svg viewBox="0 0 64 64" className="sent-check h-16 w-16" aria-hidden>
                <circle cx="32" cy="32" r="29" fill="none" stroke="url(#sent-grad)" strokeWidth="2.5" pathLength={1} className="sent-ring" />
                <path d="M20 33 l8 8 l16 -18" fill="none" stroke="#F5F5F2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="sent-tick" />
                <defs>
                  <linearGradient id="sent-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#F5F5F2" />
                    <stop offset="0.5" stopColor="#D5D7DA" />
                    <stop offset="1" stopColor="#8FA8C8" />
                  </linearGradient>
                </defs>
              </svg>
              <h3 className="mt-8 text-display-md font-medium">Message sent</h3>
              <p className="mt-4 max-w-[30rem] text-lg text-paper/75">
                Thanks for writing. I read every message, and my reply will come by email to{" "}
                <span className="text-paper [overflow-wrap:anywhere]">{sentTo}</span>.
              </p>
              <button ref={another} type="button" onClick={() => setStatus("idle")} className="btn btn-ghost mt-8">
                Write another message
              </button>
            </div>
          ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-6" aria-describedby="form-status">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="name" label="Your name" error={errors.name}>
                <input id="name" name="name" autoComplete="name" value={data.name} onChange={onChange} disabled={sending} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} className={inputCls} />
              </Field>
              <Field id="email" label="Email address" error={errors.email}>
                <input id="email" name="email" type="email" autoComplete="email" value={data.email} onChange={onChange} disabled={sending} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} className={inputCls} />
              </Field>
            </div>
            <Field id="subject" label="Subject (optional)">
              <input id="subject" name="subject" value={data.subject} onChange={onChange} disabled={sending} className={inputCls} />
            </Field>
            <Field id="message" label="Message" error={errors.message}>
              <textarea id="message" name="message" rows={6} value={data.message} onChange={onChange} disabled={sending} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className={cn(inputCls, "resize-y")} />
            </Field>
            <div className="flex flex-wrap items-center gap-5">
              <button type="submit" disabled={sending} className="btn btn-primary min-w-[160px] disabled:cursor-wait disabled:opacity-70">
                {sending ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-night border-t-transparent" aria-hidden /> Sending
                  </>
                ) : (
                  "Send message"
                )}
              </button>
              <p id="form-status" role="status" aria-live="polite" className="text-sm">
                {status === "error" ? (
                  <span className="text-red-300">Message not sent. Try again or use the email link.</span>
                ) : (
                  <span className="text-haze">I read every message and reply by email.</span>
                )}
              </p>
            </div>
          </form>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
