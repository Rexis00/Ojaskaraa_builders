import { SectionHeading } from "@/components/ui/SectionHeading";

export const faqs = [
  {
    q: "What areas does Ojaskaraa Builders serve?",
    a: "We're based in Bharatpur, Chitwan with a branch office in Teku, Kathmandu, and we take on construction and civil engineering projects across both cities and the wider Chitwan and Kathmandu districts. We've also completed projects in Kaski, Nawalpur and Rupandehi, so if you're building outside our two office towns, it's still worth reaching out.",
  },
  {
    q: "What construction and civil engineering services do you offer?",
    a: "Ojaskaraa Builders handles the full building process under one roof: civil engineering and structural design, architecture, residential and commercial construction, and interior and exterior design. Rather than coordinating separate firms for each stage, one team carries your project from the first drawing to final handover.",
  },
  {
    q: "How much does it cost to build a house in Nepal?",
    a: "Cost depends heavily on location, structure size, floor count and finish quality, but as a starting point we've built a free online cost estimator covering cement, sand, aggregate, steel and per-square-foot rates for economy, standard and premium builds. For an accurate number for your specific plot and plan, contact us directly.",
  },
  {
    q: "Do you handle both residential and commercial construction?",
    a: "Yes. Our completed work spans private homes, boutique hotels, schools, and commercial and industrial buildings across Chitwan and Kathmandu.",
  },
  {
    q: "Do you provide interior and exterior design services separately from construction?",
    a: "Yes — our interior and exterior design work covers both residential and commercial spaces, and clients can commission design work on its own or as part of a full construction project.",
  },
  {
    q: "How long does it take to build a house in Nepal?",
    a: "Timeline depends on the size of the home, number of floors and site conditions, but a typical residential build runs from a few months for a single-storey structure to over a year for a larger, multi-storey house. We'll give you a realistic schedule once we've seen your land and plan.",
  },
  {
    q: "Do you handle the design (naksa) approval process?",
    a: "Yes — since architecture, structural engineering and construction sit under one roof at Ojaskaraa Builders, our team can prepare and manage the building design (naksa) needed for municipal approval, not just the physical construction.",
  },
  {
    q: "How do I get a quote or start a project with Ojaskaraa Builders?",
    a: "Call or WhatsApp our Bharatpur or Kathmandu office, or send your project details through the contact page. We'll ask about your land, requirements and budget to help you take the first step.",
  },
];

/**
 * The FAQ list plus its FAQPage structured data, so the questions are both
 * readable and eligible for a rich result. Lives on /faq.
 */
export function FaqList() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="border-t border-bone/10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {faqs.map((faq) => (
        <details key={faq.q} className="faq group border-b border-bone/10">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-base font-medium leading-snug text-bone/90 transition-colors duration-300 hover:text-bone md:text-lg [&::-webkit-details-marker]:hidden">
            {faq.q}
            <span className="relative mt-1.5 flex h-3 w-3 shrink-0 items-center justify-center transition-transform duration-500 ease-expo group-open:rotate-45">
              <span className="absolute h-px w-3 bg-gold-300" />
              <span className="absolute h-3 w-px bg-gold-300" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 text-sm leading-relaxed text-bone/65 md:text-base">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}
