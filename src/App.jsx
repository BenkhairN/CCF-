import { useEffect, useRef, useState } from 'react'
import './App.css'

const RESULTS = [
  'Refurbished and replaced park equipment at C.L. Griffin, C.A. Smith, and Adena Meadows parks.',
  'Removed derelict vehicles in the Hudson Estate and Back-a-Town areas.',
  'Launched a community-wide cleanup campaign.',
  'Installed new park equipment at Neko Grant Park.',
  'Constructed a gazebo at C.A. Smith Recreational Park.',
  'Conducted hurricane preparedness training sessions.',
  'Distributed solar light bulbs to widows and seniors.',
  'Provided backyard farming kits to encourage sustainable living.',
  'Supplied sports equipment to Hugh Campbell and Jack Hayward Junior High Schools.',
  'Established the first Emergency Operations Centre for community resilience.',
]

const TESTIMONIALS = [
  {
    quote:
      "Clifton doesn't just make promises — you see the work. The park our kids play in today is proof.",
    name: 'Martha Rolle',
    tag: 'Hudson Estate resident',
  },
  {
    quote:
      'When the hurricane season came, we were ready — because he made sure we were.',
    name: 'James Cooper',
    tag: 'Community volunteer',
  },
  {
    quote:
      "He listens. That sounds simple, but it's rare. Every concern I've raised got a real answer.",
    name: 'Senior resident',
    tag: 'Neko Grant',
  },
]

const PRIORITIES = [
  {
    title: 'Interact with Government Agencies',
    text: 'Ensuring accessibility and service for every resident.',
  },
  {
    title: 'Reopen the Susan J. Wallace Community Center',
    text: 'After-school activities: homework assistance, computer classes, and extracurricular programs.',
  },
  {
    title: 'Host Entrepreneurial Seminars',
    text: 'Equip residents with skills and resources to start and grow businesses.',
  },
  {
    title: 'Hurricane Preparedness Training',
    text: 'Educate residents on safety and readiness for hurricane seasons.',
  },
  {
    title: 'Enhance Youth Development Programs',
    text: 'Support and empower young people through mentorship and activities.',
  },
  {
    title: 'Promote Environmental Sustainability',
    text: 'Organize clean-up campaigns and tree-planting initiatives.',
  },
  {
    title: 'Organize Health & Wellness Fairs',
    text: 'Provide resources and activities for a healthier community.',
  },
]

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

