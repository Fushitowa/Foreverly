import { ArrowUpRight, Heart, Leaf, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const values = [
  { icon: Heart, title: 'Personal by nature', text: 'Every celebration carries its own story. Your plans should leave room for the people, traditions, and details that make yours feel like you.' },
  { icon: Sparkles, title: 'Clear, not complicated', text: 'A calm planning space helps turn a long list of decisions into manageable next steps.' },
  { icon: Leaf, title: 'Thoughtful from the start', text: 'Good planning gives you space to make choices with intention and enjoy the moments along the way.' },
];

export default function CustomerAboutPage() {
  return <main id="main-content" className="customer-main customer-inner-page">
    <section className="customer-page-hero customer-about-hero"><span className="customer-eyebrow">OUR APPROACH</span><h1>Planning should feel like part of the celebration.</h1><p>Foreverly is a considered place to gather the details, decisions, and people behind your wedding day.</p></section>
    <section className="customer-section customer-about-story"><img className="customer-story-logo" src="/foreverly-logo.png" alt="Foreverly"/><div><span className="customer-eyebrow">THE FOREVERLY IDEA</span><h2>More clarity for the days that lead to your day.</h2><p>Wedding planning can hold a lot at once: budgets, guest lists, schedules, and a thousand small choices. Foreverly gives those pieces a home, helping you see what’s in motion and what deserves your attention next.</p><p>We believe the process can be organized and personal at the same time. Start with what you know, add details as they take shape, and let your plans grow with you.</p></div></section>
    <section className="customer-section customer-values-section"><div className="customer-section-heading"><span className="customer-eyebrow">WHAT GUIDES US</span><h2>Care in the details. Space for your story.</h2></div><div className="customer-values-grid">{values.map(({ icon: Icon, title, text }) => <article className="customer-value-card" key={title}><span className="customer-value-icon"><Icon size={21}/></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="customer-cta-band"><span className="customer-eyebrow">A GOOD PLACE TO START</span><h2>Tell us what you’re planning.</h2><p>Request an appointment and share the date you have in mind.</p><Link className="customer-button customer-button-plum" to="/appointments">Request an appointment <ArrowUpRight size={16}/></Link></section>
  </main>;
}
