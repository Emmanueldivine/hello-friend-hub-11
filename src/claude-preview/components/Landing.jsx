import { useState } from "react";
import { Icon, Logo } from "./ui";

const WA = "2348000000000";

const FAQS = [
  ["How do I get started?", "UniEveryHelp.com is a premium academic support platform that provides trusted assistance to university students across Nigeria and internationally. Whether you are in Nigeria, Australia, Canada, New Zealand or anywhere in the world, we connect you with verified specialists to make your academic journey easier. To get started, simply create an account, fund your wallet, and submit your task."],
  ["What services do you offer?", "We offer assignment help, research and project assistance, online class support, presentation design, and rewriting and plagiarism removal services across all departments and courses."],
  ["How do I submit an assignment?", 'Log in to your dashboard, click on "New Assignment", select your course, upload your file, describe your requirements, set your deadline and budget, then submit. Our team will review it instantly.'],
  ["How long does it take to complete my assignment?", "Delivery time depends on your selected deadline. We can deliver within 24 hours, 48 hours, or on your chosen date. We always deliver before the deadline."],
  ["How much does support cost?", "Our pricing depends on your course, word count, and deadline. We offer affordable rates for students worldwide with no hidden charges. You will see the full price before making any payment."],
  ["How can I communicate with my specialist during the process?", "In your dashboard, click on Messages. You will see a list of our verified staff with their ratings. You can chat directly with the specialist assigned to your task, share files, and ask questions."],
  ["Can I be sure my information and assignment is secure?", "Yes, 100% secure and confidential. We do not share your personal information, your name, or your work with any third party. All your files are encrypted and safely stored."],
  ["What if I am not satisfied with the work?", "If the work does not meet your instructions, you can request a free revision. If the assignment is not done at all or is severely delayed, you can report it in the Help & Support section and request a refund."],
  ["Can I request updates on my assignment?", "Yes. You will receive notifications on your dashboard, and you can chat with your specialist at any time to request a progress update or a draft."],
  ["How do I make payment?", "You can fund your wallet securely via bank transfer, card payment, or other supported methods. Your funds stay in your wallet, and we only deduct payment when you approve. It is safe and secure."],
];

function FaqItem({ question, answer, open, onToggle }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border-[1.5px] bg-white ${
        open ? "border-[#0a1931]" : "border-[#e2e8f0]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className={`faq-q flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-bold sm:px-6 sm:py-5 ${
          open ? "bg-[#0a1931] text-white" : "text-[#0a1931]"
        }`}
      >
        <span>{question}</span>
        <span
          className={`faq-icon grid h-7 w-7 flex-none place-items-center rounded-full text-[20px] font-bold leading-none text-[#0a1931] ${
            open ? "bg-[#ffd700]" : "bg-[#fff8dc]"
          }`}
        >
          {open ? "−" : "+"}
        </span>
      </button>
      <div className={`faq-a px-5 pb-5 text-[14px] leading-7 text-[#475569] sm:px-6 ${open ? "" : "hidden"}`}>
        {answer}
      </div>
    </div>
  );
}

/**
 * Landing page.
 * Props:
 *   onLogin       - called when the user clicks "Login"
 *   onGetStarted  - called for "Get Started" / "Submit Assignment" / "Get Started Now"
 */
