import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Copy,
  Clock,
  LockKeyhole,
  MessageCircle,
  Send,
  Sparkles,
  ArrowUpRight,
  MapPin,
  House,
  Images,
  Tag,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { z } from "zod";

import heroMody from "@/assets/hero-mody.jpg";
import homeSocialImage from "@/assets/mody-home-social.jpg.asset.json";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import modyLogo from "@/assets/mody-logo-transparent.png";
import { Button } from "@/components/ui/button";
import { Calendar as AvailabilityCalendar } from "@/components/ui/calendar";
import { ChatPanel } from "@/components/ChatPanel";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getPublicBookingDates, submitBooking } from "@/lib/bookings.functions";
import { listRecentPublishedPhotos } from "@/lib/gallery.functions";
import { getRequestOrigin } from "@/lib/origin.functions";
import { getAppearance } from "@/lib/appearance.functions";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [galleryResult, originResult, appearanceResult] = await Promise.allSettled([
      listRecentPublishedPhotos(),
      getRequestOrigin(),
      getAppearance(),
    ]);

    if (galleryResult.status === "rejected") {
      console.error("Homepage gallery could not be loaded", galleryResult.reason);
    }
    if (originResult.status === "rejected") {
      console.error("Homepage request origin could not be resolved", originResult.reason);
    }
    if (appearanceResult.status === "rejected") {
      console.error("Homepage appearance could not be loaded", appearanceResult.reason);
    }

    return {
      photos: galleryResult.status === "fulfilled" ? galleryResult.value.photos : [],
      origin: originResult.status === "fulfilled" ? originResult.value : "",
      customHero:
        appearanceResult.status === "fulfilled" ? appearanceResult.value.customHero : false,
      heroVersion:
        appearanceResult.status === "fulfilled" ? appearanceResult.value.heroVersion : null,
      customShare:
        appearanceResult.status === "fulfilled" ? appearanceResult.value.customShare : false,
      shareVersion:
        appearanceResult.status === "fulfilled" ? appearanceResult.value.shareVersion : null,
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "Mody Photography | Shootings & mariages à Casablanca" },
      {
        name: "description",
        content:
          "Découvrez les shootings de Mody à Casablanca : portraits en studio et en extérieur, mariages et baptêmes. Consultez les tarifs et réservez votre séance.",
      },
      { property: "og:title", content: "Mody Photography — Shootings à Casablanca" },
      {
        property: "og:description",
        content:
          "Portraits, studio, extérieurs, mariages et baptêmes à Casablanca. Découvrez l’univers de Mody. Every shoot is a masterpiece.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_MA" },
      { property: "og:site_name", content: "Mody Photography" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Mody Photography — Shootings à Casablanca" },
      {
        name: "twitter:description",
        content:
          "Portraits, studio, extérieurs, mariages et baptêmes à Casablanca. Découvrez l’univers de Mody. Every shoot is a masterpiece.",
      },
      ...(loaderData?.origin
        ? [
            {
              property: "og:image",
              content: new URL(
                loaderData.customShare
                  ? `/api/public/media?kind=home-share${loaderData.shareVersion ? `&v=${loaderData.shareVersion}` : ""}`
                  : homeSocialImage.url,
                loaderData.origin,
              ).href,
            },
            {
              name: "twitter:image",
              content: new URL(
                loaderData.customShare
                  ? `/api/public/media?kind=home-share${loaderData.shareVersion ? `&v=${loaderData.shareVersion}` : ""}`
                  : homeSocialImage.url,
                loaderData.origin,
              ).href,
            },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:image:type", content: "image/jpeg" },
            { property: "og:image:alt", content: "Photo d’accueil de Mody Photography" },
            { name: "twitter:image:alt", content: "Photo d’accueil de Mody Photography" },
          ]
        : []),
    ],
  }),
  component: Index,
});

const disciplines = [
  { label: "Portraits", dot: "text-tomato" },
  { label: "Mode", dot: "text-mint" },
  { label: "Rue", dot: "text-butter" },
  { label: "Éditorial", dot: "text-pink" },
  { label: "Marque", dot: "text-lilac" },
];

