import Link from "next/link";
import { MEDIA_URL } from "@/lib/config";
import { SitePayload } from "@/lib/types";
import { ContactForm } from "./ContactForm";
import { Slider } from "./Slider";
import { CountUp } from "./CountUp";

export function mediaUrl(v?: string | null): string {
  if (!v) return "";
  if (v.startsWith("http")) return v;
  if (v.startsWith("/storage")) return `${MEDIA_URL}${v}`;
  return `${MEDIA_URL}/storage/${v}`;
}

type Ctx = { site: SitePayload; preview?: string };
type SectionComp = (props: { s: any; ctx: Ctx }) => React.ReactNode;

const primary = "var(--primary, #0f6b5c)";
const secondary = "var(--secondary, #ffb400)";

function Wrap({ s, children, className = "", dark = false }: { s: any; children: React.ReactNode; className?: string; dark?: boolean }) {
  const st = s.settings || {};
  const style: React.CSSProperties = {
    backgroundColor: st.background_color || undefined,
    backgroundImage: st.background_image ? `url(${mediaUrl(st.background_image)})` : undefined,
    color: st.text_color || undefined,
    textAlign: (st.align as any) || undefined,
  };
  return (
    <section className={`py-16 md:py-20 ${dark ? "text-white" : ""} ${className}`} style={style}>
      <div className="max-w-6xl mx-auto px-5">{children}</div>
    </section>
  );
}

