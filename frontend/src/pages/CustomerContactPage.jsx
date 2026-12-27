import { ArrowUpRight, CalendarHeart, Clock3, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CustomerContactPage() {
  return <main id="main-content" className="customer-main customer-inner-page">
    <section className="customer-page-hero customer-contact-hero"><span className="customer-eyebrow">WE’RE HERE TO HELP YOU BEGIN</span><h1>Let’s start with a conversation.</h1><p>Tell us when you’d like to meet and how to reach you. We’ll review your request and follow up with you.</p></section>
    <section className="customer-contact-layout">
      <div className="customer-contact-copy"><span className="customer-eyebrow">GET IN TOUCH</span><h2>Request a planning appointment.</h2><p>The appointment form is the best way to share your preferred date and contact details. Your request stays pending until it has been reviewed and approved.</p><Link className="customer-button customer-button-plum" to="/appointments">Open appointment form <ArrowUpRight size={16}/></Link></div>
      <div className="customer-contact-cards"><article className="customer-contact-card"><span className="customer-value-icon"><CalendarHeart size={20}/></span><div><h3>Share your preferred date</h3><p>Choose a date and time that work for you. A request is not a confirmed appointment.</p></div></article><article className="customer-contact-card"><span className="customer-value-icon"><Mail size={20}/></span><div><h3>Leave a reliable way to reach you</h3><p>Add an email address and, if you like, a phone number so the administrator can follow up.</p></div></article><article className="customer-contact-card"><span className="customer-value-icon"><Clock3 size={20}/></span><div><h3>Allow time for review</h3><p>The administrator reviews requests and will contact you about availability.</p></div></article></div>
    </section>
    <section className="customer-contact-note"><span className="customer-eyebrow">A QUICK NOTE</span><p>Submitting a request does not reserve a date. Your appointment is confirmed only after it has been approved.</p></section>
  </main>;
}
