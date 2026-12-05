import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import matter from 'gray-matter';
import { Buffer } from 'buffer';
import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import CustomCursor from './components/CustomCursor';
import { servicePages } from './data/servicePages';

gsap.registerPlugin(ScrollTrigger);

// ---- SEO: per-page title, description, canonical and social tags ----
// Applied client-side and captured into static HTML by scripts/prerender.js.
if (typeof window !== 'undefined') {
  window.Buffer = window.Buffer || Buffer;
}

const SITE_URL = 'https://www.kenshomediagroup.com';
const DEFAULT_TITLE = 'Kensho Media | Best Social Media Marketing & Digital Agency – Doha, Qatar';
const DEFAULT_DESCRIPTION = 'Kensho Media is the leading digital marketing and social media agency in Doha, Qatar. We specialize in social media management, SEO, cinematic media production, and growth strategies for premium brands in Qatar.';

const ROUTE_META = {
  '/': { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  '/about': {
    title: 'Our Agency | Beyond the Ordinary – Kensho Media',
    description: 'Kensho Media is a creative digital marketing agency in Doha, Qatar. Meet the team behind social media growth, branding, video production and web development.',
  },
  '/services': {
    title: 'Our Services | Branding, SEO & Digital Marketing Doha – Kensho Media',
    description: 'Social media management, SEO, digital advertising, branding and media production services in Doha, Qatar. See what Kensho Media can do for your brand.',
  },
  '/kensho-one': {
    title: 'Kensho One | Concept to Launch Brand Pitstop - Kensho Media',
    description: 'Kensho One: one partner for everything your brand needs, from location to launch to long-term growth. A launch pitstop for brands that need more than marketing.',
  },
  '/blogs': {
    title: 'Our Blogs | Insights on Digital Marketing & Social Media – Kensho Media',
    description: 'Thoughts, strategies and trends in digital marketing, social media and content from the Kensho Media team in Doha, Qatar.',
  },
  '/contact': {
    title: 'Contact Kensho Media | Start Your Story in Doha, Qatar',
    description: "Contact Kensho Media in Doha, Qatar. Start your brand's next chapter with our social media, production and marketing team.",
  },
};

for (const [slug, page] of Object.entries(servicePages)) {
  ROUTE_META[`/${slug}`] = { title: page.title, description: page.description };
}

const blogFiles = import.meta.glob('/src/content/blogs/*.md', { query: '?raw', import: 'default', eager: true });
const blogMetaBySlug = {};
for (const [filePath, raw] of Object.entries(blogFiles)) {
  const slug = filePath.split('/').pop().replace(/\.md$/, '');
  const { data } = matter(raw);
  blogMetaBySlug[slug] = data;
}

const upsertHeadTag = (selector, tag, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
};

const applyPageSeo = (pathname) => {
  let meta = ROUTE_META[pathname];
  let type = 'website';
  let image = '/kensho-cover.jpg';
  let noindex = false;

  if (!meta && pathname.startsWith('/blogs/')) {
    const slug = decodeURIComponent(pathname.slice('/blogs/'.length));
    const blog = blogMetaBySlug[slug];
    if (blog && blog.title) {
      meta = {
        title: `${blog.title} | Kensho Media Insights`,
        description: blog.excerpt || DEFAULT_DESCRIPTION,
      };
      type = 'article';
      if (blog.image) image = blog.image;
    }
  }

  if (!meta) {
    meta = { title: '404 – Page Not Found | Kensho Media', description: 'This page does not exist.' };
    noindex = true;
  }

  const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const img = image.startsWith('http') ? image : `${SITE_URL}${image}`;

  document.title = meta.title;
  upsertHeadTag('meta[name="description"]', 'meta', { name: 'description', content: meta.description });
  upsertHeadTag('meta[name="robots"]', 'meta', { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' });
  upsertHeadTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
  upsertHeadTag('meta[property="og:title"]', 'meta', { property: 'og:title', content: meta.title });
  upsertHeadTag('meta[property="og:description"]', 'meta', { property: 'og:description', content: meta.description });
  upsertHeadTag('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
  upsertHeadTag('meta[property="og:type"]', 'meta', { property: 'og:type', content: type });
  upsertHeadTag('meta[property="og:image"]', 'meta', { property: 'og:image', content: img });
  upsertHeadTag('meta[name="twitter:title"]', 'meta', { name: 'twitter:title', content: meta.title });
  upsertHeadTag('meta[name="twitter:description"]', 'meta', { name: 'twitter:description', content: meta.description });
  upsertHeadTag('meta[name="twitter:url"]', 'meta', { name: 'twitter:url', content: url });
  upsertHeadTag('meta[name="twitter:image"]', 'meta', { name: 'twitter:image', content: img });
};
// ---- end SEO ----

// Lazy-load all pages — only downloaded when user visits them
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Services = lazy(() => import('./pages/Services'));
const KenshoOne = lazy(() => import('./pages/KenshoOne'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!isAdmin) applyPageSeo(location.pathname);
  }, [location.pathname, isAdmin]);

  useEffect(() => {
    if (isAdmin) return; // Don't use smooth scroll on Admin page
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Scroll to top on route change
    lenis.scrollTo(0, { immediate: true });

    // Dynamic selection color logic
    const selectionColors = ['#15a896', '#8b5cf6', '#f97316', '#ec4899', '#2563eb'];
    let colorIndex = 0;

    const handleSelectionColor = () => {
      const nextColor = selectionColors[colorIndex];
      document.documentElement.style.setProperty('--selection-bg', nextColor);
      colorIndex = (colorIndex + 1) % selectionColors.length;
    };

    window.addEventListener('mousedown', handleSelectionColor);

    return () => {
      lenis.destroy();
      window.removeEventListener('mousedown', handleSelectionColor);
    };
  }, [location.pathname]);

  return (
    <>
      {!isAdmin && <CustomCursor />}
      {!isAdmin && <Navbar />}
      <main data-scroll-container={!isAdmin ? 'true' : 'false'}>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#050505' }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/social-media-marketing" element={<ServicePage />} />
            <Route path="/branding-media-production" element={<ServicePage />} />
            <Route path="/web-development-seo" element={<ServicePage />} />
            <Route path="/digital-marketing-ads" element={<ServicePage />} />
            <Route path="/kensho-one" element={<KenshoOne />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:id" element={<BlogDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppFloat />}
    </>
  );
}

export default App;