function Title({ s, dark = false }: { s: any; dark?: boolean }) {
  const st = s.settings || {};
  if (!st.title && !st.subtitle) return null;
  return (
    <div className="text-center mb-12 max-w-2xl mx-auto">
      {st.eyebrow && (
        <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3" style={{ background: "color-mix(in srgb, var(--primary,#0f6b5c) 12%, transparent)", color: primary }}>
          {st.eyebrow}
        </span>
      )}
      {st.title && <h2 className="text-3xl md:text-4xl font-bold">{st.title}</h2>}
      {st.subtitle && <p className={`mt-3 text-lg ${dark ? "opacity-90" : "opacity-70"}`}>{st.subtitle}</p>}
      <div className="mx-auto mt-4 h-1 w-16 rounded-full" style={{ background: secondary }} />
    </div>
  );
}

function Btn({ label, url, primary: isPrimary = true, dark = false }: { label?: string; url?: string; primary?: boolean; dark?: boolean }) {
  if (!label) return null;
  const base = "inline-block px-7 py-3 rounded-full font-semibold text-sm transition hover:-translate-y-0.5 hover:shadow-lg";
  const cls = isPrimary
    ? `${base} text-white`
    : `${base} border-2 ${dark ? "border-white/60 text-white hover:bg-white/10" : ""}`;
  const style = isPrimary
    ? { background: primary }
    : dark
      ? undefined
      : { borderColor: primary, color: primary };
  if (!url || url.startsWith("#")) return <span className={cls} style={style}>{label}</span>;
  return url.startsWith("/")
    ? <Link href={url} className={cls} style={style}>{label}</Link>
    : <a href={url} className={cls} style={style} target="_blank" rel="noreferrer">{label}</a>;
}

// ---------------- Hero ----------------
const Hero: SectionComp = ({ s }) => {
  const st = s.settings || {};
  const slides = st.slides?.length
    ? st.slides.map((sl: any) => ({ image: mediaUrl(sl.image), title: sl.title, subtitle: sl.subtitle, url: sl.url }))
    : null;

  if (slides) {
    return (
      <section className="pt-8 pb-4">
        <div className="max-w-6xl mx-auto px-5">
          <Slider slides={slides} />
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${primary}, color-mix(in srgb, ${primary} 70%, #000))`, color: "#fff" }}>
      {/* decorative blobs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20" style={{ background: secondary }} />
      <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-white/10" />
      <div className="relative max-w-6xl mx-auto px-5 py-20 md:py-28 grid md:grid-cols-2 gap-12 items-center">
        <div className={st.align === "center" ? "text-center" : ""}>
          {st.eyebrow && <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4 bg-white/15">{st.eyebrow}</span>}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">{st.title}</h1>
          {st.subtitle && <p className="mt-5 text-lg md:text-xl opacity-90 max-w-xl">{st.subtitle}</p>}
          <div className="mt-9 flex gap-3 flex-wrap">
            <Btn label={st.button_label} url={st.button_url} dark />
            {st.secondary_label && (
              <Btn label={st.secondary_label} url={st.secondary_url} primary={false} dark />
            )}
          </div>
        </div>
        {st.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(st.image)} alt={st.title || ""} className="rounded-3xl w-full object-cover max-h-[420px] shadow-2xl rotate-1" />
        ) : (
          <div className="hidden md:flex justify-center">
            <div className="w-72 h-72 rounded-3xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center">
              <div className="text-8xl">🤝</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

// ---------------- Stats ----------------
const StatsCounter: SectionComp = ({ s }) => (
  <section className="py-14 -mt-10 relative z-10">
    <div className="max-w-6xl mx-auto px-5">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {(s.settings?.items || []).map((it: any, i: number) => (
          <div key={i}>
            <div className="text-4xl md:text-5xl font-bold" style={{ color: primary }}>
              <CountUp value={String(it.value ?? "")} />
            </div>
            <div className="mt-2 text-sm text-slate-600 font-medium">{it.label}</div>
          </div>
        ))}
      </div>
      {s.settings?.title && <p className="text-center mt-4 text-sm opacity-60">{s.settings.title}</p>}
    </div>
  </section>
);

// ---------------- About ----------------
const About: SectionComp = ({ s }) => {
  const st = s.settings || {};
  return (
    <Wrap s={s}>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="relative">
          {st.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(st.image)} alt={st.title || ""} className="rounded-3xl w-full object-cover max-h-[440px] shadow-xl" />
          ) : (
            <div className="rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 h-80 flex items-center justify-center text-7xl">🏠</div>
          )}
          {st.badge && (
            <div className="absolute -bottom-5 -right-4 bg-white rounded-2xl shadow-lg px-5 py-3 text-sm font-semibold" style={{ color: primary }}>
              {st.badge}
            </div>
          )}
        </div>
        <div>
          {st.title && <h2 className="text-3xl md:text-4xl font-bold mb-5">{st.title}</h2>}
          <p className="text-lg leading-relaxed opacity-80 whitespace-pre-line">{st.text}</p>
          {st.button_label && <div className="mt-7"><Btn label={st.button_label} url={st.button_url} /></div>}
        </div>
      </div>
    </Wrap>
  );
};

// ---------------- Grids (services / features) ----------------
function GridCard({ it, i }: { it: any; i: number }) {
  return (
    <div className="group bg-white rounded-2xl p-7 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-transform group-hover:scale-110"
        style={{ background: `color-mix(in srgb, ${primary} 12%, transparent)` }}
      >
        {it.icon || "⭐"}
      </div>
      <h3 className="text-lg font-bold mb-2">{it.title}</h3>
      <p className="text-sm opacity-70 leading-relaxed">{it.text}</p>
      {it.link && <a href={it.link} className="inline-block mt-4 text-sm font-semibold" style={{ color: primary }}>Learn more →</a>}
    </div>
  );
}

const GridSection: SectionComp = ({ s }) => (
  <Wrap s={s}>
    <Title s={s} />
    <div className="grid md:grid-cols-3 gap-6">
      {(s.settings?.items || []).map((it: any, i: number) => <GridCard key={i} it={it} i={i} />)}
    </div>
  </Wrap>
);
const ServicesGrid = GridSection;
const FeaturesGrid = GridSection;

const RichText: SectionComp = ({ s }) => (
  <Wrap s={s}>
    {s.settings?.title && <h2 className="text-3xl font-bold mb-8 text-center">{s.settings.title}</h2>}
    <div className="max-w-3xl mx-auto text-lg leading-relaxed opacity-85 [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-semibold [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic" dangerouslySetInnerHTML={{ __html: s.settings?.content || s.settings?.text || "" }} />
  </Wrap>
);

const TextImage: SectionComp = ({ s }) => {
  const st = s.settings || {};
  return (
    <Wrap s={s}>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        {st.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(st.image)} alt="" className="rounded-3xl w-full object-cover max-h-96 shadow-xl order-2 md:order-1" />
        )}
        <div className={st.image ? "order-1 md:order-2" : ""}>
          {st.title && <h2 className="text-3xl font-bold mb-5">{st.title}</h2>}
          <div className="text-lg leading-relaxed opacity-80 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2" dangerouslySetInnerHTML={{ __html: st.content || st.text || "" }} />
          {st.button_label && <div className="mt-7"><Btn label={st.button_label} url={st.button_url} /></div>}
        </div>
      </div>
    </Wrap>
  );
};

const Cta: SectionComp = ({ s }) => {
  const st = s.settings || {};
  return (
    <section className="py-20 relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${primary}, color-mix(in srgb, ${primary} 60%, #000))`, color: "#fff" }}>
      <div className="absolute -top-20 right-10 w-72 h-72 rounded-full bg-white/10" />
      <div className="absolute -bottom-24 left-10 w-64 h-64 rounded-full" style={{ background: "color-mix(in srgb, var(--secondary,#ffb400) 25%, transparent)" }} />
      <div className="relative max-w-4xl mx-auto px-5 text-center">
        {st.title && <h2 className="text-3xl md:text-4xl font-bold">{st.title}</h2>}
        {st.text && <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">{st.text}</p>}
        <div className="mt-8"><Btn label={st.button_label} url={st.button_url} dark /></div>
      </div>
    </section>
  );
};

const Testimonials: SectionComp = ({ s }) => (
  <Wrap s={s}>
    <Title s={s} />
    <div className="grid md:grid-cols-3 gap-6">
      {(s.settings?.items || []).map((t: any, i: number) => (
        <figure key={i} className="relative bg-white rounded-2xl p-7 shadow-sm border border-slate-100 hover:shadow-lg transition">
          <div className="text-4xl mb-3" style={{ color: secondary }}>❝</div>
          <blockquote className="text-[15px] leading-relaxed opacity-85 mb-5">{t.quote}</blockquote>
          <figcaption className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: primary }}>
              {(t.name || "?")[0]}
            </div>
            <div>
              <div className="font-semibold text-sm">{t.name}</div>
              {t.role && <div className="text-xs opacity-60">{t.role}</div>}
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  </Wrap>
);

const Team: SectionComp = ({ s, ctx }) => {
  const members = ctx.site.team || [];
  return (
    <Wrap s={s}>
      <Title s={s} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {members.map((m: any) => (
          <div key={m.id} className="text-center group">
            {m.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(m.photo)} alt={m.name} className="w-28 h-28 rounded-full object-cover mx-auto mb-4 ring-4 ring-slate-100 group-hover:ring-[var(--primary,#0f6b5c)] transition" />
            ) : (
              <div className="w-28 h-28 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${primary}, color-mix(in srgb, ${primary} 60%, #000))` }}>
                {m.name?.[0]}
              </div>
            )}
            <div className="font-bold text-sm">{m.name}</div>
            <div className="text-xs opacity-60 mt-1">{m.role}</div>
          </div>
        ))}
      </div>
    </Wrap>
  );
};

const Gallery: SectionComp = ({ s }) => {
  const images = s.settings?.images || s.settings?.items || [];
  return (
    <Wrap s={s}>
      <Title s={s} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((img: any, i: number) => {
          const src = typeof img === "string" ? img : img.url || img.image;
          const cap = typeof img === "object" ? img.caption : "";
          return (
            <figure key={i} className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(src)} alt={cap || ""} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
              {cap && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent text-white text-xs p-3 opacity-0 group-hover:opacity-100 transition">
                  {cap}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </Wrap>
  );
};

const ImageSlider: SectionComp = ({ s }) => {
  const images = (s.settings?.images || s.settings?.items || []).map((img: any) => ({
    image: mediaUrl(typeof img === "string" ? img : img.url || img.image),
    title: typeof img === "object" ? img.title : undefined,
    subtitle: typeof img === "object" ? img.caption : undefined,
  }));
  return (
    <section className="py-10">
      <div className="max-w-6xl mx-auto px-5">
        {s.settings?.title && <h2 className="text-2xl font-bold text-center mb-6">{s.settings.title}</h2>}
        <Slider slides={images} />
      </div>
    </section>
  );
};

const Video: SectionComp = ({ s }) => {
  const st = s.settings || {};
  const url = st.video_url || st.url || "";
  const embed = url.includes("youtube.com") || url.includes("youtu.be")
    ? url.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")
    : url;
  return (
    <Wrap s={s}>
      <Title s={s} />
      {embed ? (
        <div className="aspect-video max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-2xl">
          <iframe src={embed} className="w-full h-full" allowFullScreen title="video" />
        </div>
      ) : st.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(st.image)} alt="" className="rounded-3xl w-full max-w-4xl mx-auto object-cover max-h-[480px]" />
      ) : null}
    </Wrap>
  );
};

const Faq: SectionComp = ({ s }) => (
  <Wrap s={s}>
    <Title s={s} />
    <div className="max-w-3xl mx-auto space-y-3">
      {(s.settings?.items || []).map((f: any, i: number) => (
        <details key={i} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[var(--primary,#0f6b5c)] transition">
          <summary className="font-semibold cursor-pointer list-none flex justify-between items-center px-6 py-4">
            {f.q || f.question}
            <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition group-open:rotate-180" style={{ background: `color-mix(in srgb, ${primary} 12%, transparent)`, color: primary }}>▾</span>
          </summary>
          <p className="px-6 pb-5 text-sm opacity-75 leading-relaxed">{f.a || f.answer}</p>
        </details>
      ))}
    </div>
  </Wrap>
);

const BlogListing: SectionComp = ({ s, ctx }) => {
  const posts = ctx.site.blogs || [];
  return (
    <Wrap s={s}>
      <Title s={s} />
      <div className="grid md:grid-cols-3 gap-6">
        {posts.slice(0, 6).map((b: any) => (
          <Link key={b.id} href={`/blog/${b.slug}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all">
            {b.cover_image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(b.cover_image)} alt="" className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="w-full h-48 flex items-center justify-center text-4xl" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 15%, #fff), color-mix(in srgb, ${secondary} 20%, #fff))` }}>✍️</div>
            )}
            <div className="p-5">
              <h3 className="font-bold mb-2 group-hover:text-[var(--primary,#0f6b5c)] transition">{b.title}</h3>
              <p className="text-xs opacity-60">{b.published_at ? new Date(b.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""}</p>
            </div>
          </Link>
        ))}
      </div>
      {posts.length === 0 && <p className="text-center opacity-60 py-8">No posts yet.</p>}
      {posts.length > 0 && s.settings?.button_label && (
        <div className="text-center mt-10"><Btn label={s.settings.button_label} url={s.settings.button_url || "/blog"} /></div>
      )}
    </Wrap>
  );
};

const CampaignListing: SectionComp = ({ s, ctx }) => {
  const campaigns = ctx.site.campaigns || [];
  return (
    <Wrap s={s}>
      <Title s={s} />
      <div className="grid md:grid-cols-3 gap-6">
        {campaigns.map((c: any) => {
          const pct = c.goal_amount > 0 ? Math.min(100, Math.round((c.raised_amount / c.goal_amount) * 100)) : 0;
          return (
            <div key={c.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaUrl(c.image)} alt={c.title} className="w-full h-44 object-cover" />
              ) : (
                <div className="w-full h-44 flex items-center justify-center text-4xl" style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 15%, #fff), color-mix(in srgb, ${secondary} 20%, #fff))` }}>🎯</div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-bold mb-2">{c.title}</h3>
                <p className="text-sm opacity-70 line-clamp-2 mb-4 flex-1">{c.description}</p>
                <div className="mb-1.5">
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${primary}, ${secondary})` }} />
                  </div>
                </div>
                <div className="flex justify-between text-xs font-medium mb-4">
                  <span style={{ color: primary }}>{pct}% funded</span>
                  <span className="opacity-60">₹{Number(c.raised_amount).toLocaleString("en-IN")} / ₹{Number(c.goal_amount).toLocaleString("en-IN")}</span>
                </div>
                <Btn label="Donate now" url="/donate" />
              </div>
            </div>
          );
        })}
      </div>
      {campaigns.length === 0 && <p className="text-center opacity-60 py-8">No active campaigns right now.</p>}
    </Wrap>
  );
};

const ContactFormSection: SectionComp = ({ s, ctx }) => {
  const formType = s.settings?.form_type || "contact";
  const title = s.settings?.title || "Contact us";
  return (
    <Wrap s={s}>
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold">{title}</h2>
          {s.settings?.subtitle && <p className="mt-2 opacity-70">{s.settings.subtitle}</p>}
        </div>
        <ContactForm tenantSlug={ctx.site.tenant.slug} host={ctx.site.tenant.domain} formType={formType} />
      </div>
    </Wrap>
  );
};

const MapEmbed: SectionComp = ({ s }) => {
  const st = s.settings || {};
  if (!st.embed_url) {
    return (
      <Wrap s={s}>
        {st.title && <h2 className="text-2xl font-bold mb-6 text-center">{st.title}</h2>}
        <div className="max-w-4xl mx-auto rounded-3xl bg-slate-100 h-72 flex items-center justify-center text-slate-400">
          Add a Google Maps embed URL in section settings to show the map.
        </div>
      </Wrap>
    );
  }
  return (
    <Wrap s={s}>
      {st.title && <h2 className="text-2xl font-bold mb-6 text-center">{st.title}</h2>}
      <div className="aspect-video max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-xl">
        <iframe src={st.embed_url} className="w-full h-full" loading="lazy" allowFullScreen title="map" />
      </div>
    </Wrap>
  );
};

const Logos: SectionComp = ({ s }) => {
  const items = s.settings?.items || s.settings?.logos || [];
  return (
    <Wrap s={s} className="py-10">
      {s.settings?.title && <p className="text-center text-sm font-semibold uppercase tracking-widest opacity-60 mb-8">{s.settings.title}</p>}
      <div className="flex flex-wrap justify-center gap-10 items-center">
        {items.map((l: any, i: number) => {
          const src = typeof l === "string" ? l : l.image || l.url;
          const name = typeof l === "object" ? l.name : "";
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={mediaUrl(src)} alt={name} className="h-12 object-contain opacity-60 hover:opacity-100 transition grayscale hover:grayscale-0" loading="lazy" />
          );
        })}
      </div>
    </Wrap>
  );
};

const Newsletter: SectionComp = ({ s }) => {
  const st = s.settings || {};
  return (
    <section className="py-16 relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${primary}, color-mix(in srgb, ${primary} 60%, #000))`, color: "#fff" }}>
      <div className="max-w-2xl mx-auto px-5 text-center relative">
        <h2 className="text-3xl font-bold">{st.title || "Stay updated"}</h2>
        {st.text && <p className="mt-3 opacity-90">{st.text}</p>}
        <form className="mt-7 flex gap-2 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
          <input type="email" required placeholder="Your email address" className="flex-1 px-5 py-3 rounded-full text-slate-900 focus:outline-none focus:ring-2" style={{ ["--tw-ring-color" as any]: secondary }} />
          <button className="px-7 py-3 rounded-full font-semibold text-slate-900 hover:brightness-110 transition" style={{ background: secondary }}>
            Subscribe
          </button>
        </form>
        <p className="text-xs opacity-60 mt-3">No spam. Unsubscribe anytime.</p>
      </div>
    </section>
  );
};

const Buttons: SectionComp = ({ s }) => (
  <Wrap s={s} className="py-10">
    <div className="flex flex-wrap gap-4 justify-center">
      {(s.settings?.items || []).map((b: any, i: number) => (
        <Btn key={i} label={b.label || b.title} url={b.url} primary={b.primary !== false} />
      ))}
      {!s.settings?.items?.length && <Btn label={s.settings?.label} url={s.settings?.url} />}
    </div>
  </Wrap>
);

const Divider: SectionComp = ({ s }) => {
  const st = s.settings || {};
  if (st.style === "line") return <div className="max-w-4xl mx-auto px-5 py-6"><hr className="border-slate-200" /></div>;
  const height = typeof st.height === "number" ? st.height : 60;
  return <div style={{ height }} />;
};

const Html: SectionComp = ({ s }) => (
  <Wrap s={s}>
    <div dangerouslySetInnerHTML={{ __html: s.settings?.html || s.settings?.content || "" }} />
  </Wrap>
);

export const SECTION_REGISTRY: Record<string, SectionComp> = {
  hero: Hero,
  image_slider: ImageSlider,
  about: About,
  text_image: TextImage,
  rich_text: RichText,
  services_grid: ServicesGrid,
  features_grid: FeaturesGrid,
  stats_counter: StatsCounter,
  cta: Cta,
  testimonials: Testimonials,
  team: Team,
  gallery: Gallery,
  video: Video,
  faq: Faq,
  blog_listing: BlogListing,
  campaign_listing: CampaignListing,
  contact_form: ContactFormSection,
  map_embed: MapEmbed,
  logos: Logos,
  newsletter: Newsletter,
  buttons: Buttons,
  divider: Divider,
  html: Html,
};

export function renderSections(sections: any[], ctx: Ctx) {
  return sections.map((s) => {
    const Comp = SECTION_REGISTRY[s.type];
    if (!Comp) return null;
    return <Comp key={s.id} s={s} ctx={ctx} />;
  });
}
