import { ArrowDown, ArrowUpRight, CalendarDays, Check, Heart, ListChecks, Sparkles, UsersRound, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/images/wedding-hero.jpg';

const planningAreas = [
  { icon: UsersRound, title: 'People and invitations', text: 'Keep guest details, RSVPs, meal preferences, plus-ones, and seating plans together.' },
  { icon: WalletCards, title: 'Budgets and vendors', text: 'Track spending, payments, vendor contacts, booking status, and important due dates.' },
  { icon: CalendarDays, title: 'Timelines and tasks', text: 'Keep the wedding-day schedule, responsibilities, and reminders easy to find.' },
];

const steps = [
  { number: '01', title: 'Start with the essentials', text: 'Add your wedding details, date, venue, and budget when you’re ready.' },
  { number: '02', title: 'Bring the details together', text: 'Organize guests, vendors, spending, schedules, and day-of tasks in one workspace.' },
  { number: '03', title: 'Keep your next step in sight', text: 'Use your dashboard and checklists to see what’s moving and what still needs attention.' },
];

export default function CustomerAboutPage() {
  return <main id="main-content" className="customer-main customer-inner-page customer-about-page">
    <section className="customer-about-hero-layout">
      <div className="customer-about-hero-copy">
        <span className="customer-eyebrow"><Heart size={13}/> ABOUT FOREVERLY</span>
        <h1>A wedding plan that feels as personal as the day itself.</h1>
        <p>From the first big decision to the last small detail, Foreverly helps bring your plans into one clear, thoughtful space.</p>
        <div className="customer-about-actions"><Link className="customer-button customer-button-plum" to="/appointments">Start with an appointment <ArrowUpRight size={16}/></Link><a className="customer-text-link" href="#about-workspace">See how Foreverly helps <ArrowDown size={14}/></a></div>
      </div>
      <div className="customer-about-hero-art"><img src={heroImage} alt="A couple holding a bouquet as they celebrate their wedding day"/><span><Sparkles size={15}/> Thoughtful planning, made personal</span></div>
    </section>

    <section className="customer-about-story">
      <div className="customer-about-story-copy"><span className="customer-eyebrow">WHY FOREVERLY</span><h2>The planning is part of the story.</h2><p>A wedding brings together a lot of moving pieces: people to invite, choices to make, and details that change as your plans take shape. It can be hard to see everything clearly when the information is scattered.</p><p>Foreverly gives those details a home. You can build your plan at your own pace, keep the important information close, and return to a clear next step whenever you need one.</p></div>
      <aside className="customer-about-promise"><span className="customer-about-promise-icon"><Heart size={21}/></span><span className="customer-eyebrow">OUR PROMISE TO YOUR PROCESS</span><h3>Organization that leaves room for what matters.</h3><p>Your traditions, priorities, and ideas lead the way. Foreverly helps you keep the practical details in view while you shape a celebration that feels like yours.</p></aside>
    </section>

    <section id="about-workspace" className="customer-about-features">
      <div className="customer-about-section-heading"><span className="customer-eyebrow">A CLEARER VIEW OF YOUR PLANS</span><h2>Keep the important pieces close.</h2><p>Purposeful planning tools help you stay organized without losing sight of the celebration you’re creating.</p></div>
      <div className="customer-about-feature-grid">{planningAreas.map(({ icon: Icon, title, text }) => <article className="customer-about-feature-card" key={title}><span className="customer-value-icon"><Icon size={20}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>

    <section className="customer-about-steps">
      <div className="customer-about-section-heading"><span className="customer-eyebrow">A SIMPLE WAY TO BEGIN</span><h2>One clear step at a time.</h2><p>Start with what you know today. Your workspace can grow as your plans do.</p></div>
      <div className="customer-about-step-grid">{steps.map(step => <article className="customer-about-step" key={step.number}><span>{step.number}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
      <div className="customer-about-reassurance"><Check size={16}/> Your plans stay in your private Foreverly workspace.</div>
    </section>

    <section className="customer-cta-band customer-about-cta"><span className="customer-eyebrow">YOUR STORY STARTS WHERE YOU ARE</span><h2>Ready to take the first step?</h2><p>Request an appointment with your preferred date and a way for us to reach you. Your request stays pending until it’s reviewed.</p><Link className="customer-button customer-button-plum" to="/appointments">Request an appointment <ArrowUpRight size={16}/></Link><small>Have a question first? <Link to="/contact">Visit our contact page</Link>.</small></section>
  </main>;
}
