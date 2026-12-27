import { useState } from 'react';
import { CheckCircle2, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/common/Button';
import { useCatalogContext } from '../context/CatalogContext';
import { apiRequest } from '../lib/api';
import { media } from '../data/media';

const initialValues = { name: '', email: '', subject: '', message: '' };

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name (at least 2 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.subject.trim().length < 3) errors.subject = 'Add a subject (at least 3 characters).';
  if (values.message.trim().length < 10) errors.message = 'Tell us a little more (at least 10 characters).';
  return errors;
}

export default function Contact() {
  const { connection } = useCatalogContext();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState('');

  const update = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setServerError('');
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSending(true);
    setServerError('');
    try {
      await apiRequest('/contact', { method: 'POST', body: {
        name: values.name.trim(), email: values.email.trim(),
        subject: values.subject.trim(), message: values.message.trim(),
      } });
      setSubmitted(true);
    } catch (issue) { setServerError(issue.message); }
    finally { setSending(false); }
  };

  return <>
    <PageHeader eyebrow="LET'S TALK SPACE" title="Contact UNIVERSE." description="Have a question, suggestion, or idea for the future of this explorer? Start the conversation here." image={media.galaxy} imagePosition="70% center" breadcrumb="Contact" />
    <section className="section-space contact-section"><div className="container contact-layout">
      <div className="contact-intro"><span className="eyebrow"><span className="eyebrow-line" /> GET IN TOUCH</span><h2>Every good conversation starts with curiosity.</h2><p>Share an idea for a topic, ask about the project, or tell us what you would love to explore next.</p><div className="contact-notice"><strong>{connection === 'offline' ? 'Server currently offline' : 'A direct line to UNIVERSE'}</strong><p>{connection === 'offline' ? 'Messages require the API and MongoDB to be running. You can fill out the form and try again when they are available.' : 'Messages are stored in the UNIVERSE database for the team to review. We do not send an automatic email response.'}</p></div><Link to="/about" className="text-link">Learn about UNIVERSE <ArrowUpRight size={17} /></Link></div>
      <div className="contact-form-panel">{submitted ? <div className="contact-success" role="status"><CheckCircle2 size={44} strokeWidth={1.5} /><span className="small-label">MESSAGE RECEIVED</span><h3>Thank you, {values.name.trim()}.</h3><p>Your message was saved and is ready for our team to review.</p><button type="button" className="button button-primary" onClick={() => { setSubmitted(false); setValues(initialValues); setErrors({}); }}>Write another message</button></div> :
        <form onSubmit={submit} noValidate><h3>Send a message</h3><p>Fill in the form below. Fields marked * are required.</p>
          <div className="contact-fields">
            <div className="form-field"><label htmlFor="contact-name">Name <span>*</span></label><input id="contact-name" name="name" type="text" autoComplete="name" maxLength={80} value={values.name} onChange={update} placeholder="Your name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />{errors.name && <small id="name-error" role="alert">{errors.name}</small>}</div>
            <div className="form-field"><label htmlFor="contact-email">Email <span>*</span></label><input id="contact-email" name="email" type="email" autoComplete="email" maxLength={255} value={values.email} onChange={update} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />{errors.email && <small id="email-error" role="alert">{errors.email}</small>}</div>
            <div className="form-field form-field-full"><label htmlFor="contact-subject">Subject <span>*</span></label><input id="contact-subject" name="subject" type="text" maxLength={140} value={values.subject} onChange={update} placeholder="What would you like to talk about?" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? 'subject-error' : undefined} />{errors.subject && <small id="subject-error" role="alert">{errors.subject}</small>}</div>
            <div className="form-field form-field-full"><label htmlFor="contact-message">Message <span>*</span></label><textarea id="contact-message" name="message" rows="6" maxLength={3000} value={values.message} onChange={update} placeholder="Tell us what's on your mind..." aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : undefined} />{errors.message && <small id="message-error" role="alert">{errors.message}</small>}</div>
          </div>
          {serverError && <p className="action-error" role="alert">{serverError}</p>}
          <Button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send message'}</Button>
        </form>}
      </div>
    </div></section>
  </>;
}