const WHATSAPP_NUMBER = "212645914716";
const WHATSAPP_DISPLAY = "+212 6 45 91 47 16";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const socialLinks = [
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@modyphotographer?_r=1&_t=ZS-95pzf6ZAyDH",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/moomojr?igsh=YmlmcHVwaTA4c3Rx&utm_source=qr",
  },
  {
    label: "Snap",
    href: "https://snapchat.com/t/5HuNVcAs",
  },
];

const frames = [
  { src: gallery1, alt: "Portrait mode sous néons, contre un mur de briques", bg: "bg-pink/50" },
  {
    src: gallery2,
    alt: "Scène de rue au soleil couchant, cycliste et ombres longues",
    bg: "bg-butter/60",
  },
  {
    src: gallery3,
    alt: "Nature morte en studio, bol en céramique sur chêne ancien",
    bg: "bg-mint/50",
  },
  { src: gallery4, alt: "Portrait éditorial sur un rooftop, rire spontané", bg: "bg-lilac/50" },
];

const services = [
  {
    title: "Studio & extérieurs",
    body: "Votre portrait, votre style. En studio ou à ciel ouvert, prenez le temps de vous révéler.",
    price: "à partir de 200dh",
    priceClass: "text-butter",
    cardClass: "bg-ink text-cream",
    bodyClass: "text-cream/70",
  },
  {
    title: "Mariages & baptêmes",
    body: "Reportage photo pour les moments familiaux, avec déplacement partout sur Casablanca.",
    price: "à partir de 800dh",
    priceClass: "text-cream",
    cardClass: "bg-tomato text-cream",
    bodyClass: "text-cream/80",
  },
  {
    title: "Vidéo Réel",
    body: "Le mouvement, l’énergie, l’instant. Un format court pour TikTok, Instagram et Snap.",
    price: "300dh",
    priceClass: "text-lilac",
    cardClass: "bg-card text-ink",
    bodyClass: "text-ink/70",
  },
];

const pricingSections = [
  {
    title: "Mariages & Baptême",
    note: "Déplacement partout sur Casablanca. Hors Casablanca, les frais de transport sont à prévoir.",
    headerClass: "bg-foreground text-cream",
    offers: [
      { label: "30 Photos", price: "800dh" },
      { label: "60 Photos", price: "1500dh" },
      { label: "80 Photos", price: "2000dh" },
      { label: "Video Réel", price: "300dh" },
    ],
  },
  {
    title: "Studio - Extérieurs",
    note: "Pour les shootings extérieurs, les frais de transport sont à prévoir.",
    headerClass: "bg-primary text-primary-foreground",
    offers: [
      { label: "4 Photos", price: "200dh" },
      { label: "8 Photos", price: "400dh" },
      { label: "10 Photos", price: "500dh" },
      { label: "Video Réel", price: "300dh" },
    ],
  },
];

const allOffers = pricingSections.flatMap((section) =>
  section.offers.map((offer) => `${offer.label} — ${section.title} — ${offer.price}`),
);

const bookingHours = Array.from({ length: 14 }, (_, index) => String(index + 9).padStart(2, "0"));
const bookingMinutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));

const initialReservation = {
  nom: "",
  telephone: "",
  date: "",
  heure: "",
  formule: allOffers[0] ?? "",
  message: "",
};

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

function getAvailabilityMonthRange(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { startDate: formatLocalDate(start), endDate: formatLocalDate(end) };
}

const reservationSchema = z.object({
  nom: z.string().trim().min(2, "Ajoutez un nom complet.").max(80, "Le nom est trop long."),
  telephone: z
    .string()
    .trim()
    .regex(/^[+0-9 ().-]{8,24}$/, "Ajoutez un numéro de téléphone valide."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choisissez une date valide.")
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }, "Choisissez une date valide."),
  heure: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choisissez une heure valide.")
    .refine(
      (value) => value >= "09:00" && value <= "22:00",
      "Choisissez une heure entre 09:00 et 22:00.",
    ),
  formule: z
    .string()
    .trim()
    .min(1, "Choisissez une formule.")
    .max(120, "La formule est trop longue."),
  message: z.string().trim().max(500, "Le message est trop long."),
});

