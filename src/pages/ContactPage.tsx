import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

export const ContactPage: React.FC = () => {
  const { submitContact, availableCities } = useMarketplace();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Delhi');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitContact({ name, email, city, subject, message });
    setSent(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-700">
            Get in Touch
          </span>
          <h1 className="font-display text-4xl font-bold text-charcoal-900">
            Contact VASTRA Support
          </h1>
          <p className="text-sm text-charcoal-700">
            Questions about a local order, store pickup reservation, or onboarding your clothing shop? Reach out to our city operations team.
          </p>

          <div className="space-y-4 rounded-3xl border border-cream-200 bg-white p-6 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-terracotta-600" />
              <div>
                <p className="font-bold">Email</p>
                <p className="text-xs text-charcoal-700">support@vastra-demo.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-terracotta-600" />
              <div>
                <p className="font-bold">Seller &amp; Shopper Helpline</p>
                <p className="text-xs text-charcoal-700">+91 1800 120 4455 (Demo)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-terracotta-600" />
              <div>
                <p className="font-bold">City Hubs</p>
                <p className="text-xs text-charcoal-700">
                  Delhi NCR • Jaipur • Mumbai • Bengaluru • Ahmedabad • Pune • Hyderabad • Kolkata • Lucknow
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          {sent ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-3 font-display text-3xl font-bold text-charcoal-900">
                Message Received!
              </h2>
              <p className="mt-1 text-sm text-charcoal-700">
                Thank you for contacting VASTRA. Our team will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-5 rounded-full bg-terracotta-600 px-6 py-2.5 text-xs font-bold text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-charcoal-900">
                Send Us a Message
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                >
                  {availableCities
                    .filter((c) => c !== 'All Cities')
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject *"
                  className="rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help you?"
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-terracotta-600 py-3.5 text-sm font-bold text-white hover:bg-terracotta-700"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