function Counter({ target, suffix = '', label }) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const duration = 1400
        const start = performance.now()
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - p, 3)
          setValue(Math.round(target * eased))
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.5 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [target])

  return (
    <div className="stat" ref={ref}>
      <span className="stat-value">
        {value}
        {suffix}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function App() {
  const [form, setForm] = useState({ name: '', contact: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [greetIn, setGreetIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const aerialRef = useRef(null)
  const [aerialIn, setAerialIn] = useState(false)
  useScrollReveal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = document.getElementById('greetings')
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setGreetIn(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = aerialRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setAerialIn(entry.isIntersecting), {
      threshold: 0.2,
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!aerialIn) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = aerialRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight
        const img = el.querySelector('img')
        if (img) img.style.transform = `scale(1.18) translateY(${progress * -46}px)`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [aerialIn])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (e.target.website.value) {
      setSubmitted(true)
      return
    }
    setSending(true)
    setSendError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setSubmitted(true)
      setForm({ name: '', contact: '', message: '' })
    } catch {
      setSendError('Something went wrong — please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <header className={`nav ${scrolled ? 'nav-scrolled' : ''} ${greetIn ? 'nav-gold' : ''}`}>
        <a className="nav-brand" href="#top">
          <img className="nav-logo-light" src="/images/logo-small.png" alt="Clifton Cleare-Francis" />
          <img className="nav-logo-dark" src="/images/logo-dark.png" alt="" aria-hidden="true" />
        </a>
        <button
          className="nav-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <nav className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#record" onClick={() => setMenuOpen(false)}>Record</a>
          <a href="#priorities" onClick={() => setMenuOpen(false)}>Priorities</a>
          <a href="#voice" className="nav-cta" onClick={() => setMenuOpen(false)}>
            Voice a Concern
          </a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-text">
          <p className="hero-eyebrow">Councilor for the Pineridge Constituency</p>
          <h1>
            <span className="line">
              <span className="line-inner">Proven Leadership.</span>
            </span>
            <span className="line">
              <span className="line-inner accent">Real Results.</span>
            </span>
          </h1>
          <p className="hero-sub">
            Clifton A. D. Cleare-Francis — your voice in local government.
          </p>
          <div className="hero-actions">
            <a href="#voice" className="btn btn-primary">
              Share a Concern
            </a>
            <a href="#record" className="btn btn-outline">
              See the Record
            </a>
          </div>
          <div className="hero-stats">
            <Counter target={10} suffix="+" label="Projects Delivered" />
            <Counter target={1} suffix="st" label="Community EOC" />
            <Counter target={7} label="Key Priorities" />
          </div>
        </div>
        <div className="hero-photo">
          <div className="hero-caption">Community First. Always.</div>
          <img src="/images/hero-banner.jpg" alt="Clifton A. D. Cleare-Francis — One Pineridge. One Future." />
        </div>
      </section>

      <div className="principles">
        {[
          { word: 'Listen', text: 'Every concern and idea from residents is heard.' },
          { word: 'Act', text: 'Real work on the ground — parks, streets, schools.' },
          { word: 'Deliver', text: 'Visible results the community can count on.' },
        ].map((p, i) => (
          <div className="principle reveal" key={p.word} style={{ transitionDelay: `${i * 100}ms` }}>
            <h3>{p.word}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </div>

      <section className="section reveal" id="about">
        <h2>About Your Councilor</h2>
        <div className="about-grid">
          <img className="about-photo" src="/images/portrait-3.jpg" alt="Clifton Cleare-Francis" loading="lazy" />
          <div>
            <p>
              Clifton A. D. Cleare-Francis serves the residents of Pineridge with a simple
              commitment: listen to the community, act on what matters, and deliver results you
              can see. From cleaner streets and better parks to hurricane readiness and support
              for seniors, his work is driven by purpose and measured by progress.
            </p>
            <p className="about-tagline">Driven by Purpose, Delivering Progress.</p>
          </div>
        </div>
      </section>

      <section className="section section-alt reveal" id="record">
        <h2>A Record of Results</h2>
        <p className="section-sub">Progress across Pineridge — not promises, results.</p>
        <ul className="results-grid">
          {RESULTS.map((item, i) => (
            <li key={item} className="result-card reveal" style={{ transitionDelay: `${(i % 5) * 60}ms` }}>
              {item}
            </li>
          ))}
        </ul>
        <div className="park-gallery reveal">
          <figure className="park-photo">
            <img src="/images/neko-grant-park.jpg" alt="Playground equipment at Neko Grant Park" loading="lazy" />
            <figcaption>Neko Grant Park — new playground equipment</figcaption>
          </figure>
          <figure className="park-photo">
            <img src="/images/neko-grant-park-2.webp" alt="Landscaped grounds around Neko Grant Park" loading="lazy" />
            <figcaption>Community green spaces across Pineridge</figcaption>
          </figure>
        </div>
      </section>

      <section className="section reveal" id="priorities">
        <h2>Priorities for Pineridge</h2>
        <p className="section-sub">The work ahead, together.</p>
        <div className="priorities-grid">
          {PRIORITIES.map((p, i) => (
            <article key={p.title} className="priority-card reveal" style={{ transitionDelay: `${(i % 4) * 70}ms` }}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-alt reveal" id="testimonials">
        <h2>What Residents Say</h2>
        <p className="section-sub">Real words from the people of Pineridge.</p>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, i) => (
            <figure key={t.name} className="testimonial-card reveal" style={{ transitionDelay: `${i * 90}ms` }}>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <span className="testimonial-name">{t.name}</span>
                <span className="testimonial-tag">{t.tag}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className={`aerial-strip ${aerialIn ? 'aerial-in' : ''}`} ref={aerialRef}>
        <img src="/images/aerial.jpg" alt="Aerial view of the Pineridge community" loading="lazy" />
        <div className="aerial-overlay">
          <p className="aerial-text">This is Pineridge.</p>
          <p className="aerial-sub">Green. Growing. Home.</p>
        </div>
      </div>

      <section className="section section-voice reveal" id="voice">
        <h2>Your Voice Matters</h2>
        <p className="section-sub">
          Residents of Pineridge — share your concerns, comments, and ideas directly with your
          councilor.
        </p>
        {submitted ? (
          <div className="form-success">
            <h3>Thank you!</h3>
            <p>Your message has been received. Every concern is read and taken seriously.</p>
            <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
              Submit Another
            </button>
          </div>
        ) : (
          <form className="concern-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Your full name"
                />
              </div>
              <div className="field">
                <label htmlFor="contact">
                  Phone or Email <span className="optional">(optional)</span>
                </label>
                <input
                  id="contact"
                  type="text"
                  name="contact"
                  value={form.contact}
                  onChange={handleChange}
                  placeholder="How can we reach you?"
                />
              </div>
            </div>
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" type="text" name="website" tabIndex="-1" autoComplete="off" />
            </div>
            <div className="field">
              <label htmlFor="message">Your Concern or Comment</label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Tell us what's on your mind..."
              />
            </div>
            {sendError && <p className="form-error">{sendError}</p>}
            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? 'Sending…' : 'Submit'}
            </button>
          </form>
        )}
      </section>

      <section className={`greetings ${greetIn ? 'greet-in' : ''}`} id="greetings">
        <span className="sparkle sparkle-1">✦</span>
        <span className="sparkle sparkle-2">✦</span>
        <span className="sparkle sparkle-3">✦</span>
        <span className="sparkle sparkle-4">✦</span>
        <span className="sparkle sparkle-5">✦</span>
        <div className="greetings-inner">
          <p className="greetings-eyebrow">From your councilor</p>
          <h2>
            <span className="line">
              <span className="line-inner">Season&rsquo;s Greetings</span>
            </span>
          </h2>
          <p className="greetings-sub">
            Wishing every family in Pineridge peace, joy, and hope this Christmas.
          </p>
          <div className="greetings-grid">
            <figure className="greeting-card greeting-card-main">
              <img src="/images/christmas.jpg" alt="Merry Christmas — Season's Greetings from Clifton Cleare-Francis, Councilor for Pineridge" loading="lazy" />
            </figure>
          </div>
        </div>
      </section>

      <footer className={`footer ${greetIn ? 'footer-gold' : ''}`}>
        <div className="footer-grid">
          <div className="footer-col footer-brand">
            <p className="footer-name">Clifton A. D. Cleare-Francis</p>
            <p>Councilor for the Pineridge Constituency</p>
            <p className="footer-slogan">One Pineridge. One Future.</p>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <a href="#about">About</a>
            <a href="#record">Record</a>
            <a href="#priorities">Priorities</a>
            <a href="#voice">Voice a Concern</a>
          </div>
          <div className="footer-col">
            <h4>Contact</h4>
            <p>Email: info@ccfreelection.com</p>
            <p>Phone: (242) 000-0000</p>
            <p>Office: Pineridge, Freeport</p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook">f</a>
              <a href="#" aria-label="Instagram">ig</a>
              <a href="#" aria-label="WhatsApp">wa</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Clifton Cleare-Francis · Pineridge Constituency</p>
        </div>
      </footer>
    </>
  )
}

export default App