function createWhatsappHref(formule: string, details?: typeof initialReservation) {
  const lines = [
    "Bonjour Mody, je veux réserver une séance photo.",
    `Formule : ${formule || "à choisir"}`,
    details?.nom.trim() ? `Nom : ${details.nom.trim()}` : "",
    details?.telephone.trim() ? `Téléphone : ${details.telephone.trim()}` : "",
    details?.date.trim()
      ? `Date et heure souhaitées : ${details.date.trim()}${details.heure.trim() ? ` à ${details.heure.trim()}` : ""}`
      : "",
    details?.message.trim() ? `Message : ${details.message.trim()}` : "",
  ].filter(Boolean);

  return `${WHATSAPP_URL}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function Index() {
  const { photos: publishedPhotos, customHero, heroVersion } = Route.useLoaderData();
  const queryClient = useQueryClient();
  const heroUrl = customHero
    ? `/api/public/media?kind=hero${heroVersion ? `&v=${heroVersion}` : ""}`
    : heroMody;
  const [reservation, setReservation] = useState(initialReservation);
  const [availabilityMonth, setAvailabilityMonth] = useState(() => new Date());
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [pickerHour, setPickerHour] = useState("09");
  const [pickerMinute, setPickerMinute] = useState("00");
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error">("success");
  const availabilityRange = getAvailabilityMonthRange(availabilityMonth);
  const availabilityQuery = useQuery({
    queryKey: ["public-booking-dates", availabilityRange.startDate, availabilityRange.endDate],
    queryFn: () => getPublicBookingDates({ data: availabilityRange }),
  });
  const publicBookingDates = availabilityQuery.data ?? [];
  const bookedDates = publicBookingDates
    .filter((bookingDate) => !bookingDate.fully_booked)
    .map((bookingDate) => parseLocalDate(bookingDate.event_date));
  const fullyBookedDates = publicBookingDates
    .filter((bookingDate) => bookingDate.fully_booked)
    .map((bookingDate) => parseLocalDate(bookingDate.event_date));
  const selectedBookingDate = publicBookingDates.find(
    (bookingDate) => bookingDate.event_date === reservation.date,
  );

  const whatsappHref = useMemo(
    () => createWhatsappHref(reservation.formule, reservation),
    [reservation],
  );

  function selectOffer(formule: string) {
    setReservation((current) => ({ ...current, formule }));
    setFeedback("");
    document.getElementById("reservation")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleReservationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = reservationSchema.safeParse(reservation);

    if (!result.success) {
      setFeedbackType("error");
      setFeedback(result.error.issues[0]?.message ?? "Vérifiez les informations de réservation.");
      return;
    }

    if (selectedBookingDate?.booked_times.includes(result.data.heure)) {
      setFeedbackType("error");
      setFeedback(
        "Cette date et cette heure sont déjà réservées. Choisissez une autre heure ou une autre date.",
      );
      return;
    }

    setReservation(result.data);
    try {
      const res = await submitBooking({
        data: {
          name: result.data.nom,
          phone: result.data.telephone,
          offer: result.data.formule,
          event_date: result.data.date,
          event_time: result.data.heure,
          message: result.data.message,
        },
      });
      if (!res.ok) {
        setFeedbackType("error");
        setFeedback(res.error);
        return;
      }
      setFeedbackType("success");
      setFeedback(
        "Demande envoyée à Mody ! Il vous recontacte vite. Vous pouvez aussi l'envoyer sur WhatsApp Pro.",
      );
      await queryClient.invalidateQueries({ queryKey: ["public-booking-dates"] });
    } catch {
      setFeedbackType("error");
      setFeedback(
        "Impossible de vérifier la disponibilité ou d'envoyer la demande. Réessayez ou utilisez WhatsApp.",
      );
    }
  }

  async function copyReservation() {
    const text = decodeURIComponent(whatsappHref.split("text=")[1] ?? "");
    await navigator.clipboard.writeText(text);
    setFeedbackType("success");
    setFeedback("La demande de réservation est copiée.");
  }

  return (
    <div className="home-page min-h-screen overflow-x-hidden bg-background font-body text-foreground antialiased selection:bg-primary selection:text-primary-foreground">
      <Header />
      <ChatPanel
        mode="booking"
        title="Assistant Mody"
        greeting="Bonjour ! Je suis l’assistant de Mody Photography. Je peux vous renseigner sur les formules, les tarifs, les déplacements ou la réservation. Que souhaitez-vous savoir ?"
      />
      <MobileBottomNav />

      <main>
        {/* Hero */}
        <section
          id="accueil"
          className="home-hero relative isolate overflow-hidden bg-ink text-cream"
        >
          <img
            src={heroUrl}
            alt={
              customHero
                ? "Photo d’accueil de Mody Photography"
                : "Inspiration photographique : portrait avec un appareil argentique"
            }
            width={1200}
            height={768}
            fetchPriority="high"
            decoding="async"
            className="home-hero-photo absolute inset-0 -z-20 h-full w-full object-cover object-[50%_15%]"
          />
          <div className="home-hero-shade absolute inset-0 -z-10" />
          <div className="home-hero-content mx-auto flex h-full max-w-[92rem] flex-col justify-between px-5 py-8 sm:px-10 sm:py-10">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 text-xs font-bold uppercase">
              <span className="flex min-w-0 items-center gap-2">
                <MapPin className="size-4 shrink-0" /> Casablanca, Maroc
              </span>
              <span className="border-b border-cream/50 pb-1">Photo & vidéo</span>
            </div>
            <div className="max-w-2xl py-10">
              <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase text-butter">
                <span className="h-px w-8 bg-butter" /> Un regard. Votre histoire.
              </p>
              <h1 className="home-hero-title rise font-display uppercase">
                Mody
                <br />
                <span className="text-butter">Photography.</span>
              </h1>
              <p className="mt-6 text-lg font-medium sm:text-2xl">Every shoot is a masterpiece</p>
              <p className="mt-3 max-w-[35ch] text-sm leading-relaxed text-cream/80 sm:text-base">
                Du studio aux grands jours. Des images qui vous ressemblent, des moments qui
                restent.
              </p>
              <div className="mt-8 grid max-w-sm gap-3 sm:flex sm:max-w-none">
                <Button asChild className="h-12 rounded-full px-6 font-bold">
                  <a href="#reservation">
                    Réserver une séance <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 rounded-full border-cream/60 bg-transparent px-6 text-cream hover:bg-cream hover:text-ink"
                >
                  <a href="#galerie">
                    Explorer les images <ArrowRight aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 border-t border-cream/30 pt-4 text-xs text-cream/80">
              <span>Studio · Extérieurs · Mariages & baptêmes</span>
              <a
                href="#galerie"
                aria-label="Découvrir la galerie"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-cream/50"
              >
                <ArrowRight className="size-4 rotate-90" />
              </a>
            </div>
          </div>
        </section>

        {/* Discipline marquee */}
        <div className="home-disciplines border-y border-foreground/10 bg-foreground py-4">
          <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-center gap-x-8 gap-y-1 px-5 text-sm font-bold uppercase tracking-normal text-cream/80">
            {disciplines.map((d, i) => (
              <span key={d.label} className="flex items-center gap-8">
                {i > 0 && <span className={d.dot}>✦</span>}
                <span>{d.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Gallery */}
        <section id="galerie" className="home-gallery-section scroll-mt-20 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-[92rem]">
            <div className="mb-10 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div>
                <p className="mb-3 text-xs font-bold uppercase text-primary">01 / Le portfolio</p>
                <h2 className="font-display text-4xl uppercase leading-none tracking-normal text-balance sm:text-5xl">
                  Le regard Mody.
                </h2>
              </div>
              <p className="max-w-[32ch] text-pretty text-sm font-medium text-muted-foreground">
                Portraits, instants de vie et regards singuliers. L’univers de Mody, en images.
              </p>
            </div>

            <div className="home-gallery grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {(publishedPhotos.length > 0 ? publishedPhotos : frames)
                .slice(0, 8)
                .map((frame, index) => {
                  const isPublished = "url" in frame;
                  const image = isPublished ? frame.url : frame.src;
                  const content = (
                    <figure
                      className={`group w-full overflow-hidden rounded-lg ${isPublished ? "bg-muted" : frame.bg} photo-frame`}
                    >
                      <img
                        src={image}
                        alt={isPublished ? `Photo du shooting ${frame.title}` : frame.alt}
                        loading="lazy"
                        width={768}
                        height={1024}
                        decoding="async"
                        className="home-gallery-image aspect-[3/4] w-full object-cover transition-transform duration-500"
                      />
                    </figure>
                  );
                  return isPublished ? (
                    <Link
                      className="home-gallery-item group min-w-0"
                      key={frame.id}
                      to="/shootings/$slug"
                      params={{ slug: frame.slug }}
                    >
                      {content}
                      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                        <span className="truncate text-sm font-bold">{frame.title}</span>
                        <ArrowUpRight className="size-4" />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Voir la série</p>
                    </Link>
                  ) : (
                    <div className="home-gallery-item min-w-0" key={frame.src}>
                      {content}
                      <div className="mt-3 flex justify-between text-sm font-bold">
                        <span>
                          {["Portrait", "Instants de rue", "Studio", "Éditorial"][index % 4]}
                        </span>
                        <span className="text-muted-foreground">0{index + 1}</span>
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="mt-8 flex justify-end">
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/shootings">
                  Tous les shootings <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Services */}
        <section
          id="services"
          className="home-services scroll-mt-20 border-t border-foreground/15 px-5 py-14 sm:py-18"
        >
          <div className="mx-auto max-w-[92rem]">
            <div className="mb-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <div>
                <p className="mb-3 text-xs font-bold uppercase text-primary">
                  02 / Les expériences
                </p>
                <h2 className="font-display text-4xl uppercase leading-none text-balance sm:text-5xl">
                  Des images pour vos moments.
                </h2>
              </div>
              <p className="max-w-[34ch] text-pretty text-sm leading-relaxed text-muted-foreground">
                Une séance pensée autour de votre histoire, de votre style et de l’occasion.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {services.map((s) => (
                <article
                  key={s.title}
                  className={`home-service-card flex min-h-52 flex-col rounded-2xl p-6 sm:p-7 ${s.cardClass}`}
                >
                  <h3 className="font-display text-2xl uppercase tracking-normal">{s.title}</h3>
                  <p
                    className={`mt-3 max-w-[34ch] text-pretty text-sm leading-relaxed ${s.bodyClass}`}
                  >
                    {s.body}
                  </p>
                  <p className={`mt-auto pt-5 text-lg font-bold ${s.priceClass}`}>{s.price}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Tarifs */}
        <section
          id="tarifs"
          className="home-pricing scroll-mt-20 border-y-2 border-foreground bg-foreground px-5 py-16 text-cream sm:py-20"
        >
          <div className="mx-auto max-w-[92rem]">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-3 text-xs font-bold uppercase text-cream/60">
                  03 / Formules & tarifs
                </p>
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold uppercase tracking-normal text-primary-foreground">
                  <Sparkles aria-hidden="true" className="size-4" />
                  Tarifs officiels
                </p>
                <h2 className="font-display text-5xl uppercase leading-none text-balance sm:text-7xl">
                  Tarifs Mody
                </h2>
              </div>
              <p className="max-w-[35ch] text-pretty text-sm font-medium text-cream/75">
                Un portrait ou un grand jour ? Trouvez la formule qui vous correspond.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {pricingSections.map((section) => (
                <article
                  key={section.title}
                  className="overflow-hidden rounded-3xl border-2 border-cream bg-card text-foreground"
                >
                  <div className={`${section.headerClass} p-6`}>
                    <h3 className="font-display text-4xl uppercase leading-none sm:text-5xl">
                      {section.title}
                    </h3>
                  </div>
                  <div className="divide-y-2 divide-foreground/15">
                    {section.offers.map((offer) => {
                      const formule = `${offer.label} — ${section.title} — ${offer.price}`;
                      return (
                        <div
                          key={formule}
                          className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center"
                        >
                          <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                            <p className="text-xl font-bold">{offer.label}</p>
                            <span className="h-px min-w-0 flex-1 bg-foreground/15" />
                            <p className="text-2xl font-bold text-primary">{offer.price}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              className="rounded-full"
                              onClick={() => selectOffer(formule)}
                            >
                              <CalendarDays aria-hidden="true" />
                              Choisir
                            </Button>
                            <Button asChild size="sm" className="rounded-full">
                              <a
                                href={createWhatsappHref(formule)}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MessageCircle aria-hidden="true" />
                                WhatsApp
                              </a>
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="border-t-2 border-foreground/15 p-5 text-sm font-medium text-muted-foreground">
                    {section.note}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Reservation */}
        <section id="reservation" className="home-reservation scroll-mt-24 px-5 py-16 sm:py-20">
          <div className="mx-auto grid min-w-0 max-w-[92rem] gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
            <div className="min-w-0">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-bold uppercase tracking-normal text-cream">
                <Send aria-hidden="true" className="size-4" />
                04 / Réservation
              </p>
              <h2 className="font-display text-5xl uppercase leading-none text-balance sm:text-7xl">
                Votre prochain
                <br />
                shooting commence ici.
              </h2>
              <p className="mt-5 max-w-[42ch] text-pretty text-base leading-relaxed text-muted-foreground">
                Une date, une idée, une envie ? Parlons de votre séance. Mody vous recontactera pour
                confirmer les détails.
              </p>
              <div className="mt-8 border-t border-foreground/20 py-6">
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  Vous préférez en parler ?
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-3 text-xl font-bold hover:text-primary sm:text-2xl"
                >
                  <MessageCircle className="size-5 shrink-0" />
                  {WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>

            <form onSubmit={handleReservationSubmit} className="home-booking-form min-w-0">
              <div className="grid min-w-0 gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-bold">
                  Nom
                  <input
                    value={reservation.nom}
                    onChange={(event) =>
                      setReservation((current) => ({ ...current, nom: event.target.value }))
                    }
                    className="h-12 min-w-0 w-full rounded-xl border-2 border-foreground bg-background px-4 text-base font-medium outline-none focus:ring-2 focus:ring-primary"
                    autoComplete="name"
                    placeholder="Votre nom"
                    required
                  />
                </label>
                <label className="grid gap-2 text-sm font-bold">
                  Téléphone
                  <input
                    value={reservation.telephone}
                    onChange={(event) =>
                      setReservation((current) => ({ ...current, telephone: event.target.value }))
                    }
                    className="h-12 min-w-0 w-full rounded-xl border-2 border-foreground bg-background px-4 text-base font-medium outline-none focus:ring-2 focus:ring-primary"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+212 ..."
                    required
                  />
                </label>
              </div>

              <label className="mt-4 grid gap-2 text-sm font-bold">
                Formule
                <select
                  value={reservation.formule}
                  onChange={(event) =>
                    setReservation((current) => ({ ...current, formule: event.target.value }))
                  }
                  className="h-12 min-w-0 w-full rounded-xl border-2 border-foreground bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary sm:px-4 sm:text-base"
                >
                  {allOffers.map((offer) => (
                    <option key={offer} value={offer}>
                      {offer}
                    </option>
                  ))}
                </select>
              </label>

              <div className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
                <div role="group" aria-labelledby="reservation-date-label" aria-required="true">
                  <p id="reservation-date-label" className="mb-2 text-sm font-bold">
                    Date souhaitée
                  </p>
                  <AvailabilityCalendar
                    mode="single"
                    month={availabilityMonth}
                    onMonthChange={setAvailabilityMonth}
                    selected={reservation.date ? parseLocalDate(reservation.date) : undefined}
                    showOutsideDays={false}
                    onSelect={(date) =>
                      setReservation((current) => ({
                        ...current,
                        date: date ? formatLocalDate(date) : "",
                        heure: date ? current.heure : "",
                      }))
                    }
                    disabled={[
                      {
                        before: new Date(
                          new Date().getFullYear(),
                          new Date().getMonth(),
                          new Date().getDate(),
                        ),
                      },
                      ...fullyBookedDates,
                    ]}
                    modifiers={{ booked: bookedDates, fullyBooked: fullyBookedDates }}
                    modifiersClassNames={{
                      booked:
                        "bg-primary/15 font-bold text-primary underline decoration-2 underline-offset-4",
                      fullyBooked: "line-through opacity-50",
                    }}
                    className="w-full rounded-xl border-2 border-foreground"
                  />
                  <div
                    className="mt-2 space-y-1 text-xs font-medium text-muted-foreground"
                    aria-live="polite"
                  >
                    {availabilityQuery.isLoading ? (
                      <p role="status">Chargement des disponibilités…</p>
                    ) : availabilityQuery.isError ? (
                      <p role="alert">
                        Impossible de charger le calendrier. La disponibilité sera vérifiée à
                        l’envoi.
                      </p>
                    ) : (
                      <>
                        {selectedBookingDate?.booked_times.length ? (
                          <p>
                            Heures déjà réservées ce jour :{" "}
                            {selectedBookingDate.booked_times.join(", ")}. Choisissez une autre
                            heure.
                          </p>
                        ) : null}
                        <p>
                          Les dates soulignées ont déjà une réservation; une autre heure reste
                          possible.
                        </p>
                        <p>
                          Les dates barrées n’ont plus de créneau disponible. Horaires :
                          09:00–22:00.
                        </p>
                      </>
                    )}
                  </div>
                </div>
                <div className="grid content-start gap-2 text-sm font-bold">
                  <label htmlFor="reservation-time">Heure souhaitée (24 h)</label>
                  <Popover
                    open={timePickerOpen}
                    onOpenChange={(open) => {
                      if (open) {
                        const currentTime = reservation.heure.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
                        setPickerHour(currentTime?.[1] ?? "09");
                        setPickerMinute(currentTime?.[2] ?? "00");
                      }
                      setTimePickerOpen(open);
                    }}
                  >
                    <div className="relative">
                      <input
                        id="reservation-time"
                        type="text"
                        maxLength={5}
                        pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
                        title="Saisissez une heure au format 24 h, par exemple 15:30."
                        placeholder="HH:MM"
                        required
                        value={reservation.heure}
                        onChange={(event) =>
                          setReservation((current) => ({ ...current, heure: event.target.value }))
                        }
                        className="h-12 min-w-0 w-full rounded-xl border-2 border-foreground bg-background px-4 pr-12 text-base font-medium outline-none focus:ring-2 focus:ring-primary"
                      />
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          aria-label="Ouvrir le choix de l’heure"
                          aria-haspopup="dialog"
                          aria-expanded={timePickerOpen}
                          className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <Clock className="size-5" aria-hidden="true" />
                        </button>
                      </PopoverTrigger>
                    </div>
                    <PopoverContent align="end" className="w-72">
                      <p className="font-bold">Choisir une heure (24 h)</p>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="grid gap-1">
                          <span className="text-xs font-medium text-muted-foreground">Heure</span>
                          <Select value={pickerHour} onValueChange={setPickerHour}>
                            <SelectTrigger aria-label="Heure">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {bookingHours.map((hour) => (
                                <SelectItem key={hour} value={hour}>
                                  {hour}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-1">
                          <span className="text-xs font-medium text-muted-foreground">Minutes</span>
                          <Select value={pickerMinute} onValueChange={setPickerMinute}>
                            <SelectTrigger aria-label="Minutes">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {bookingMinutes.map((minute) => (
                                <SelectItem
                                  key={minute}
                                  value={minute}
                                  disabled={
                                    (pickerHour === "22" && minute !== "00") ||
                                    (selectedBookingDate?.booked_times.includes(
                                      `${pickerHour}:${minute}`,
                                    ) ??
                                      false)
                                  }
                                >
                                  {minute}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button
                        type="button"
                        className="mt-4 w-full"
                        onClick={() => {
                          setReservation((current) => ({
                            ...current,
                            heure: `${pickerHour}:${pickerMinute}`,
                          }));
                          setTimePickerOpen(false);
                        }}
                      >
                        Choisir cette heure
                      </Button>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <label className="mt-4 grid gap-2 text-sm font-bold">
                Message
                <textarea
                  value={reservation.message}
                  onChange={(event) =>
                    setReservation((current) => ({ ...current, message: event.target.value }))
                  }
                  className="min-h-32 min-w-0 w-full resize-y rounded-xl border-2 border-foreground bg-background px-4 py-3 text-base font-medium outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Lieu, style voulu, nombre de personnes..."
                />
              </label>

              {feedback && (
                <p
                  role={feedbackType === "error" ? "alert" : "status"}
                  aria-live={feedbackType === "error" ? "assertive" : "polite"}
                  className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${feedbackType === "success" ? "bg-mint text-cream" : "bg-primary text-primary-foreground"}`}
                >
                  {feedback}
                </p>
              )}

              <div className="mt-5 grid gap-3">
                <Button
                  type="submit"
                  className="h-12 w-full min-w-0 rounded-full px-4 text-sm sm:text-base"
                >
                  <Send aria-hidden="true" />
                  Envoyer ma demande
                </Button>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <Button
                    asChild
                    variant="secondary"
                    className="h-12 min-w-0 rounded-full px-3 text-sm sm:px-4"
                  >
                    <a href={whatsappHref} target="_blank" rel="noreferrer">
                      <MessageCircle aria-hidden="true" />
                      WhatsApp Pro
                    </a>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 rounded-full px-3"
                    onClick={copyReservation}
                    aria-label="Copier la demande"
                    title="Copier la demande"
                  >
                    <Copy aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">Copier</span>
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Contact CTA */}
        <section
          id="contact"
          className="home-contact scroll-mt-20 border-y-2 border-foreground bg-mint px-5 py-12 sm:py-16"
        >
          <div className="mx-auto max-w-[92rem]">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <p className="mb-3 text-xs font-bold uppercase text-ink/60">05 / Contact</p>
                <h2 className="font-display text-4xl uppercase leading-[0.9] tracking-normal text-balance text-ink sm:text-6xl">
                  Créons quelque
                  <br />
                  chose de fort.
                </h2>
                <p className="mt-4 max-w-[40ch] text-pretty text-base leading-relaxed text-ink/80">
                  Racontez-moi l'histoire que vous voulez raconter — j'apporterai l'appareil, la
                  lumière et l'audace.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <Button
                  asChild
                  variant="secondary"
                  className="h-auto rounded-2xl px-6 py-4 text-lg ring-2 ring-foreground transition-transform hover:-translate-y-0.5"
                >
                  <a href={WHATSAPP_URL} target="_blank" rel="noreferrer">
                    <MessageCircle aria-hidden="true" />
                    {WHATSAPP_DISPLAY}
                  </a>
                </Button>
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <Button
                      key={social.label}
                      asChild
                      variant="outline"
                      className="rounded-full bg-foreground text-cream hover:bg-primary hover:text-primary-foreground"
                    >
                      <a href={social.href} target="_blank" rel="noreferrer">
                        {social.label}
                      </a>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer border-t-2 border-foreground px-5 py-8">
        <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-medium text-muted-foreground">© 2026 Mody Photographie</p>
          <div className="flex items-center gap-4">
            <p className="text-sm font-medium text-muted-foreground">
              Every shoot is a masterpiece.
            </p>
            <Button asChild variant="ghost" size="icon" title="Espace Mody">
              <Link to="/admin" aria-label="Ouvrir l’espace Mody">
                <LockKeyhole className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Header() {
  return (
    <header className="home-header sticky top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur-md">
      <div className="home-header-inner mx-auto grid max-w-[92rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:flex sm:justify-between sm:px-10 sm:py-4">
        <Link to="/" className="min-w-0" aria-label="Mody Photography, accueil">
          <span className="inline-block rounded-full bg-ink px-3 py-1.5">
            <img src={modyLogo} alt="Mody Photography" className="h-7 w-auto" />
          </span>
        </Link>
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-6 text-sm font-medium lg:flex"
        >
          <a href="#galerie" className="hover:text-primary">
            Portfolio
          </a>
          <Link to="/shootings" className="hover:text-primary">
            Shootings
          </Link>
          <a href="#services" className="hover:text-primary">
            Séances
          </a>
          <a href="#tarifs" className="hover:text-primary">
            Tarifs
          </a>
          <a href="#contact" className="hover:text-primary">
            Contact
          </a>
        </nav>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Button asChild className="h-10 rounded-full px-4 font-bold">
            <a href="#reservation">
              Réserver <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}

const mobileNavigation = [
  { id: "accueil", label: "Accueil", icon: House },
  { id: "galerie", label: "Galerie", icon: Images },
  { id: "services", label: "Séances", icon: Camera },
  { id: "tarifs", label: "Tarifs", icon: Tag },
  { id: "reservation", label: "Réserver", icon: CalendarDays },
] as const;

function MobileBottomNav() {
  const [activeSection, setActiveSection] = useState<string>("accueil");

  useEffect(() => {
    const sections = mobileNavigation
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (activeEntry) setActiveSection(activeEntry.target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="home-mobile-dock" aria-label="Navigation rapide">
      <div className="home-mobile-dock-inner">
        {mobileNavigation.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? "location" : undefined}
            className={`home-mobile-dock-link${id === "reservation" ? " home-mobile-dock-booking" : ""}`}
          >
            <span className="home-mobile-dock-icon">
              <Icon aria-hidden="true" />
            </span>
            <span>{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
