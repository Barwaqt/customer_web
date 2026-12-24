'use client';
import Link from 'next/link';
import {useState} from 'react';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import {api, useApi} from './commerce-client';
import s from './info.module.css';

type Job = {id:string;title:string;department:string;city:string;employmentType:string;description:string;requirements:string;createdAt:string};

const lines = (value:string) => value.split('\n').map(line=>line.replace(/^[-•*]\s*/,'').trim()).filter(Boolean);

const BagIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
const PaperclipIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5 12.5 20a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/></svg>;

const fileToBase64 = (file:File) => new Promise<string>((resolve,reject)=>{
  const reader = new FileReader();
  reader.onload = () => {
    const result = String(reader.result || '');
    resolve(result.slice(result.indexOf(',')+1));
  };
  reader.onerror = () => reject(new Error('We could not read the file. Please try again.'));
  reader.readAsDataURL(file);
});

const maxCvBytes = 5 * 1024 * 1024;

export function CareersPage() {
  const {data:jobs,error:jobsError,loading} = useApi<Job[]>('/careers');
  const [form,setForm] = useState({jobId:'',fullName:'',email:'',phone:''});
  const [cv,setCv] = useState<File|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [sent,setSent] = useState('');
  const [fileKey,setFileKey] = useState(0);

  const open = jobs || [];
  const selected = open.find(job=>job.id===form.jobId);

  const set = (field:keyof typeof form) => (event:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>) =>
    setForm(current=>({...current,[field]:event.target.value}));

  function chooseFile(event:React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;
    setError('');
    if (!file) return setCv(null);
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setCv(null);
      setFileKey(key=>key+1);
      return setError('Attach your CV as a PDF file.');
    }
    if (file.size > maxCvBytes) {
      setCv(null);
      setFileKey(key=>key+1);
      return setError('Your CV must be 5 MB or smaller.');
    }
    setCv(file);
  }

  function applyFor(job:Job) {
    setForm(current=>({...current,jobId:job.id}));
    setError('');
    setSent('');
    document.getElementById('apply')?.scrollIntoView({behavior:'smooth',block:'start'});
  }

  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (form.fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (!/^[+0-9][0-9 ()-]{6,19}$/.test(form.phone.trim())) return setError('Please enter a phone number we can call.');
    if (!cv) return setError('Attach your CV as a PDF file.');
    setBusy(true);
    try {
      const result = await api<{message:string}>('/careers/apply','POST',{
        ...(form.jobId?{jobId:form.jobId}:{}),
        fullName:form.fullName.trim(),
        email:form.email.trim(),
        phone:form.phone.trim(),
        cv:{filename:cv.name,data:await fileToBase64(cv)},
      });
      setSent(result?.message || 'Thank you. We received your application.');
      setForm({jobId:'',fullName:'',email:'',phone:''});
      setCv(null);
      setFileKey(key=>key+1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We could not send your application. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <ShopHeader/>
    <main className={s.page}>
      <nav className={s.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/about">About us</Link><span aria-hidden="true">/</span><b>Careers</b>
      </nav>

      <header className={s.hero}>
        <div className={s.heroCopy}>
          <span className={s.eyebrow}>Careers</span>
          <h1>Help us move Pakistan. <em>Join the team.</em></h1>
          <p>We hire people who solve problems fast and care about the details. Look at the open roles below. If your profile fits, send your CV and we will call you.</p>
          <div className={s.heroActions}>
            <a className={s.heroPrimary} href="#open-roles">See open roles</a>
            <a className={s.heroGhost} href="#apply">Send your CV</a>
          </div>
        </div>
        <aside className={s.glance}>
          <h2>How we hire</h2>
          <dl>
            <div><dt>Step 1</dt><dd>Send your CV for a role</dd></div>
            <div><dt>Step 2</dt><dd>A short call with our team</dd></div>
            <div><dt>Step 3</dt><dd>Meet the team you will join</dd></div>
            <div><dt>Step 4</dt><dd>Offer and start date</dd></div>
          </dl>
        </aside>
      </header>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>Why work at Barwaqt</h2>
          <p>We are a young marketplace with a simple goal: make online shopping in Pakistan quick and easy.</p>
        </div>
        <div className={s.grid}>
          <article className={s.card}>
            <span className={s.cardIcon}><BagIcon/></span>
            <h3>Work that ships</h3>
            <p>Your work goes live fast. You see the result on the storefront the same week.</p>
          </article>
          <article className={s.card}>
            <span className={s.cardIcon}><BagIcon/></span>
            <h3>Own your area</h3>
            <p>We give you a clear goal and the room to decide how to reach it.</p>
          </article>
          <article className={s.card}>
            <span className={s.cardIcon}><BagIcon/></span>
            <h3>Learn from the team</h3>
            <p>You work with people who know delivery, payments, vendors and support.</p>
          </article>
        </div>
      </section>

      <section className={s.section} id="open-roles">
        <div className={s.sectionHead}>
          <h2>Open roles</h2>
          <p>Every role below is open now. Open a role to read the full details.</p>
        </div>
        {loading && <p style={{fontSize:12.5,color:'#64748b'}}>Loading open roles…</p>}
        {jobsError && <p className={s.error} role="alert">{jobsError}</p>}
        {!loading && !jobsError && !open.length && <div className={s.empty}>
          <b>No open roles right now</b>
          <p>We still read every CV. Use the form below to send a general application and we will keep your details for the next opening.</p>
        </div>}
        {!!open.length && <div className={s.jobs}>
          {open.map(job=><article className={s.job} key={job.id}>
            <div className={s.jobTop}>
              <div>
                <h3>{job.title}</h3>
                <div className={s.jobTags}>
                  {job.department && <span>{job.department}</span>}
                  {job.city && <span>{job.city}</span>}
                  {job.employmentType && <span>{job.employmentType}</span>}
                  <span className={s.openTag}>Open</span>
                </div>
              </div>
              <button type="button" onClick={()=>applyFor(job)}>Apply for this role</button>
            </div>
            {(job.description || job.requirements) && <details>
              <summary>Read the role details</summary>
              <div className={s.jobBody}>
                {job.description && <div><h4>About the role</h4><p>{job.description}</p></div>}
                {job.requirements && <div><h4>What you need</h4>
                  {lines(job.requirements).length > 1
                    ? <ul>{lines(job.requirements).map(line=><li key={line}>{line}</li>)}</ul>
                    : <p>{job.requirements}</p>}
                </div>}
              </div>
            </details>}
          </article>)}
        </div>}
      </section>

      <section className={s.section} id="apply">
        {sent ? <div className={s.success}>
          <span aria-hidden="true">✓</span>
          <h2>Application sent</h2>
          <p>{sent}</p>
          <button type="button" onClick={()=>setSent('')}>Send another application</button>
        </div> : <form className={s.formCard} onSubmit={submit} noValidate>
          <h2>Send your application</h2>
          <p>Attach your CV as a PDF. Fields marked with <i style={{fontStyle:'normal',color:'#ef4444'}}>*</i> are required.</p>
          {error && <p className={s.error} role="alert">{error}</p>}
          <label className={s.field}>
            <span>Role <i style={{fontStyle:'normal',color:'#94a3b8',fontWeight:400}}>(optional)</i></span>
            <select value={form.jobId} onChange={set('jobId')}>
              <option value="">General application</option>
              {open.map(job=><option key={job.id} value={job.id}>{job.title}{job.city?` — ${job.city}`:''}</option>)}
            </select>
            {selected && <small>You are applying for {selected.title}.</small>}
          </label>
          <div className={s.row}>
            <label className={s.field}>
              <span>Full name <i>*</i></span>
              <input value={form.fullName} onChange={set('fullName')} placeholder="Your full name" autoComplete="name" required/>
            </label>
            <label className={s.field}>
              <span>Email address <i>*</i></span>
              <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" required/>
            </label>
          </div>
          <label className={s.field}>
            <span>Phone number <i>*</i></span>
            <input value={form.phone} onChange={set('phone')} placeholder="03xx xxxxxxx" autoComplete="tel" inputMode="tel" required/>
            <small>Use a number we can call on working days.</small>
          </label>
          <div className={s.cvNote}>
            <PaperclipIcon/>
            <p>Attach one PDF file, 5 MB or smaller. The file goes to our hiring team with your details.</p>
          </div>
          <label className={s.field}>
            <span>CV file (PDF) <i>*</i></span>
            <input key={fileKey} type="file" accept="application/pdf,.pdf" onChange={chooseFile} required/>
            {cv && <span className={s.fileName}>{cv.name} · {(cv.size/1024/1024).toFixed(1)} MB</span>}
          </label>
          <button className={s.submit} type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send application'}</button>
          <p className={s.consent}>We use your details only to review this application. Read our <Link href="/privacy" style={{color:'#098a42',fontWeight:700}}>Privacy Policy</Link>.</p>
        </form>}
      </section>

      <section className={s.cta}>
        <div>
          <h2>No role for you today?</h2>
          <p>Send a general application with your CV. We keep it for the next opening in operations, support, technology or marketing.</p>
        </div>
        <div className={s.ctaActions}>
          <a className={s.heroPrimary} href="#apply">Send your CV</a>
          <Link className={s.heroGhost} href="/contact">Talk to support</Link>
        </div>
      </section>
    </main>
    <SiteFooter/>
  </>;
}

export default CareersPage;
