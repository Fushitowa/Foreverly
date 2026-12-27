import { ArrowDown, ArrowUpRight, CalendarHeart, Check, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/images/wedding-hero.jpg';
import venueImage from '../assets/images/wedding-venue.jpg';

const steps = [
  { number: '01', title: 'Tell us what you’re dreaming of', text: 'Share your preferred date, a way to reach you, and any details you already have in mind.' },
  { number: '02', title: 'We’ll review your request', text: 'Your appointment request is reviewed by the PlanifyHer administrator.' },
  { number: '03', title: 'We’ll follow up with you', text: 'We’ll use the contact details you provide to discuss availability and next steps.' },
];

export default function CustomerHomePage() {
  return <main id="main-content" className="customer-main">
    <section className="customer-home-hero">
      <img className="customer-home-image" src={heroImage} alt="A couple holding a wedding bouquet in the warm evening light"/>
      <div className="customer-home-shade"/>
      <div className="customer-home-copy">
        <span className="customer-eyebrow"><Heart size={13}/> A BEAUTIFUL BEGINNING</span>
        <h1>Your day, thoughtfully planned.</h1>
        <p>Start with a conversation about the celebration you imagine. We’ll help you take the next step with care and clarity.</p>
        <div className="customer-home-actions"><Link className="customer-button customer-button-light" to="/appointments">Request an appointment <ArrowUpRight size={16}/></Link><Link className="customer-text-link customer-text-link-light" to="/about">Get to know PlanifyHer <ArrowDown size={14}/></Link></div>
      </div>
      <div className="customer-hero-caption"><Sparkles size={14}/> One meaningful detail at a time</div>
    </section>

    <section className="customer-section customer-welcome">
      <div className="customer-section-heading"><span className="customer-eyebrow">A CALM PLACE TO BEGIN</span><h2>Big moments start with a simple first step.</h2><p>Tell us a little about your plans and when you’d like to meet. Your request is reviewed before anything is confirmed.</p></div>
      <div className="customer-steps">
        {steps.map(step => <article className="customer-step" key={step.number}><span className="customer-step-number">{step.number}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}
      </div>
    </section>

    <section className="customer-section customer-home-feature">
      <div className="customer-feature-image-wrap"><img src={venueImage} alt="A wedding reception table set with flowers and glassware" loading="lazy"/></div>
      <div className="customer-feature-copy"><span className="customer-eyebrow">MADE FOR YOUR MOMENT</span><h2>Keep the planning focused on what matters.</h2><p>PlanifyHer brings the details of wedding planning into one considered workspace, so it’s easier to see what’s decided and what comes next.</p><ul><li><Check size={16}/> A clear place for your plans</li><li><Check size={16}/> Room to make decisions at your pace</li><li><Check size={16}/> Thoughtful support from first conversation onward</li></ul><Link className="customer-text-link" to="/about">Learn about our approach <ArrowUpRight size={15}/></Link></div>
    </section>

    <section className="customer-cta-band"><span className="customer-eyebrow">WHEN YOU’RE READY</span><h2>Let’s talk about your date.</h2><p>Send us your preferred appointment date and we’ll follow up using the contact details you share.</p><Link className="customer-button customer-button-plum" to="/appointments">Request an appointment <ArrowUpRight size={16}/></Link></section>
  </main>;
}
