import { useEffect, useRef, useState } from "react";
import { Check, Copy, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { world } from "@/components/world/state";
import { Burst, Shout } from "@/components/ui-kit/Comic";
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
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[0.95rem] font-semibold text-[#b3261a]">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-2xl border-2 border-ink/20 bg-white px-4 py-3 text-ink transition-colors focus:border-violet focus:outline-none focus-visible:outline-none disabled:opacity-60 aria-[invalid=true]:border-[#d8402b]";

/** Round icon in front of a contact detail. */
const DOT = "grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-ink transition-transform duration-500 [transition-timing-function:var(--spring)] group-hover:-rotate-12 group-hover:scale-110";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [data, setData] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState("");
  const [copied, setCopied] = useState(false);
  const another = useRef<HTMLButtonElement>(null);
  useReveal(root);

  // Every field that is filled in switches on more of the city's windows; sending lights them all.
  useEffect(() => {
    const parts = [data.name.trim() ? 1 : 0, /^\S+@\S+\.\S+$/.test(data.email.trim()) ? 1 : 0, data.subject.trim() ? 1 : 0, Math.min(1, data.message.trim().length / 60)];
    world.lit = status === "sent" ? 2 : parts.reduce((a, b) => a + b, 0) / parts.length;
    return () => {
      world.lit = 0;
    };
  }, [data, status]);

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
    <section ref={root} id="contact" data-chapter="contact" aria-labelledby="contact-title" className="relative">
      <div className="gutter relative min-h-[100svh] pb-[46svh] pt-28 md:pb-[42svh] md:pt-36">
        <Shout id="contact-title" text="Let's build" accent="something useful." className="mx-auto max-w-[12ch] text-center text-huge" />

        <div className="mx-auto mt-10 grid max-w-[1180px] items-start gap-10 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div data-reveal>
            <p className="max-w-[30rem] text-lg leading-snug">
              I'm looking for software development and cloud engineering roles, and I'm happy to talk about any of the projects
              above. If you'd like my resume, ask in your message and I'll send the latest version.
            </p>
            <ul className="mt-8 space-y-4">
              <li className="flex items-center gap-1 sm:gap-2">
                <a href={`mailto:${profile.email}`} className="group flex min-w-0 items-center gap-3 sm:gap-4">
                  <span className={DOT}>
                    <Mail className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[0.95rem]">Email</span>
                    <span className="link font-bold max-[400px]:text-[0.95rem] max-[340px]:break-all">{profile.email}</span>
                  </span>
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label={copied ? "Email address copied" : "Copy email address"}
                  title="Copy email address"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-cream hover:text-ink"
                >
                  {copied ? <Check className="h-5 w-5" aria-hidden /> : <Copy className="h-[18px] w-[18px]" aria-hidden />}
                </button>
              </li>
              {(
                [
                  ["LinkedIn", "rajath-hegde", profile.linkedin, Linkedin],
                  ["GitHub", profile.githubHandle, profile.github, Github],
                ] as const
              ).map(([label, handle, href, Icon]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                    <span className={DOT}>
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="leading-snug">
                      <span className="block text-[0.95rem]">{label}</span>
                      <span className="link font-bold">{handle}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li className="group flex items-center gap-4">
                <span className={DOT}>
                  <MapPin className="h-5 w-5" aria-hidden />
                </span>
                <span className="leading-snug">
                  <span className="block text-[0.95rem]">Based in</span>
                  <span className="font-bold">{profile.location}, India</span>
                </span>
              </li>
            </ul>
          </div>

          <div data-reveal data-solid className="on-light cut-c bg-cream p-6 text-ink sm:p-9">
            {status === "sent" ? (
              <div role="status" className="flex min-h-[440px] flex-col items-center justify-center text-center">
                <Burst className="h-52 w-52 animate-[burst-in_0.7s_var(--ease-out)_both]">
                  <span className="shout block -rotate-6 text-[3.2rem] leading-none">Sent!</span>
                </Burst>
                <p className="mt-6 max-w-[28rem] text-lg">
                  Thanks for writing. I read every message, and my reply will come by email to{" "}
                  <span className="font-bold [overflow-wrap:anywhere]">{sentTo}</span>.
                </p>
                <button ref={another} type="button" onClick={() => setStatus("idle")} className="btn btn-ink mt-7">
                  Write another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-5" aria-describedby="form-status">
                <div className="grid gap-5 sm:grid-cols-2">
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
                  <textarea id="message" name="message" rows={5} value={data.message} onChange={onChange} disabled={sending} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className={cn(inputCls, "resize-y")} />
                </Field>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <button type="submit" disabled={sending} className="btn btn-ink min-w-[170px] disabled:cursor-wait disabled:opacity-70">
                    {sending ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-cream border-t-transparent" aria-hidden /> Sending
                      </>
                    ) : (
                      "Send message"
                    )}
                  </button>
                  <p id="form-status" role="status" aria-live="polite" className="text-[0.95rem]">
                    {status === "error" ? (
                      <span className="font-semibold text-[#b3261a]">Message not sent. Try again or use the email link.</span>
                    ) : (
                      "I read every message and reply by email."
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
