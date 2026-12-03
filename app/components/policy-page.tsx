import Link from 'next/link';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import {policies, policyLabels, policyOrder, type PolicyKey} from '../lib/policies';
import s from './policy.module.css';

export function PolicyPage({page}:{page:PolicyKey}) {
  const doc = policies[page];
  return <>
    <ShopHeader/>
    <main className={s.page}>
      <nav className={s.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/privacy">Policies</Link><span aria-hidden="true">/</span><b>{doc.title}</b>
      </nav>
      <header className={s.hero}>
        <span className={s.eyebrow}>{doc.eyebrow}</span>
        <h1>{doc.title}</h1>
        <p>{doc.summary}</p>
        <small>Last updated: {doc.updated}</small>
      </header>
      <div className={s.layout}>
        <aside className={s.sidebar}>
          <h2>Policies</h2>
          <nav aria-label="Policy pages">
            {policyOrder.map(key=><Link key={key} href={`/${key}`} aria-current={key===page?'page':undefined}>{policyLabels[key]}</Link>)}
          </nav>
          <div className={s.help}>
            <b>Need help?</b>
            <p>Our support team can help with an order, return or claim.</p>
            <Link href="/contact">Contact us</Link>
          </div>
        </aside>
        <article className={s.article}>
          {doc.sections.map(section=><section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body?.map((text,i)=><p key={i}>{text}</p>)}
            {section.list&&<ul>{section.list.map(item=><li key={item}>{item}</li>)}</ul>}
          </section>)}
        </article>
      </div>
    </main>
    <SiteFooter/>
  </>;
}

export default PolicyPage;
