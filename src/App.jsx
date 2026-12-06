import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  X,
  Check,
  Calendar,
  Clock,
  User,
  Phone,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { SALON_DATA } from './salonData';
import { supabase } from './supabaseClient';
import AdminPortal from './AdminPortal';

gsap.registerPlugin(ScrollTrigger);

// Reusable Magnetic Button Wrapper
function MagneticButton({ children, onClick, className = '', cursorText = 'BOOK' }) {
  const btnRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.28;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
    gsap.to(btnRef.current, { x, y, duration: 0.4, ease: 'power3.out' });
  };

  const handleMouseLeave = () => {
    if (!btnRef.current) return;
    gsap.to(btnRef.current, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  };

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor={cursorText}
      className={className}
    >
      {children}
    </button>
  );
}

// 1. TOP-LEVEL ROUTER WRAPPER (Prevents GSAP from running when #/admin is open)
export default function SalonExperience() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.hash === '#/admin' || window.location.pathname === '/admin'
  );

  useEffect(() => {
    const handleRouteChange = () => {
      setIsAdminRoute(
        window.location.hash === '#/admin' || window.location.pathname === '/admin'
      );
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  if (isAdminRoute) {
    return (
      <AdminPortal
        onExit={() => {
          window.location.hash = '';
          setIsAdminRoute(false);
        }}
      />
    );
  }

  return <SalonLanding />;
}

// 2. MAIN PUBLIC SALON EXPERIENCE
function SalonLanding() {
  const containerRef = useRef(null);
  const preloaderRef = useRef(null);
  const heroTextRef = useRef(null);
  const manifestoSectionRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const pinSectionRef = useRef(null);
  const horizontalWrapperRef = useRef(null);
  const horizontalTrackRef = useRef(null);
  const menuSectionRef = useRef(null);
  const footerContentRef = useRef(null);

  // Menu & Cursor Preview State
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [hoveredService, setHoveredService] = useState(null);
  const previewCardRef = useRef(null);

  // Custom Cursor State
  const cursorRef = useRef(null);
  const [cursorLabel, setCursorLabel] = useState('');

  // Preloader Counter State
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Interactive Booking Drawer & Supabase Availability State
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState(SALON_DATA.menu.services[0].id);
  const [selectedStylist, setSelectedStylist] = useState(SALON_DATA.booking.stylists[0].name);
  const [selectedDate, setSelectedDate] = useState('2026-12-12');
  const [selectedTime, setSelectedTime] = useState(SALON_DATA.booking.timeSlots[0]);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedAsWaitlist, setConfirmedAsWaitlist] = useState(false);

  // Eyelash Ritual Refs
  const tweezerGroupRef = useRef(null);
  const lashFanRef = useRef(null);
  const eyeBaseRef = useRef(null);
  const bondGlowRef = useRef(null);

  const { brand, hero, manifesto, ritual, lookbook, menu, footer, booking, notifications } =
    SALON_DATA;

  const isDayFull =
    booking.timeSlots.length > 0 &&
    booking.timeSlots.every((slot) => bookedSlots.includes(slot));

  const openBookingWithService = (serviceId) => {
    if (serviceId) setSelectedServiceId(serviceId);
    setBookingConfirmed(false);
    setIsBookingOpen(true);
  };

  // Preloader + Lenis + GSAP Scroll Animations
  useEffect(() => {
    if (!containerRef.current) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const counterObj = { val: 0 };
      const introTl = gsap.timeline({
        onComplete: () => {
          setIsLoaded(true);
          lenis.start();
        },
      });

      introTl
        .to(counterObj, {
          val: 100,
          duration: 1.4,
          ease: 'power3.inOut',
          onUpdate: () => setLoadProgress(Math.round(counterObj.val)),
        })
        .to(
          preloaderRef.current,
          {
            yPercent: -100,
            duration: 1.0,
            ease: 'power4.inOut',
          },
          '+=0.15'
        )
        .from(
          '.hero-line',
          {
            yPercent: 120,
            duration: 1.1,
            stagger: 0.12,
            ease: 'power4.out',
          },
          '-=0.55'
        )
        .from(
          '.hero-bg-img',
          {
            scale: 1.22,
            duration: 1.6,
            ease: 'power3.out',
          },
          '<'
        );

      gsap.to('.hero-bg-img', {
        scale: 1.15,
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      const marqueeTween = gsap.to(marqueeTrackRef.current, {
        xPercent: -50,
        repeat: -1,
        duration: 24,
        ease: 'none',
      });

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const speedBoost = gsap.utils.clamp(-4, 4, velocity / 300);
          gsap.to(marqueeTween, {
            timeScale: self.direction === 1 ? 1 + Math.abs(speedBoost) : -(1 + Math.abs(speedBoost)),
            duration: 0.3,
            overwrite: true,
          });
        },
      });

      gsap.fromTo(
        '.manifesto-word',
        { opacity: 0.22 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: '.manifesto-statement',
            start: 'top 80%',
            end: 'bottom 45%',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.manifesto-tall-img',
        { yPercent: 8 },
        {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: manifestoSectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.manifesto-float-card',
        { y: 70 },
        {
          y: -70,
          ease: 'none',
          scrollTrigger: {
            trigger: manifestoSectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      const lashTl = gsap.timeline({
        scrollTrigger: {
          trigger: pinSectionRef.current,
          start: 'top top',
          end: '+=240%',
          pin: true,
          scrub: 1,
        },
      });

      lashTl
        .fromTo(
          [tweezerGroupRef.current, lashFanRef.current],
          { y: -140, x: 35, rotation: -12 },
          { y: 0, x: 0, rotation: 0, ease: 'power2.inOut', duration: 0.45 },
          0
        )
        .to(eyeBaseRef.current, { scale: 1.04, ease: 'power2.inOut', duration: 0.45 }, 0)
        .fromTo('.callout-1', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.25 }, 0.12)
        .to('.callout-1', { opacity: 0, y: -25, duration: 0.2 }, 0.48)
        .to(
          tweezerGroupRef.current,
          { y: -120, x: 60, rotation: 12, opacity: 0, ease: 'power2.in', duration: 0.35 },
          0.52
        )
        .fromTo(
          bondGlowRef.current,
          { opacity: 0, scaleX: 0.3 },
          { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power2.out' },
          0.5
        )
        .to(bondGlowRef.current, { opacity: 0.45, duration: 0.2 }, 0.8)
        .fromTo('.callout-2', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.25 }, 0.58);

      const track = horizontalTrackRef.current;
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

      gsap.fromTo(
        '.lookbook-card-mask',
        { clipPath: 'inset(14% 0% 14% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: horizontalWrapperRef.current,
            start: 'top 75%',
            end: 'top top',
            scrub: 1,
          },
        }
      );

      const skewSetter = gsap.quickTo('.lookbook-card-mask', 'skewX', {
        duration: 0.35,
        ease: 'power3.out',
      });
      const clampSkew = gsap.utils.clamp(-8, 8);

      const horizontalTween = gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: horizontalWrapperRef.current,
          start: 'top top',
          end: () => `+=${track.scrollWidth - window.innerWidth}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            skewSetter(clampSkew(velocity / -350));
          },
          onScrubComplete: () => {
            skewSetter(0);
          },
        },
      });

      gsap.utils.toArray('.lookbook-inner-img').forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8, scale: 1.16 },
          {
            xPercent: 8,
            scale: 1.16,
            ease: 'none',
            scrollTrigger: {
              trigger: img,
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      gsap.fromTo(
        footerContentRef.current,
        { y: 60, scale: 0.94, opacity: 0.4 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: menuSectionRef.current,
            start: 'bottom bottom',
            end: 'bottom 20%',
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => {
      gsap.ticker.remove(updateTicker);
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  // Global Custom Magnetic Cursor + Floating Service Image Tracker
  useEffect(() => {
    const cursor = cursorRef.current;
    const preview = previewCardRef.current;

    const cursorX = cursor ? gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3.out' }) : null;
    const cursorY = cursor ? gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3.out' }) : null;
    const previewX = preview ? gsap.quickTo(preview, 'x', { duration: 0.45, ease: 'power3.out' }) : null;
    const previewY = preview ? gsap.quickTo(preview, 'y', { duration: 0.45, ease: 'power3.out' }) : null;

    const handleMouseMove = (e) => {
      if (cursorX && cursorY) {
        cursorX(e.clientX);
        cursorY(e.clientY);
      }
      if (previewX && previewY) {
        previewX(e.clientX + 28);
        previewY(e.clientY - 110);
      }

      const target = e.target.closest('[data-cursor]');
      setCursorLabel(target ? target.getAttribute('data-cursor') : '');
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Real-Time Supabase Slot Check
  useEffect(() => {
    const fetchTakenSlots = async () => {
      if (!supabase) return;
      setIsLoadingSlots(true);

      try {
        const { data, error } = await supabase
          .from('appointments')
          .select('booking_time')
          .eq('booking_date', selectedDate)
          .eq('stylist_name', selectedStylist)
          .eq('status', 'confirmed');

        if (!error && data) {
          const taken = data.map((row) => row.booking_time);
          setBookedSlots(taken);

          if (taken.includes(selectedTime)) {
            const firstOpen = booking.timeSlots.find((slot) => !taken.includes(slot));
            if (firstOpen) setSelectedTime(firstOpen);
          }
        }
      } catch (err) {
        console.error('Supabase slot check error:', err);
      } finally {
        setIsLoadingSlots(false);
      }
    };

    if (isBookingOpen) {
      fetchTakenSlots();
    }
  }, [selectedDate, selectedStylist, isBookingOpen]);

  const filteredServices =
    activeCategory === 'ALL'
      ? menu.services
      : menu.services.filter((item) => item.category === activeCategory);

  const activeServiceObj =
    menu.services.find((s) => s.id === selectedServiceId) || menu.services[0];

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const bookingStatus = isDayFull ? 'waitlist' : 'confirmed';
    const finalTime = isDayFull ? 'WAITLIST (Any Available)' : selectedTime;

    try {
      const { error } = await supabase.from('appointments').insert([
        {
          client_name: clientName,
          client_phone: clientPhone,
          service_name: activeServiceObj.name,
          stylist_name: selectedStylist,
          booking_date: selectedDate,
          booking_time: finalTime,
          status: bookingStatus,
        },
      ]);

      if (error) {
        alert('Could not lock this time slot—it may have just been booked. Please try another slot.');
        setIsSubmitting(false);
        return;
      }

      if (!isDayFull) {
        setBookedSlots((prev) => [...prev, selectedTime]);
      }
    } catch (err) {
      console.error('Database insert error:', err);
    }

    const accessKey = notifications?.web3FormsAccessKey;
    if (accessKey && accessKey !== 'YOUR_WEB3FORMS_ACCESS_KEY') {
      try {
        await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `${isDayFull ? '[WAITLIST]' : '[NEW BOOKING]'} ${activeServiceObj.name} — ${clientName}`,
            from_name: brand.name,
            Status: bookingStatus.toUpperCase(),
            Client_Name: clientName,
            Phone_WhatsApp: clientPhone,
            Treatment: `${activeServiceObj.name} (${activeServiceObj.price} · ${activeServiceObj.duration})`,
            Specialist: selectedStylist,
            Date: selectedDate,
            Time: finalTime,
          }),
        });
      } catch (err) {
        console.error('Email notification failed:', err);
      }
    }

    setIsSubmitting(false);
    setConfirmedAsWaitlist(isDayFull);
    setBookingConfirmed(true);
  };

  const getWhatsAppBookingUrl = () => {
    const phone = notifications?.salonWhatsAppNumber || '919876543210';
    const message = confirmedAsWaitlist
      ? [
          `Hello ${brand.name}! I just joined the *Priority Waitlist*:`,
          ``,
          `• *Name:* ${clientName}`,
          `• *Phone:* ${clientPhone}`,
          `• *Treatment:* ${activeServiceObj.name} (${activeServiceObj.price})`,
          `• *Preferred Specialist:* ${selectedStylist}`,
          `• *Preferred Date:* ${selectedDate}`,
          ``,
          `Please let me know if an opening becomes available!`,
        ].join('\n')
      : [
          `Hello ${brand.name}! I would like to confirm my appointment:`,
          ``,
          `• *Name:* ${clientName}`,
          `• *Phone:* ${clientPhone}`,
          `• *Treatment:* ${activeServiceObj.name} (${activeServiceObj.price})`,
          `• *Specialist:* ${selectedStylist}`,
          `• *Date & Time:* ${selectedDate} at ${selectedTime}`,
        ].join('\n');

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div
      ref={containerRef}
      className="relative bg-[#181615] text-[#181615] selection:bg-[#9C7A2B] selection:text-white overflow-x-clip font-sans"
    >
      {/* ANALOG PAPER / FILM GRAIN OVERLAY */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* CUSTOM EDITORIAL CURSOR */}
      <div
        ref={cursorRef}
        className={`hidden md:flex fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-all duration-300 ${
          cursorLabel
            ? 'w-20 h-20 bg-[#9C7A2B] text-[#F6F2EC] scale-100 shadow-xl'
            : 'w-4 h-4 border border-[#9C7A2B]/80 bg-transparent scale-100'
        }`}
      >
        {cursorLabel && (
          <span className="text-[10px] tracking-[0.22em] uppercase font-medium">
            {cursorLabel}
          </span>
        )}
      </div>

      {/* BESPOKE SILK CURTAIN PRELOADER */}
      {!isLoaded && (
        <div
          ref={preloaderRef}
          className="fixed inset-0 z-[80] bg-[#181615] text-[#F6F2EC] flex flex-col justify-between p-8 md:p-16"
        >
          <div className="flex justify-between items-center text-xs tracking-[0.3em] uppercase text-[#D4AF37]">
            <span>{brand.name}</span>
            <span>EST. 2026</span>
          </div>

          <div className="my-auto">
            <p className="text-xs uppercase tracking-[0.35em] text-neutral-400 mb-3">
              Preparing Atelier Experience
            </p>
            <div className="text-7xl md:text-[10rem] font-serif font-light leading-none tracking-tight">
              {String(loadProgress).padStart(2, '0')}
              <span className="text-3xl md:text-5xl italic text-[#D4AF37] ml-2">%</span>
            </div>
          </div>

          <div className="w-full h-[1px] bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#D4AF37] transition-all duration-150"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* MINIMAL FLOATING NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex justify-between items-center bg-[#F6F2EC]/80 backdrop-blur-md border-b border-black/5">
        <span className="text-sm tracking-[0.3em] uppercase font-medium text-[#181615]">
          {brand.name}
        </span>
        <MagneticButton
          onClick={() => openBookingWithService()}
          cursorText="BOOK"
          className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] border border-[#181615]/30 rounded-full px-5 py-2.5 hover:bg-[#181615] hover:text-[#F6F2EC] transition-colors duration-300 cursor-pointer"
        >
          {brand.ctaText} <ArrowUpRight className="w-3.5 h-3.5" />
        </MagneticButton>
      </nav>

      {/* MAIN CONTENT CURTAIN */}
      <main className="relative z-10 bg-[#F6F2EC] shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
        {/* SECTION 1: HERO */}
        <section className="hero-section relative h-screen w-full flex flex-col justify-end p-8 md:p-16 overflow-hidden bg-[#EDE7DE]">
          <img
            src={hero.backgroundImage}
            alt="Salon Editorial"
            className="hero-bg-img absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#F6F2EC] via-[#F6F2EC]/45 to-transparent" />

          <div ref={heroTextRef} className="relative z-10 max-w-6xl">
            <div className="overflow-hidden mb-2">
              <p className="hero-line text-xs md:text-sm uppercase tracking-[0.35em] text-[#9C7A2B] font-medium">
                {hero.eyebrow}
              </p>
            </div>
            <div className="overflow-hidden">
              <h1 className="hero-line text-6xl md:text-9xl font-serif font-light tracking-tight leading-[0.9] text-[#181615]">
                {hero.titleLine1}
              </h1>
            </div>
            <div className="overflow-hidden">
              <h1 className="hero-line text-6xl md:text-9xl font-serif italic font-light tracking-tight leading-[0.9] text-[#4A433D]">
                {hero.titleLine2}
              </h1>
            </div>
          </div>
        </section>

        {/* SECTION 1.5: KINETIC MARQUEE & ASYMMETRICAL BRAND MANIFESTO */}
        <section ref={manifestoSectionRef} className="relative bg-[#F6F2EC] overflow-hidden">
          <div className="py-6 border-y border-black/10 bg-[#EDE7DE]/60 overflow-hidden select-none">
            <div ref={marqueeTrackRef} className="flex w-max items-center">
              {[...manifesto.marqueeWords, ...manifesto.marqueeWords].map((word, index) => (
                <div key={index} className="flex items-center">
                  <span className="text-sm md:text-base tracking-[0.35em] uppercase font-serif italic text-[#181615] px-8">
                    {word}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9C7A2B]" />
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-8 md:px-16 py-28 md:py-40 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-8">
              <p className="text-xs uppercase tracking-[0.35em] text-[#9C7A2B] font-medium">
                {manifesto.eyebrow}
              </p>

              <h2 className="manifesto-statement text-3xl sm:text-4xl md:text-5xl font-serif font-light leading-[1.22] text-[#181615]">
                {manifesto.statement.split(' ').map((word, i) => (
                  <span key={i} className="manifesto-word inline-block mr-[0.28em]">
                    {word}
                  </span>
                ))}
              </h2>

              <div className="pt-4 flex items-center gap-6">
                <div className="w-12 h-[1px] bg-[#9C7A2B]" />
                <p className="text-xs uppercase tracking-[0.25em] text-[#5A534C]">
                  {manifesto.signature}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 relative flex justify-end">
              <div className="w-[82%] sm:w-[75%] h-[440px] md:h-[520px] overflow-hidden rounded-sm bg-[#E3DCD2] shadow-lg">
                <img
                  src={manifesto.tallImage}
                  alt="Editorial Portrait"
                  className="manifesto-tall-img w-full h-full object-cover scale-115 will-change-transform"
                />
              </div>

              <div className="manifesto-float-card absolute -bottom-8 left-0 sm:left-4 w-48 sm:w-56 bg-[#F6F2EC] p-3 shadow-2xl border border-black/10 will-change-transform">
                <div className="h-44 sm:h-52 overflow-hidden bg-[#E3DCD2]">
                  <img
                    src={manifesto.floatingDetailImage}
                    alt="Atelier Detail"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[9px] tracking-[0.24em] uppercase text-[#6B635B] mt-2.5">
                  {manifesto.detailCaption}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: PINNED EYELASH EXTENSION RITUAL SHOWCASE */}
        <section
          ref={pinSectionRef}
          className="relative h-screen w-full flex items-center justify-center bg-[#EDE7DE] overflow-hidden"
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span className="text-[16vw] font-serif italic text-black/[0.04] whitespace-nowrap">
              {ritual.watermark}
            </span>
          </div>

          <div className="relative z-10 w-full max-w-6xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 items-center gap-8">
            <div className="callout-1 opacity-0 space-y-3">
              <span className="text-xs tracking-[0.25em] text-[#9C7A2B] uppercase font-medium">
                {ritual.step1.tag}
              </span>
              <h3 className="text-3xl font-serif text-[#181615]">{ritual.step1.title}</h3>
              <p className="text-sm text-[#5A534C] leading-relaxed">{ritual.step1.description}</p>
            </div>

            <div className="relative h-[460px] flex items-center justify-center">
              <svg viewBox="0 0 420 420" className="w-full max-w-[390px] h-auto overflow-visible">
                <defs>
                  <linearGradient id="goldTweezer" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#D4AF37" />
                    <stop offset="50%" stopColor="#9C7A2B" />
                    <stop offset="100%" stopColor="#634B14" />
                  </linearGradient>
                  <radialGradient id="irisGrad" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stopColor="#7D5233" />
                    <stop offset="65%" stopColor="#422918" />
                    <stop offset="100%" stopColor="#1C110A" />
                  </radialGradient>
                  <filter id="goldenGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <g ref={eyeBaseRef} style={{ transformOrigin: '210px 260px' }}>
                  <path
                    d="M 65 182 Q 165 142 295 168 Q 335 176 365 194 Q 325 182 288 177 Q 168 156 65 182 Z"
                    fill="#3B312B"
                  />
                  <path
                    d="M 92 232 Q 210 185 328 236"
                    fill="none"
                    stroke="#181615"
                    strokeOpacity="0.25"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M 85 262 Q 210 198 335 262 Q 210 312 85 262 Z"
                    fill="#FFFFFF"
                    stroke="#181615"
                    strokeOpacity="0.15"
                    strokeWidth="1"
                  />
                  <circle cx="210" cy="256" r="34" fill="url(#irisGrad)" />
                  <circle cx="210" cy="256" r="14" fill="#0B0908" />
                  <circle cx="199" cy="245" r="4.8" fill="#FFFFFF" />
                  <circle cx="222" cy="264" r="2" fill="#F5D77F" />
                  <path
                    d="M 82 262 Q 210 196 340 262"
                    fill="none"
                    stroke="#0F0E0D"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 92 265 Q 210 310 330 264"
                    fill="none"
                    stroke="#181615"
                    strokeOpacity="0.3"
                    strokeWidth="1.2"
                  />
                  <g stroke="#3B312B" strokeWidth="1.2" strokeLinecap="round" opacity="0.65">
                    <path d="M 145 286 Q 140 296 135 301" />
                    <path d="M 175 294 Q 172 305 168 311" />
                    <path d="M 210 297 Q 210 309 209 315" />
                    <path d="M 245 294 Q 248 305 251 310" />
                    <path d="M 275 286 Q 280 296 285 300" />
                  </g>
                  <g stroke="#181615" strokeWidth="2" strokeLinecap="round" fill="none">
                    <path d="M 110 250 Q 98 232 88 222" />
                    <path d="M 135 240 Q 124 218 115 206" />
                    <path d="M 162 232 Q 154 208 148 194" />
                    <path d="M 258 232 Q 268 208 278 195" />
                    <path d="M 285 241 Q 298 219 310 208" />
                    <path d="M 310 251 Q 325 233 338 224" />
                  </g>
                </g>

                <path
                  ref={bondGlowRef}
                  d="M 155 232 Q 210 218 265 232"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="4"
                  strokeLinecap="round"
                  filter="url(#goldenGlow)"
                  opacity="0"
                  style={{ transformOrigin: '210px 225px' }}
                />

                <g ref={lashFanRef} stroke="#0F0E0D" strokeLinecap="round" fill="none">
                  <path d="M 164 231 Q 210 220 256 231" strokeWidth="3.8" />
                  <path d="M 168 230 Q 156 202 146 186" strokeWidth="2.1" />
                  <path d="M 178 228 Q 168 196 160 178" strokeWidth="2.3" />
                  <path d="M 189 226 Q 182 192 177 172" strokeWidth="2.4" />
                  <path d="M 200 225 Q 197 189 195 168" strokeWidth="2.6" />
                  <path d="M 210 224 Q 210 188 212 166" strokeWidth="2.7" />
                  <path d="M 221 225 Q 225 189 230 168" strokeWidth="2.6" />
                  <path d="M 232 226 Q 239 192 247 173" strokeWidth="2.4" />
                  <path d="M 243 228 Q 253 197 264 180" strokeWidth="2.3" />
                  <path d="M 253 230 Q 266 204 278 189" strokeWidth="2.1" />
                </g>

                <g ref={tweezerGroupRef}>
                  <path
                    d="M 248 25 L 214 176 L 210 192"
                    fill="none"
                    stroke="url(#goldTweezer)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 264 30 L 222 178 L 213 192"
                    fill="none"
                    stroke="url(#goldTweezer)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1="242"
                    y1="72"
                    x2="256"
                    y2="76"
                    stroke="#181615"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                </g>
              </svg>
            </div>

            <div className="callout-2 opacity-0 space-y-3 md:text-right">
              <span className="text-xs tracking-[0.25em] text-[#9C7A2B] uppercase font-medium">
                {ritual.step2.tag}
              </span>
              <h3 className="text-3xl font-serif text-[#181615]">{ritual.step2.title}</h3>
              <p className="text-sm text-[#5A534C] leading-relaxed">{ritual.step2.description}</p>
            </div>
          </div>
        </section>

        {/* SECTION 3: HORIZONTAL SCROLL EDITORIAL LOOKBOOK */}
        <section
          ref={horizontalWrapperRef}
          className="relative h-screen w-full overflow-hidden bg-[#F6F2EC] flex flex-col justify-center"
        >
          <div className="px-8 md:px-16 mb-8 flex justify-between items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#9C7A2B] font-medium mb-2">
                {lookbook.eyebrow}
              </p>
              <h2 className="text-4xl md:text-6xl font-serif text-[#181615]">{lookbook.heading}</h2>
            </div>
            <p className="hidden md:block text-xs tracking-[0.2em] text-[#7A7269] uppercase">
              {lookbook.scrollHint}
            </p>
          </div>

          <div ref={horizontalTrackRef} className="flex gap-10 px-8 md:px-16 w-max">
            {lookbook.items.map((item, idx) => (
              <div
                key={idx}
                data-cursor="VIEW"
                onClick={() => openBookingWithService()}
                className="lookbook-card-mask group relative w-[75vw] md:w-[32vw] h-[58vh] overflow-hidden rounded-sm bg-[#E3DCD2] shadow-md cursor-pointer will-change-transform"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="lookbook-inner-img w-full h-full object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-700 ease-out will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end text-[#F6F2EC]">
                  <div>
                    <p className="text-[10px] tracking-[0.25em] text-[#E5C778] uppercase mb-1">
                      {item.tag}
                    </p>
                    <h3 className="text-2xl font-serif">{item.title}</h3>
                  </div>
                  <span className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3.5: MINIMALIST EDITORIAL SERVICE MENU */}
        <section
          ref={menuSectionRef}
          className="relative py-28 md:py-36 px-8 md:px-16 bg-[#F6F2EC] border-t border-black/10"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#9C7A2B] font-medium mb-3">
                  {menu.eyebrow}
                </p>
                <h2 className="text-4xl md:text-6xl font-serif font-light text-[#181615]">
                  {menu.headingMain}{' '}
                  <span className="italic text-[#5A534C]">{menu.headingItalic}</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-6 text-xs uppercase tracking-[0.2em]">
                {menu.categories.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveCategory(tab.key)}
                    className={`pb-1.5 transition-all duration-300 cursor-pointer ${
                      activeCategory === tab.key
                        ? 'text-[#9C7A2B] border-b border-[#9C7A2B] font-medium'
                        : 'text-[#7A7269] hover:text-[#181615]'
                    }`}
                  >
                    {tab.key === 'ALL'
                      ? `${tab.label} (${String(menu.services.length).padStart(2, '0')})`
                      : tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="divide-y divide-black/10 border-y border-black/10"
              onMouseLeave={() => setHoveredService(null)}
            >
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  data-cursor="SELECT"
                  onMouseEnter={() => setHoveredService(service)}
                  onClick={() => openBookingWithService(service.id)}
                  className="group py-7 md:py-9 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-500 hover:px-4 hover:bg-black/[0.025] cursor-pointer"
                >
                  <div className="flex items-start md:items-center gap-6 md:gap-10">
                    <span className="text-xs font-mono text-[#9C7A2B] pt-1.5 md:pt-0">
                      /{service.id}
                    </span>
                    <div>
                      <h3 className="text-2xl md:text-3xl font-serif font-light tracking-wide text-[#181615] group-hover:italic group-hover:text-[#9C7A2B] transition-all duration-300">
                        {service.name}
                      </h3>
                      <p className="text-xs md:text-sm text-[#6B635B] mt-1 max-w-md group-hover:text-[#181615] transition-colors">
                        {service.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-8 pl-10 md:pl-0">
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#7A7269]">
                      {service.duration}
                    </span>
                    <span className="text-xl md:text-2xl font-serif text-[#181615]">
                      {service.price}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[#7A7269] group-hover:text-[#9C7A2B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating Cursor Image Preview */}
          <div
            ref={previewCardRef}
            className={`hidden md:block fixed top-0 left-0 z-40 pointer-events-none w-56 h-72 rounded-sm overflow-hidden shadow-2xl border border-black/10 transition-opacity duration-300 ${
              hoveredService ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            {hoveredService && (
              <img
                src={hoveredService.img}
                alt={hoveredService.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </section>
      </main>

      {/* SECTION 4: STICKY CURTAIN-REVEAL SANCTUARY FOOTER */}
      <footer className="sticky bottom-0 z-0 min-h-[82vh] bg-[#181615] text-[#F6F2EC] flex flex-col justify-between px-8 md:px-16 py-16">
        <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[11px] uppercase tracking-[0.25em] text-neutral-400 border-b border-white/10 pb-8">
          <span>{footer.address}</span>
          <span>{footer.hours}</span>
        </div>

        <div ref={footerContentRef} className="my-auto text-center py-12 will-change-transform">
          <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37] font-medium mb-5">
            {footer.eyebrow}
          </p>
          <MagneticButton
            onClick={() => openBookingWithService()}
            cursorText="RESERVE"
            className="text-5xl sm:text-7xl md:text-9xl font-serif italic font-light text-[#F6F2EC] hover:text-[#D4AF37] transition-colors duration-500 cursor-pointer"
          >
            {footer.heading}
          </MagneticButton>
        </div>

        <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] uppercase tracking-[0.22em] text-neutral-500 border-t border-white/10 pt-8">
          <span>{brand.copyright}</span>
          <div className="flex items-center gap-8 text-neutral-300">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#D4AF37] transition-colors"
            >
              Back to Top ↑
            </a>
            <a href="#/admin" className="hover:text-[#D4AF37] transition-colors">
              Staff Portal
            </a>
            <span>{footer.instagram}</span>
            <span>{footer.phone}</span>
          </div>
        </div>
      </footer>

      {/* SLIDE-OVER APPOINTMENT BOOKING DRAWER */}
      <div
        className={`fixed inset-0 z-[90] transition-opacity duration-500 ${
          isBookingOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          onClick={() => setIsBookingOpen(false)}
          className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        />

        <aside
          className={`absolute top-0 right-0 h-full w-full max-w-lg bg-[#F6F2EC] text-[#181615] p-8 md:p-12 shadow-2xl border-l border-black/10 flex flex-col justify-between overflow-y-auto transition-transform duration-500 ease-out ${
            isBookingOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            <div className="flex justify-between items-center pb-6 border-b border-black/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#9C7A2B]">
                  {booking.eyebrow}
                </p>
                <h3 className="text-3xl font-serif mt-1">{booking.heading}</h3>
              </div>
              <button
                onClick={() => setIsBookingOpen(false)}
                className="w-10 h-10 rounded-full border border-black/15 flex items-center justify-center hover:bg-[#181615] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookingConfirmed ? (
              <div className="py-12 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-[#9C7A2B]/15 text-[#9C7A2B] mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#9C7A2B]">
                  {confirmedAsWaitlist ? 'Priority Waitlist Confirmed' : 'Reservation Locked'}
                </p>
                <h4 className="text-3xl font-serif italic">
                  {confirmedAsWaitlist
                    ? `You're on the list, ${clientName || 'Guest'}.`
                    : `We await you, ${clientName || 'Guest'}.`}
                </h4>
                <p className="text-sm text-[#5A534C] max-w-sm mx-auto leading-relaxed">
                  {confirmedAsWaitlist ? (
                    <>
                      All chairs with <strong>{selectedStylist}</strong> are currently full on{' '}
                      <strong>{selectedDate}</strong>. We will notify you at{' '}
                      <strong>{clientPhone}</strong> the moment a slot opens for{' '}
                      <strong>{activeServiceObj.name}</strong>.
                    </>
                  ) : (
                    <>
                      <strong>{activeServiceObj.name}</strong> ({activeServiceObj.price}) with{' '}
                      <strong>{selectedStylist}</strong> on <strong>{selectedDate}</strong> at{' '}
                      <strong>{selectedTime}</strong>. Confirmation sent to{' '}
                      <strong>{clientPhone}</strong>.
                    </>
                  )}
                </p>

                <div className="pt-4 flex flex-col gap-3 max-w-xs mx-auto">
                  <a
                    href={getWhatsAppBookingUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-6 bg-[#1F6E43] text-white hover:bg-[#185634] transition-colors text-xs uppercase tracking-[0.2em] rounded-full flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" /> Fast-Track via WhatsApp
                  </a>

                  <button
                    onClick={() => setIsBookingOpen(false)}
                    className="w-full py-3 border border-black/20 text-[#181615] hover:bg-[#181615] hover:text-[#F6F2EC] transition-colors text-xs uppercase tracking-[0.2em] rounded-full cursor-pointer"
                  >
                    Return to Atelier
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-7 space-y-5">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#7A7269] mb-2">
                    Select Treatment
                  </label>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full bg-[#EDE7DE] border border-black/15 px-4 py-3 text-sm font-serif text-lg focus:outline-none focus:border-[#9C7A2B]"
                  >
                    {menu.services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.price} ({s.duration})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#7A7269] mb-2">
                    <User className="w-3.5 h-3.5 text-[#9C7A2B]" /> Specialist
                  </label>
                  <div className="space-y-2">
                    {booking.stylists.map((stylist) => (
                      <button
                        type="button"
                        key={stylist.id}
                        onClick={() => setSelectedStylist(stylist.name)}
                        className={`w-full text-left px-4 py-2.5 border transition-all cursor-pointer ${
                          selectedStylist === stylist.name
                            ? 'border-[#9C7A2B] bg-[#EDE7DE]'
                            : 'border-black/10 hover:border-black/30'
                        }`}
                      >
                        <p className="font-serif text-lg leading-snug">{stylist.name}</p>
                        <p className="text-[11px] text-[#6B635B]">{stylist.role}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#7A7269] mb-2">
                    <Calendar className="w-3.5 h-3.5 text-[#9C7A2B]" /> Preferred Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    required
                    className="w-full bg-[#EDE7DE] border border-black/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C7A2B]"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#7A7269]">
                      <Clock className="w-3.5 h-3.5 text-[#9C7A2B]" /> Available Times
                    </label>
                    {isLoadingSlots && (
                      <span className="text-[10px] uppercase tracking-widest text-[#9C7A2B]">
                        Checking live chair...
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {booking.timeSlots.map((slot) => {
                      const isTaken = bookedSlots.includes(slot);
                      const isSelected = selectedTime === slot && !isTaken;

                      return (
                        <button
                          type="button"
                          key={slot}
                          disabled={isTaken}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2.5 px-3 text-xs tracking-wider border transition-all ${
                            isTaken
                              ? 'border-black/5 bg-black/[0.03] text-neutral-400 line-through cursor-not-allowed'
                              : isSelected
                              ? 'border-[#9C7A2B] bg-[#181615] text-[#F6F2EC] cursor-pointer'
                              : 'border-black/15 bg-[#EDE7DE] text-[#181615] hover:border-[#9C7A2B] cursor-pointer'
                          }`}
                        >
                          {isTaken ? `${slot} · Full` : slot}
                        </button>
                      );
                    })}
                  </div>

                  {isDayFull && (
                    <div className="mt-3 p-3 bg-[#9C7A2B]/10 border border-[#9C7A2B]/30 flex items-start gap-2.5 text-xs text-[#5A534C]">
                      <AlertCircle className="w-4 h-4 text-[#9C7A2B] shrink-0 mt-0.5" />
                      <span>
                        All sessions with <strong>{selectedStylist}</strong> are booked on this
                        date. Submit below to join our <strong>Priority Waitlist</strong>.
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#7A7269] mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-[#EDE7DE] border border-black/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C7A2B]"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#7A7269] mb-2">
                      <Phone className="w-3 h-3 text-[#9C7A2B]" /> WhatsApp / Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full bg-[#EDE7DE] border border-black/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C7A2B]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#181615] text-[#F6F2EC] hover:bg-[#9C7A2B] disabled:opacity-50 transition-colors duration-300 text-xs uppercase tracking-[0.25em] cursor-pointer"
                >
                  {isSubmitting
                    ? 'Locking Appointment...'
                    : isDayFull
                    ? 'Join Priority Waitlist'
                    : `Confirm Appointment · ${activeServiceObj.price}`}
                </button>
              </form>
            )}
          </div>

          <p className="text-[10px] uppercase tracking-[0.2em] text-[#7A7269] pt-6 border-t border-black/10 mt-6">
            Complimentary botanical tea & consultation included with every visit.
          </p>
        </aside>
      </div>
    </div>
  );
}