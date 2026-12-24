'use client';
import Link from 'next/link';
import {useState} from 'react';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import {api, useApi} from './commerce-client';
import s from './info.module.css';

type Support = {phone:string;phone2:string;whatsapp:string;email:string};

const fallbackSupport: Support = {phone:'',phone2:'',whatsapp:'',email:'support@barwaqt.com'};

const topics = ['Order','Payment','Delivery','Return','Vendor','Other'] as const;
type Topic = typeof topics[number];

const MailIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
const PhoneIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/></svg>;
const ChatIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-4 3v-4a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8Z"/></svg>;
const ClockIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>;

const digits = (value:string) => value.replace(/[^0-9+]/g,'');
// wa.me needs the full international number; local numbers start with 0.
const waLink = (value:string) => {
  let d = value.replace(/[^0-9]/g,'');
  if (d.startsWith('0')) d = `92${d.slice(1)}`;
  return `https://wa.me/${d}`;
};

export function ContactPage() {
  const {data} = useApi<Support>('/catalog/support');
  const support = {...fallbackSupport, ...(data||{})};
  const [form,setForm] = useState({name:'',email:'',phone:'',topic:'Order' as Topic,orderNumber:'',message:''});
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [sent,setSent] = useState('');

  const set = (field:keyof typeof form) => (event:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setForm(current=>({...current,[field]:event.target.value}));

  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (form.name.trim().length < 2) return setError('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (form.message.trim().length < 10) return setError('Please write at least 10 characters so we can help.');
    setBusy(true);
    try {
      const result = await api<{message:string}>('/catalog/contact','POST',{
        name:form.name.trim(),
        email:form.email.trim(),
        phone:form.phone.trim(),
        topic:form.topic,
        orderNumber:form.orderNumber.trim(),
        message:form.message.trim(),
      });
      setSent(result?.message || 'Thanks for writing to us. Our team will reply within one business day.');
      setForm({name:'',email:'',phone:'',topic:'Order',orderNumber:'',message:''});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We could not send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <ShopHeader/>
    <main className={s.page}>
      <nav className={s.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><b>Contact us</b>
      </nav>

      <header className={s.hero}>
        <div className={s.heroCopy}>
          <span className={s.eyebrow}>Contact us</span>
          <h1>Tell us what happened. <em>We will fix it.</em></h1>
          <p>Send a message about an order, a payment, a delivery or your vendor account. Our support team reads every message and replies within one business day.</p>
        </div>
        <aside className={s.glance}>
          <h2>Before you write</h2>
          <dl>
            <div><dt>Order help</dt><dd>Keep your order number ready</dd></div>
            <div><dt>Damaged item</dt><dd>Add photos of the item and packaging</dd></div>
            <div><dt>Payment issue</dt><dd>Note the amount and the payment method</dd></div>
            <div><dt>Reply time</dt><dd>Within one business day</dd></div>
          </dl>
        </aside>
      </header>

      <div className={s.contactGrid}>
        <div>
          <div className={s.contactList}>
            <div className={s.contactItem}>
              <span><MailIcon/></span>
              <div>
                <small>Email</small>
                <b><a href={`mailto:${support.email}`}>{support.email}</a></b>
                <p>Best for order details, photos and documents.</p>
              </div>
            </div>
            {support.phone && <div className={s.contactItem}>
              <span><PhoneIcon/></span>
              <div>
                <small>Phone</small>
                <b><a href={`tel:${digits(support.phone)}`}>{support.phone}</a></b>
                {support.phone2 && <p>Second line: <a href={`tel:${digits(support.phone2)}`}>{support.phone2}</a></p>}
              </div>
            </div>}
            {support.whatsapp && <div className={s.contactItem}>
              <span><ChatIcon/></span>
              <div>
                <small>WhatsApp</small>
                <b><a href={waLink(support.whatsapp)} target="_blank" rel="noreferrer">{support.whatsapp}</a></b>
                <p>Send a photo of the item or the receipt.</p>
              </div>
            </div>}
          </div>
          <div className={s.hours} style={{marginTop:12}}>
            <ClockIcon/>
            <b>Support hours</b>
            <p>Monday to Saturday, 9:00 to 21:00 Pakistan time. Messages sent outside these hours are answered on the next working day.</p>
            <a href={`mailto:${support.email}`}>Email support →</a>
          </div>
        </div>

        {sent ? <div className={s.success}>
          <span aria-hidden="true">✓</span>
          <h2>Message sent</h2>
          <p>{sent}</p>
          <button type="button" onClick={()=>setSent('')}>Send another message</button>
        </div> : <form className={s.formCard} onSubmit={submit} noValidate>
          <h2>Send us a message</h2>
          <p>Fields marked with <i style={{fontStyle:'normal',color:'#ef4444'}}>*</i> are required.</p>
          {error && <p className={s.error} role="alert">{error}</p>}
          <div className={s.row}>
            <label className={s.field}>
              <span>Full name <i>*</i></span>
              <input value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" required/>
            </label>
            <label className={s.field}>
              <span>Email address <i>*</i></span>
              <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" required/>
            </label>
          </div>
          <div className={s.row}>
            <label className={s.field}>
              <span>Phone number <i style={{fontStyle:'normal',color:'#94a3b8',fontWeight:400}}>(optional)</i></span>
              <input value={form.phone} onChange={set('phone')} placeholder="03xx xxxxxxx" autoComplete="tel" inputMode="tel"/>
            </label>
            <label className={s.field}>
              <span>Topic <i>*</i></span>
              <select value={form.topic} onChange={set('topic')}>
                {topics.map(topic=><option key={topic} value={topic}>{topic}</option>)}
              </select>
            </label>
          </div>
          <label className={s.field}>
            <span>Order number <i style={{fontStyle:'normal',color:'#94a3b8',fontWeight:400}}>(optional)</i></span>
            <input value={form.orderNumber} onChange={set('orderNumber')} placeholder="barwaqt-000000"/>
            <small>Find it in your account under order history.</small>
          </label>
          <label className={s.field}>
            <span>Message <i>*</i></span>
            <textarea value={form.message} onChange={set('message')} placeholder="Tell us what happened, and what would help." maxLength={3000} required/>
            <small>{form.message.length}/3000 characters</small>
          </label>
          <button className={s.submit} type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
          <p className={s.consent}>We use your details only to answer this message. Read our <Link href="/privacy" style={{color:'#098a42',fontWeight:700}}>Privacy Policy</Link>.</p>
        </form>}
      </div>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>Answers without waiting</h2>
          <p>Many questions already have a written answer. Check these pages before you send a message.</p>
        </div>
        <div className={s.grid}>
          <article className={s.card}>
            <h3>Delivery and charges</h3>
            <p>Delivery areas, charges, timelines and what to do when a parcel is late.</p>
            <Link href="/shipping">Shipping &amp; Delivery →</Link>
          </article>
          <article className={s.card}>
            <h3>Returns and refunds</h3>
            <p>Return windows, item condition, and how refunds reach you.</p>
            <Link href="/returns">Return &amp; Refund Policy →</Link>
          </article>
          <article className={s.card}>
            <h3>Privacy and terms</h3>
            <p>How we use your details, and the rules that cover every order.</p>
            <Link href="/privacy">Read the Privacy Policy →</Link>
          </article>
        </div>
      </section>
    </main>
    <SiteFooter/>
  </>;
}

export default ContactPage;
