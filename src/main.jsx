import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import RibbonGlow from './RibbonGlow';
import AsciiOverlay from './AsciiOverlay';

function App() {
  return (
    <>
      <header className="header container">
        <a className="logo" href="#top">launch<span>.</span></a>
        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="top">
        <section className="hero-wrap">
          <RibbonGlow />
          <AsciiOverlay />
          <div className="hero container">
          <p className="eyebrow">A fresh start for your next idea</p>
          <h1>Make something<br /><span>worth sharing.</span></h1>
          <p className="intro">A simple space to introduce what you do, explain why it matters, and invite people along for the journey.</p>
          <a className="button" href="#contact">Get in touch <span aria-hidden="true">↗</span></a>
          </div>
        </section>
        <section className="features" id="features">
          <div className="container feature-grid">
            <div><span className="number">01</span><h2>Start simple</h2><p>Give your idea a clear home on the web.</p></div>
            <div><span className="number">02</span><h2>Make it yours</h2><p>Customize the content and style to fit your story.</p></div>
            <div><span className="number">03</span><h2>Grow from here</h2><p>Build on a lightweight foundation as you go.</p></div>
          </div>
        </section>
        <section className="contact container" id="contact">
          <p className="eyebrow">Ready when you are</p>
          <h2>Let’s make it happen.</h2>
          <a href="mailto:hello@example.com">hello@example.com ↗</a>
        </section>
      </main>
      <footer className="container footer"><span>© {new Date().getFullYear()} Launch.</span><span>Made for what’s next.</span></footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
