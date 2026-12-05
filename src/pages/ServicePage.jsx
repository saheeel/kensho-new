import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { servicePages } from '../data/servicePages';
import NotFound from './NotFound';
import './Services.css';
import './ServicePage.css';

const ServicePage = () => {
  const { pathname } = useLocation();
  const page = servicePages[pathname.replace(/^\//, '')];

  useEffect(() => {
    if (!page) return;
    document.title = page.title;
    gsap.fromTo('.clip-text-inner-about',
      { y: '110%' },
      { y: '0%', duration: 1.5, stagger: 0.1, ease: 'expo.out', delay: 0.2 }
    );
  }, [page]);

  if (!page) return <NotFound />;

  return (
    <div className="services-page service-landing" key={pathname}>
      <div className="grain-overlay"></div>
      <div className="aura-glow"></div>

      <section className="about-hero">
        <h1 className="about-title">
          <div className="clip-text"><span className="clip-text-inner-about">{page.heroTop}</span></div><br />
          <div className="clip-text"><span className="clip-text-inner-about text-accent" style={{ fontFamily: 'Playfair Display', fontStyle: 'italic', textTransform: 'lowercase' }}>{page.heroAccent}</span></div>
        </h1>
        <p className="about-manifesto">{page.intro[0]}</p>
      </section>

      <section className="service-row">
        <div className="container">
          <div className="service-border-line"></div>
          <div className="service-grid-minimal">
            <div className="service-meta">
              <span>01 //</span>
              <span className="service-sub-tag">{page.kicker}</span>
            </div>
            <div className="service-main-content">
              <h2>WHAT WE DO</h2>
              {page.intro.slice(1).map((p) => <p key={p}>{p}</p>)}
              <div className="service-footer-meta">
                <div className="feature-tags">
                  {page.features.map((f) => <span key={f}>{f}</span>)}
                </div>
                <Link to="/contact" className="service-cta-link">INITIATE INQUIRY &rarr;</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="methodology-minimal">
        <div className="container">
          <div className="method-grid">
            <div className="method-header">
              <span className="section-label">HOW WE WORK</span>
              <h2>THE KENSHO <br /><span className="text-accent italic-playfair">process.</span></h2>
            </div>
            <div className="method-steps-list">
              {page.steps.map(([h, p]) => (
                <div className="m-step" key={h}>
                  <h4>{h}</h4>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {page.quotes.length > 0 && (
        <section className="service-quotes">
          <div className="container">
            <span className="section-label">WHAT CLIENTS SAY</span>
            <div className="service-quote-grid">
              {page.quotes.map(([q, who]) => (
                <blockquote key={who}>
                  <p>&ldquo;{q}&rdquo;</p>
                  <cite>{who}</cite>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="service-cta-block">
        <div className="container">
          <h2>READY TO <span className="text-accent italic-playfair" style={{ textTransform: 'lowercase' }}>start?</span></h2>
          <p>{page.cta}</p>
          <Link to="/contact" className="btn-sleek">TALK TO US &rarr;</Link>
          <div className="service-related">
            <span className="section-label">RELATED</span>
            {page.related.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicePage;
