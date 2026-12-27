import { useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowUpRight, Heart, Menu, X } from 'lucide-react';
import CustomerHomePage from '../pages/CustomerHomePage';
import CustomerAboutPage from '../pages/CustomerAboutPage';
import CustomerContactPage from '../pages/CustomerContactPage';
import CustomerAppointmentPage from '../pages/CustomerAppointmentPage';

const pageTitles = {
  '/': 'Home',
  '/about': 'About',
  '/contact': 'Contact',
  '/appointments': 'Request an Appointment',
};

export default function CustomerPortal() {
  return <BrowserRouter><CustomerSite /></BrowserRouter>;
}

function CustomerSite() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.title = `${pageTitles[location.pathname] || 'PlanifyHer'} | PlanifyHer`;
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return <div className="customer-site">
    <a className="customer-skip-link" href="#main-content">Skip to content</a>
    <header className="customer-header">
      <div className="customer-header-inner">
        <Link className="customer-brand" to="/" aria-label="PlanifyHer home">
          <span className="customer-brand-seal" aria-hidden="true">P</span>
          <span className="customer-brand-copy"><strong>PlanifyHer</strong><small>WEDDING PLANNING, WITH INTENTION</small></span>
        </Link>
        <button className="customer-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="customer-navigation" onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <X size={20}/> : <Menu size={20}/>}
        </button>
        <nav id="customer-navigation" className={`customer-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <NavLink className="customer-nav-cta" to="/appointments">Request an appointment <ArrowUpRight size={15}/></NavLink>
        </nav>
      </div>
    </header>

    <Routes>
      <Route path="/" element={<CustomerHomePage/>}/>
      <Route path="/about" element={<CustomerAboutPage/>}/>
      <Route path="/contact" element={<CustomerContactPage/>}/>
      <Route path="/appointments" element={<CustomerAppointmentPage/>}/>
      <Route path="/request-appointment" element={<Navigate to="/appointments" replace/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>

    <footer className="customer-footer">
      <div className="customer-footer-inner">
        <Link className="customer-footer-brand" to="/"><span className="customer-brand-seal" aria-hidden="true">P</span><span>PlanifyHer</span></Link>
        <p>A thoughtful space for the day you’re dreaming of.</p>
        <nav aria-label="Footer navigation"><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/appointments">Appointments</Link></nav>
        <small>© {new Date().getFullYear()} PlanifyHer</small>
      </div>
    </footer>
  </div>;
}