export default function Landing({ onLogin, onGetStarted }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const waFaqHref = `https://wa.me/${WA}?text=${encodeURIComponent("Hello Unieveryhelp team, I have a question.")}`;

  return (
    <>
      {/* ===== Header ===== */}
      <header className="fixed left-0 right-0 top-0 z-[100] h-16 bg-[#0a1931]/95 text-white backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:h-20 md:px-6">
          <a href="#/">
            <Logo />
          </a>
          <ul className="hidden items-center gap-7 text-[14px] font-medium lg:flex">
            <li><a href="#/" className="hover:text-[#ffd700]">Home</a></li>
            <li><a href="#services" className="hover:text-[#ffd700]">Services</a></li>
            <li><a href="#faq" className="hover:text-[#ffd700]">FAQ</a></li>
            <li><a href="#pricing" className="hover:text-[#ffd700]">Pricing</a></li>
          </ul>
          <div className="hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={onLogin}
              className="rounded-xl border border-white/30 px-5 py-2 text-[14px] font-semibold hover:border-[#ffd700] hover:text-[#ffd700]"
            >
              Login
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="rounded-xl bg-[#ffd700] px-5 py-2 text-[14px] font-bold text-[#0a1931]"
            >
              Get Started
            </button>
          </div>
          <button type="button" className="lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            <Icon name="menu" className="w-7 h-7" />
          </button>
        </nav>
        <div
          className={`${
            menuOpen ? "" : "hidden"
          } fixed left-0 right-0 top-16 bottom-0 z-40 max-h-[80vh] overflow-y-auto bg-[#0a1931] p-6 lg:hidden`}
        >
          <div className="flex flex-col gap-[18px] text-[16px] font-medium text-white/80">
            <a href="#/" className="hover:text-[#ffd700]">Home</a>
            <a href="#services" className="hover:text-[#ffd700]">Services</a>
            <a href="#faq" className="hover:text-[#ffd700]">FAQ</a>
            <a href="#pricing" className="hover:text-[#ffd700]">Pricing</a>
          </div>
          <button
            type="button"
            onClick={onLogin}
            className="mt-8 flex h-11 w-full items-center justify-center rounded-xl border border-white/20 text-[14px] font-semibold text-white"
          >
            Login
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="mt-3 flex h-[46px] w-full items-center justify-center rounded-xl bg-[#ffd700] text-[14px] font-extrabold text-[#0a1931]"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* ===== Hero ===== */}
      <section className="bg-[#0a1931] pt-16 text-white md:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-8 md:px-6 lg:grid-cols-2 lg:pb-24 lg:pt-16">
          <div className="max-w-xl">
            <h1 className="text-balance text-[30px] font-extrabold leading-[1.15] sm:text-4xl lg:text-5xl lg:leading-tight">
              Get Your Assignments &amp; Projects Done,{" "}
              <span className="rounded-md bg-[#ffd700] px-2 text-[#0a1931]">The Smart Way</span>
            </h1>
            <p className="mt-5 max-w-[92%] text-[16px] leading-relaxed text-white/70">
              We provide study guides, explanations, and research assistance for university students in Nigeria and
              worldwide. Fast, trusted, and confidential.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onGetStarted}
                className="flex h-12 items-center justify-center rounded-xl bg-[#ffd700] px-7 font-bold text-[#0a1931]"
              >
                Submit Assignment
              </button>
              <a
                href={`https://wa.me/${WA}`}
                className="flex h-12 items-center justify-center rounded-xl border border-white/30 px-7 font-semibold"
              >
                Chat on WhatsApp
              </a>
            </div>
            <p className="mt-6 text-[13px] text-white/60">Trusted by 5,000+ students • 24/7 Support • 4.8 rating</p>
          </div>
          <div className="overflow-hidden rounded-3xl bg-white/10">
            <img
              src="/hero.jpg"
              alt="University student studying with a laptop"
              className="h-56 w-full object-cover sm:h-80"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ===== Value cards ===== */}
      <section id="services" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="text-center text-[26px] font-extrabold text-[#0a1931] sm:text-3xl">
            Why Students Choose Unieveryhelp
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ffd700] text-[#0a1931]">
                <Icon name="clock" className="w-7 h-7" />
              </div>
              <h3 className="mt-4 font-bold text-[#0a1931]">24/48 Hour Delivery</h3>
              <p className="mt-2 text-[14px] text-[#64748b]">Fast turnaround on urgent assignments.</p>
            </div>
            <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ffd700] text-[#0a1931]">
                <Icon name="cap" className="w-7 h-7" />
              </div>
              <h3 className="mt-4 font-bold text-[#0a1931]">Expert Tutors</h3>
              <p className="mt-2 text-[14px] text-[#64748b]">Verified academics across all courses.</p>
            </div>
            <div className="rounded-2xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ffd700] text-[#0a1931]">
                <Icon name="shield" className="w-7 h-7" />
              </div>
              <h3 className="mt-4 font-bold text-[#0a1931]">Plagiarism-Free</h3>
              <p className="mt-2 text-[14px] text-[#64748b]">Original content, checked with tools.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="bg-[#f8fafc] py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 className="text-center text-[26px] font-extrabold text-[#0a1931] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-center text-[15px] text-[#64748b]">Everything you need to know about Unieveryhelp.com</p>
          <div className="mt-10 space-y-3">
            {FAQS.map(([q, a], i) => (
              <FaqItem
                key={q}
                question={q}
                answer={a}
                open={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
          <div className="mt-8 text-center">
            <a
              href={waFaqHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0a1931] px-7 py-4 text-[15px] font-bold text-white hover:bg-[#0f2a52]"
            >
              <Icon name="message" className="w-5 h-5" />
              Ask Our Team
            </a>
          </div>
        </div>
      </section>

      {/* ===== Pricing ===== */}
      <section id="pricing" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="text-center text-[26px] font-extrabold text-[#0a1931] sm:text-3xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-3 text-center text-[15px] text-[#64748b]">
            You always see the full price before you pay. No hidden charges.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border-[1.5px] border-[#e2e8f0] bg-[#f8fafc] p-8">
              <b className="text-[13px] font-extrabold tracking-widest text-[#0a1931]">CHEAP TEXT WORK</b>
              <div className="mt-3 text-[34px] font-extrabold text-[#0a1931]">From ₦600</div>
              <p className="mt-1 text-[13px] text-[#64748b]">PDF only, text only</p>
              <ul className="mt-5 space-y-2 text-[14px] text-[#475569]">
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#22c55e]" />Essays &amp; write-ups</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#22c55e]" />24 / 48 / 72 hr options</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#22c55e]" />Plagiarism-free</li>
              </ul>
            </div>

            <div className="relative rounded-3xl border-2 border-[#ffd700] bg-[#0a1931] p-8 text-white">
              <span className="absolute -top-3 left-8 rounded-full bg-[#ffd700] px-3 py-1 text-[11px] font-bold text-[#0a1931]">
                Most Popular
              </span>
              <b className="text-[13px] font-extrabold tracking-widest text-[#ffd700]">TECHNICAL WORK</b>
              <div className="mt-3 text-[34px] font-extrabold">
                From ₦1,500<span className="text-[16px] font-semibold text-white/60">/page</span>
              </div>
              <p className="mt-1 text-[13px] text-white/60">Calculations, diagrams or code</p>
              <ul className="mt-5 space-y-2 text-[14px] text-white/80">
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#ffd700]" />Step-by-step solutions</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#ffd700]" />Diagrams &amp; code</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4 text-[#ffd700]" />Verified experts</li>
              </ul>
            </div>

            <div className="rounded-3xl border-[1.5px] border-[#a7f3d0] bg-[#ecfdf5] p-8">
              <b className="text-[13px] font-extrabold tracking-widest text-[#059669]">PROJECT</b>
              <div className="mt-3 text-[34px] font-extrabold text-[#059669]">Custom</div>
              <p className="mt-1 text-[13px] text-[#047857]">Staff will communicate with you</p>
              <ul className="mt-5 space-y-2 text-[14px] text-[#047857]">
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4" />Full projects &amp; research</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4" />Dedicated specialist</li>
                <li className="flex gap-2"><Icon name="check" className="w-4 h-4" />Flexible pricing</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ffd700] px-8 py-4 text-[16px] font-bold text-[#0a1931]"
            >
              Get Started Now →
            </button>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="bg-[#0a1931] py-10 text-center text-[13px] text-white/60">
        © {new Date().getFullYear()} Unieveryhelp.com • Trusted academic support worldwide
      </footer>
    </>
  );
}
