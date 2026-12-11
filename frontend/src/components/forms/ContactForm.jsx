import { useState } from 'react';
import { Send } from 'lucide-react';
import Button from '../common/Button';
import { useToast } from '../../context/ToastContext';

const INITIAL_STATE = {
  name: '',
  email: '',
  phone: '',
  company: '',
  message: '',
};

export default function ContactForm({ onSubmitCustom }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (onSubmitCustom) {
        await onSubmitCustom(form);
      } else {
        await new Promise((r) => setTimeout(r, 400));
      }
      showToast({
        type: 'success',
        title: 'Inquiry Received',
        message: 'Our engineering team will contact you shortly.',
      });
      setForm(INITIAL_STATE);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Please check your details and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Full Name *
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className="input-industrial"
          />
        </div>
        <div>
          <label htmlFor="contact-company" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Company Name
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            value={form.company}
            onChange={handleChange}
            placeholder="Company / Plant name"
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Work Email *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="input-industrial"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Phone Number *
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            required
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98XXX XXXXX"
            className="input-industrial"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#101D35] mb-1.5">
          Requirement Details
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          value={form.message}
          onChange={handleChange}
          placeholder="Describe your application, material type, capacity, or service requirement..."
          className="input-industrial resize-none"
        />
      </div>

      <Button type="submit" variant="primary" loading={submitting} rightIcon={Send} className="w-full sm:w-auto">
        Send Message
      </Button>
    </form>
  );
}
