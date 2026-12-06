export const SALON_DATA = {
  // 1. BRAND & NAVBAR
  brand: {
    name: 'ATELIER VÉRA',
    ctaText: 'Book Session',
    copyright: '© 2026 Atelier Véra — All Rights Reserved',
  },

  // 2. HERO SECTION
  hero: {
    eyebrow: 'Architectural Hair & Lash Artistry',
    titleLine1: 'SCULPTING',
    titleLine2: 'MODERN FORM.',
    backgroundImage:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1800&q=80',
  },
// 2.5 KINETIC MARQUEE & ASYMMETRICAL MANIFESTO
  manifesto: {
    marqueeWords: [
      'ARCHITECTURAL PRECISION',
      'BOTANICAL ALCHEMY',
      'BESPOKE LASH ARTISTRY',
      'SCULPTED SILHOUETTES',
      'INTENTIONAL RITUALS',
    ],
    eyebrow: '00 / The Philosophy',
    statement:
      'We reject rushed, assembly-line beauty. Every cut, pigment gloss, and 0.03mm lash fan is bespoke architecture—tailored to your bone structure, natural texture, and quiet confidence.',
    signature: '— Elena Rostova, Founder',
    tallImage:
      'https://images.unsplash.com/photo-1522337094846-8a818192de1f?auto=format&fit=crop&w=900&q=80',
    floatingDetailImage:
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=700&q=80',
    detailCaption: 'ATELIER SANCTUARY · PRIVATE SUITES',
  },
  // 3. SCROLL-SCRUBBED LASH RITUAL SECTION
  ritual: {
    watermark: 'CASHMERE LASH',
    step1: {
      tag: '01 / Isolate & Place',
      title: '0.03mm Cashmere Fans',
      description:
        'Each hand-fanned silk cluster is isolated and placed 1mm from the lash line for weightless comfort and zero tension.',
    },
    step2: {
      tag: '02 / Nano-Mist Cure',
      title: '6-Week Feather Retention',
      description:
        'Instant humidity-sealed medical-grade adhesive locks the curl in place—waterproof immediately with zero fumes.',
    },
  },

  // 4. HORIZONTAL LOOKBOOK GALLERY
  lookbook: {
    eyebrow: 'Curated Archive',
    heading: 'SEASONAL LOOKBOOK',
    scrollHint: 'Scroll to explore →',
    items: [
      {
        title: 'SCULPTED BOB',
        tag: '01 / PRECISION CUT',
        img: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80',
      },
      {
        title: 'SILK GLOSS',
        tag: '02 / BOTANICAL GLAZE',
        img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
      },
      {
        title: 'EDITORIAL WAVE',
        tag: '03 / TEXTURE & VOLUME',
        img: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=900&q=80',
      },
      {
        title: 'NOIR BALAYAGE',
        tag: '04 / DIMENSIONAL COLOR',
        img: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },

  // 5. SERVICE MENU & PRICES
  menu: {
    eyebrow: 'Bespoke Treatments',
    headingMain: 'SERVICE',
    headingItalic: 'CURATION',
    categories: [
      { key: 'ALL', label: 'All' },
      { key: 'HAIR', label: 'Architecture' },
      { key: 'LASH', label: 'Lash Artistry' },
      { key: 'COLOR', label: 'Color & Gloss' },
      { key: 'RITUAL', label: 'Rituals' },
    ],
    services: [
      {
        id: '01',
        category: 'HAIR',
        name: 'Architectural Cut & Blowout',
        duration: '60 MIN',
        price: '$110',
        detail: 'Tailored dry & wet precision cutting mapped to bone structure and natural fall.',
        img: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: '02',
        category: 'LASH',
        name: 'Cashmere Wispy Lash Set',
        duration: '120 MIN',
        price: '$185',
        detail: 'Ultra-fine 0.03mm faux-mink fans hand-mapped to elongate and lift the outer eye.',
        img: 'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: '03',
        category: 'COLOR',
        name: 'Dimensional Noir Balayage',
        duration: '180 MIN',
        price: '$260',
        detail: 'Hand-painted low-contrast ribbons with custom glossing toner.',
        img: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: '04',
        category: 'LASH',
        name: 'Keratin Lash Lift & Noir Tint',
        duration: '60 MIN',
        price: '$115',
        detail: 'Gentle curl infusion and deep botanical pigment for effortless natural definition.',
        img: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: '05',
        category: 'RITUAL',
        name: 'Camellia Scalp & Lipid Therapy',
        duration: '50 MIN',
        price: '$125',
        detail: 'Warm cold-pressed Elixir N°04 infusion with lymphatic acupressure massage.',
        img: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80',
      },
    ],
  },

  // 6. FOOTER CTA & STUDIO INFO
  footer: {
    eyebrow: 'Private Appointments',
    heading: 'Reserve Your Chair',
    address: '42 Mercer Street, Suite 3B · SoHo',
    hours: 'Tue – Sun · 10:00 AM – 8:00 PM',
    instagram: '@ateliervera.salon',
    phone: '+1 (212) 555-0194',
  },

  // 7. BOOKING DRAWER DATA
  booking: {
    eyebrow: 'Private Concierge',
    heading: 'Reserve Your Chair',
    stylists: [
      { id: 's1', name: 'Elena Rostova', role: 'Creative Director · Cut & Form' },
      { id: 's2', name: 'Sora Takahashi', role: 'Master Lash & Brow Artist' },
      { id: 's3', name: 'Camille Laurent', role: 'Senior Colorist & Gloss' },
    ],
    timeSlots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:15 PM', '06:00 PM'],
  },

  // 8. LIVE BOOKING NOTIFICATIONS (Email & WhatsApp)
  notifications: {
    // Get a free access key at https://web3forms.com/ using the salon owner's email
    web3FormsAccessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY,
    // Salon's WhatsApp number with country code, NO '+' or spaces (e.g., '919876543210' for India)
    salonWhatsAppNumber: '917009458742',
  },
};