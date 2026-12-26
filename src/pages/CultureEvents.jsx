import { Reveal } from "../components/Reveal";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { MALL_EXTERIOR, STORE_PHOTOS } from "../data/siteData";

const photo = (index, title, caption) => ({ ...STORE_PHOTOS[index], image: STORE_PHOTOS[index].src, title, caption });

const FEATURED = [
  { title: "A place to gather", caption: "A familiar landmark in the heart of Dhekiajuli.", image: MALL_EXTERIOR, alt: "Shopping centre exterior in Dhekiajuli", width: 1536, height: 1024 },
  photo(0, "A view across the mall", "Explore the floors, displays and spaces inside."),
  photo(8, "Everyday family essentials", "A look at the products and displays inside the store."),
  photo(4, "Style across generations", "Thoughtful finds for everyday moments and special occasions."),
];

const USED_TITLES = new Set(FEATURED.map((story) => story.title));

const MORE = STORE_PHOTOS.filter((_, index) => ![0, 4, 8].includes(index)).map((item) => {
  const title = USED_TITLES.has(item.caption) ? item.alt : item.caption;
  USED_TITLES.add(title);
  return { ...item, image: item.src, title, caption: item.alt };
});

const STORIES = [...FEATURED, ...MORE];

export default function CultureEvents() {
  return (
    <main className="bg-brand-paper" data-testid="culture-events-page">
      <section className="group relative isolate overflow-hidden bg-brand-ink text-white">
        <img src="/assets/about/askaran-mall-exterior.webp" alt="" decoding="async" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-12">
          <Reveal>
            <Breadcrumbs items={[{ label: "Culture & Events" }]} tone="light" className="mb-8" />
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/75">Life around the mall</p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">People, Places &amp; Moments</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85">A look inside the spaces, traditions and everyday moments that bring our community together.</p>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-brand-border bg-brand-alt">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-12 md:items-center md:py-20 lg:px-12">
          <div className="md:col-span-5">
            <p className="eyebrow">Watch &amp; discover</p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">Videos from our store</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-mid">New arrivals, festive looks and moments from Askaran Binjraj. Watch here, or follow us for the latest.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="inline-flex min-h-[44px] items-center border border-current px-5 text-sm" href="https://www.youtube.com/@askaranbinjraj" target="_blank" rel="noopener noreferrer">Subscribe on YouTube</a>
              <a className="inline-flex min-h-[44px] items-center border border-current px-5 text-sm" href="https://www.instagram.com/askaranbinjraj/" target="_blank" rel="noopener noreferrer">Follow on Instagram</a>
            </div>
          </div>
          <div className="order-first md:order-none md:col-span-7">
            {/* The channel's uploads playlist, so new videos appear without a code change. */}
            <iframe
              className="aspect-video w-full border-0"
              src="https://www.youtube-nocookie.com/embed/videoseries?list=UUm6QrY2anHIPWlJdFgDDVkQ"
              title="Latest videos from Askaran Binjraj on YouTube"
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-12">
        <Reveal>
          <p className="eyebrow">Stories from our community</p>
          <h2 className="mt-4 font-serif text-3xl sm:text-4xl">A little of everything, all in one place</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-mid">Explore the mall, discover the details and see the spaces that make every visit feel welcoming.</p>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
          {STORIES.map((story, index) => (
            <Reveal key={story.image} delay={index * 0.04}>
              <article className="group overflow-hidden border border-white/70 bg-white/60 backdrop-blur-xl">
                <div className="aspect-[4/3] overflow-hidden bg-brand-alt">
                  <img src={story.image} alt={story.alt} loading="lazy" decoding="async" width={story.width} height={story.height} className="h-full w-full object-cover contrast-[1.05] saturate-[1.08] transition-transform duration-200 group-hover:scale-[1.04]" />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-xl text-brand-ink">{story.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-mid">{story.caption}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
