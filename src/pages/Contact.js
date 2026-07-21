import React, { useState } from 'react';

const FAQS = [
  { q: 'How accurate is TruthNova AI?', a: 'Our models achieve 98.7% accuracy on benchmark datasets and 94–96% on real-world content. Accuracy varies by content type and length.' },
  { q: 'What file types does video detection support?', a: 'We support MP4, MOV, AVI, WEBM, and MKV files up to 2GB in size for video deepfake analysis.' },
  { q: 'Is my data kept private?', a: 'Yes. We do not store uploaded content beyond the analysis session. Reports are saved only if you explicitly save them to your account.' },
  { q: 'Do you offer an API?', a: 'Yes! Our REST API is available for Pro and Enterprise plans. Check our documentation at docs.truthnova.ai.' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(null);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.message.trim() || form.message.length < 20) e.message = 'Message must be at least 20 characters';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSent(true);
    setTimeout(() => setSent(false), 5000);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <div className="label-pill">📬 Get in Touch</div>
          <h1>Contact <span className="gradient-text">Us</span></h1>
          <p style={{ maxWidth: 520, margin: '16px auto 0' }}>Questions, feedback, or enterprise inquiries? We'd love to hear from you.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 48, alignItems: 'start' }}>
            {/* Form */}
            <div>
              <div className="card" style={{ padding: 36 }}>
                <h3 style={{ marginBottom: 24 }}>✉️ Send Us a Message</h3>

                {sent && (
                  <div className="alert alert-success" style={{ marginBottom: 20 }}>
                    ✅ Message sent! We'll get back to you within 24 hours.
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="grid-2" style={{ gap: 16 }}>
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input className={`form-control ${errors.name ? 'border-red-500' : ''}`} placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                      {errors.name && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label>Email Address *</label>
                      <input className="form-control" type="email" placeholder="john@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                      {errors.email && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.email}</span>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Subject</label>
                    <select className="form-control" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                      <option value="">Select a topic...</option>
                      <option>General Inquiry</option>
                      <option>Technical Support</option>
                      <option>Enterprise / API Access</option>
                      <option>Partnership</option>
                      <option>Report a Bug</option>
                      <option>Billing</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Message *</label>
                    <textarea className="form-control" style={{ minHeight: 160 }} placeholder="Tell us how we can help..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
                    {errors.message && <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>{errors.message}</span>}
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{form.message.length} characters (min 20)</span>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
                    🚀 Send Message
                  </button>
                </form>
              </div>
            </div>

            {/* Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Contact info cards */}
              {[
                { icon: '📧', title: 'Email Us', detail: 'hello@truthnova.ai', sub: 'We reply within 24 hours' },
                { icon: '📞', title: 'Call Us', detail: '+1 (888) TRUTH-AI', sub: 'Mon–Fri, 9 AM – 6 PM PST' },
                { icon: '📍', title: 'Office', detail: '548 Market St, San Francisco, CA 94104', sub: 'Headquarters' },
                { icon: '💬', title: 'Live Chat', detail: 'Available in app for Pro users', sub: 'Avg response: 3 minutes' },
              ].map(c => (
                <div key={c.title} className="glass-card" style={{ padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,rgba(14,165,233,0.12),rgba(99,102,241,0.12))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                    {c.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>{c.title}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>{c.detail}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{c.sub}</div>
                  </div>
                </div>
              ))}

              {/* Map placeholder */}
              <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', height: 200, background: 'linear-gradient(135deg,#e0f2fe,#ede9fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid var(--border)', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: '2.5rem' }}>🗺️</span>
                <div style={{ fontWeight: 600, color: 'var(--text3)' }}>San Francisco, CA</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>548 Market St · Open in Maps →</div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div style={{ marginTop: 64 }}>
            <div className="section-title">
              <div className="label-pill">❓ FAQ</div>
              <h2>Frequently Asked <span className="gradient-text">Questions</span></h2>
            </div>
            <div className="container-sm">
              {FAQS.map((faq, i) => (
                <div key={i} style={{ marginBottom: 12, border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--surface)' }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: '100%', padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 600, fontSize: '0.95rem', textAlign: 'left', color: 'var(--text)' }}>
                    {faq.q}
                    <span style={{ fontSize: '1.2rem', transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'none', color: 'var(--primary)', flexShrink: 0 }}>+</span>
                  </button>
                  {openFaq === i && (
                    <div style={{ padding: '0 22px 18px', fontSize: '0.88rem', color: 'var(--text2)', lineHeight: 1.7, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
