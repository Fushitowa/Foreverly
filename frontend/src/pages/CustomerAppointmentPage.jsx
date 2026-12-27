import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarHeart, Check, Clock3, Heart, LoaderCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createAppointmentRequest } from '../services/plannerApi';
import { friendlyError, supabaseConfigured } from '../lib/supabase';
import venueImage from '../assets/images/wedding-venue.jpg';
import './CustomerAppointmentPage.css';

const initialForm = {
  bride_name: '',
  partner_name: '',
  contact_email: '',
  contact_phone: '',
  appointment_date: '',
  appointment_time: '',
  venue_name: '',
  notes: '',
};

export default function CustomerAppointmentPage() {
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const updateField = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (busy || !supabaseConfigured) return;
    setBusy(true);
    setError('');
    try {
      await createAppointmentRequest(form);
      setSubmitted(true);
      setForm(initialForm);
    } catch (requestError) {
      setError(friendlyError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <main id="main-content" className="customer-main customer-inner-page customer-appointment-page">
    <section className="customer-page-hero customer-appointment-intro"><span className="customer-eyebrow">LET’S MAKE IT OFFICIAL</span><h1>Request your wedding appointment.</h1><p>Share your preferred date and contact details. We’ll review your request and follow up with you.</p><div className="customer-breadcrumb"><Link to="/"><ArrowLeft size={13}/> Back to home</Link><span aria-hidden="true">/</span><span>Appointment request</span></div></section>

    {submitted ? <section className="customer-success" role="status" aria-live="polite">
      <span className="customer-success-icon"><Check size={24}/></span><span className="customer-eyebrow">REQUEST RECEIVED</span><h2>Your appointment request is pending review.</h2><p>Thank you for sharing your details. The administrator will review your preferred date and use your contact information to follow up. Your appointment is not confirmed until it has been approved.</p><div className="customer-success-actions"><Link className="customer-button customer-button-plum" to="/">Return home <ArrowUpRight size={15}/></Link><button className="customer-button customer-button-quiet" type="button" onClick={() => setSubmitted(false)}>Submit another request</button></div>
    </section> : <div className="customer-appointment-layout">
      <form className="customer-form" onSubmit={submit}>
        <div className="customer-form-heading"><span className="customer-form-heading-icon"><CalendarHeart size={19}/></span><div><span className="customer-eyebrow">YOUR DETAILS</span><h2>Appointment request</h2></div><span className="customer-required-note">* Required</span></div>
        {!supabaseConfigured && <div className="customer-form-alert" role="alert">Appointment requests are unavailable until the Supabase URL and public anon key are configured.</div>}
        <div className="customer-form-grid">
          <label>Bride’s name <span className="customer-required">*</span><input name="bride_name" required maxLength={120} value={form.bride_name} onChange={updateField} autoComplete="given-name" placeholder="Your first and last name"/></label>
          <label>Partner’s name <span className="customer-required">*</span><input name="partner_name" required maxLength={120} value={form.partner_name} onChange={updateField} autoComplete="name" placeholder="Their first and last name"/></label>
          <label>Email address <span className="customer-required">*</span><input name="contact_email" type="email" required maxLength={254} value={form.contact_email} onChange={updateField} autoComplete="email" placeholder="you@example.com"/></label>
          <label>Phone number <span className="customer-optional">Optional</span><input name="contact_phone" type="tel" maxLength={40} value={form.contact_phone} onChange={updateField} autoComplete="tel" placeholder="A number we can reach you at"/></label>
          <label>Preferred appointment date <span className="customer-required">*</span><input name="appointment_date" type="date" min={localToday()} required value={form.appointment_date} onChange={updateField}/></label>
          <label>Preferred appointment time <span className="customer-required">*</span><input name="appointment_time" type="time" required value={form.appointment_time} onChange={updateField}/></label>
          <label className="customer-field-wide">Preferred venue <span className="customer-optional">Optional</span><input name="venue_name" maxLength={180} value={form.venue_name} onChange={updateField} placeholder="Venue or location, if you have one in mind"/></label>
          <label className="customer-field-wide">Anything else we should know? <span className="customer-optional">Optional</span><textarea name="notes" maxLength={4000} rows={5} value={form.notes} onChange={updateField} placeholder="Share a few details about what you’re planning"/></label>
        </div>
        {error && <div className="customer-form-alert" role="alert">{error}</div>}
        <div className="customer-submit-row"><p><ShieldCheck size={15}/> Your information is used to review and follow up on this request.</p><button className="customer-button customer-button-plum" type="submit" disabled={busy || !supabaseConfigured}>{busy ? <LoaderCircle size={16} className="customer-spin"/> : <CalendarHeart size={16}/>} {busy ? 'Sending request…' : 'Send appointment request'}</button></div>
      </form>

      <aside className="customer-appointment-aside">
        <div className="customer-appointment-photo"><img src={venueImage} alt="A welcoming wedding reception setup" loading="lazy"/><span><Heart size={14}/> A day worth planning beautifully</span></div>
        <div className="customer-next-steps"><span className="customer-eyebrow">WHAT HAPPENS NEXT</span><h2>A clear, considered process.</h2><ol><li><span>1</span><div><strong>We receive your request</strong><p>Your preferred date and details are sent to the administrator.</p></div></li><li><span>2</span><div><strong>Your request is reviewed</strong><p>We’ll check availability and review the information you shared.</p></div></li><li><span>3</span><div><strong>We follow up with you</strong><p>We’ll use your email or phone number to discuss next steps.</p></div></li></ol><p className="customer-pending-note"><Clock3 size={15}/> Your appointment is not confirmed until approved.</p></div>
      </aside>
    </div>}
  </main>;
}

function localToday() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}
