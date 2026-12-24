import Link from 'next/link';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import s from './info.module.css';

const BagIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>;
const StoreIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h16v9H4z"/><path d="M3 6h18l-1.5 4H4.5L3 6Z"/><path d="M9 19v-5h6v5"/></svg>;
const BikeIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-7h5l3 7M9 10V7h3"/></svg>;

const focus = [
  {icon:<BagIcon/>,title:'For customers',text:'One place for groceries, electronics, fashion and beauty. Clear prices, delivery options and order tracking, with support when something goes wrong.',href:'/category/all-products',label:'Browse the catalogue'},
  {icon:<StoreIcon/>,title:'For vendors',text:'Independent shops get a storefront, secure payments, delivery coordination and a dashboard for stock, orders and payouts.',href:'/contact',label:'Ask about selling'},
  {icon:<BikeIcon/>,title:'For riders',text:'Delivery partners pick up nearby orders, follow a clear route and see their earnings in one place.',href:'/contact',label:'Join as a rider'},
];

const steps = [
  {title:'Set your location',text:'Pick your area or drop a pin, and the marketplace shows what reaches you.'},
  {title:'Shop and compare',text:'Search products, compare vendors, and read reviews from real orders.'},
  {title:'Pay your way',text:'Use a card, a mobile wallet, or cash on delivery where it is available.'},
  {title:'Track to your door',text:'Follow every shipment from confirmation to delivery, down to the rider.'},
];

const promises = [
  'Prices and delivery charges are shown before you pay.',
  'Card and wallet details stay with the payment provider, not with us.',
  'Vendors are reviewed before they start selling.',
  'Returns, warranty claims and disputes follow written policies.',
  'Support answers every message within one business day.',
  'Your personal data is used only as our Privacy Policy describes.',
];

export function AboutPage() {
  return <>
    <ShopHeader/>
    <main className={s.page}>
      <nav className={s.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><b>About us</b>
      </nav>

      <header className={s.hero}>
        <div className={s.heroCopy}>
          <span className={s.eyebrow}>About Barwaqt</span>
          <h1>One marketplace for <em>everyday life</em> in Pakistan.</h1>
          <p>Barwaqt connects customers with independent vendors across the country. You shop in one place, pay the way you prefer, and follow the order from the vendor to your door.</p>
          <div className={s.heroActions}>
            <Link className={s.heroPrimary} href="/category/all-products">Start shopping</Link>
            <Link className={s.heroGhost} href="/contact">Contact our team</Link>
          </div>
        </div>
        <aside className={s.glance}>
          <h2>At a glance</h2>
          <dl>
            <div><dt>Model</dt><dd>Marketplace of independent vendors</dd></div>
            <div><dt>Delivery</dt><dd>Across Pakistan, by area</dd></div>
            <div><dt>Payments</dt><dd>Card, mobile wallet or cash</dd></div>
            <div><dt>Support</dt><dd>One team for buyers and sellers</dd></div>
          </dl>
        </aside>
      </header>

      <section className={s.section}>
        <div className={s.story}>
          <div>
            <div className={s.sectionHead}>
              <h2>Our story</h2>
            </div>
            <p>Barwaqt started with a simple problem. Good local shops were hard to find online, and customers had to visit several websites to compare a price or check delivery. We built one marketplace where those shops sit side by side.</p>
            <p>Today the marketplace brings together grocery, electronics, fashion, beauty and household sellers. Each vendor keeps its own catalogue and prices. Barwaqt provides the storefront, the payment flow, the delivery coordination and the support that holds the order together.</p>
            <p>We are a small team in Pakistan, and we work on the same three things every day: a storefront that is easy to use, fair terms for the vendors who sell here, and orders that arrive when we say they will.</p>
          </div>
          <aside className={s.storyFacts}>
            <h3>What we do</h3>
            <ul>
              <li><span aria-hidden="true">✓</span><span><b>Bring local shops online</b>Vendors list their products with their own prices and stock.</span></li>
              <li><span aria-hidden="true">✓</span><span><b>Coordinate delivery</b>Riders collect from the vendor and deliver to your address.</span></li>
              <li><span aria-hidden="true">✓</span><span><b>Keep payment safe</b>Payments run through licensed providers.</span></li>
              <li><span aria-hidden="true">✓</span><span><b>Settle problems</b>Returns, refunds and disputes follow written policies.</span></li>
            </ul>
          </aside>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>Who the marketplace serves</h2>
          <p>Three groups keep Barwaqt running. Each one gets its own tools and its own support.</p>
        </div>
        <div className={s.grid}>
          {focus.map(item=><article className={s.card} key={item.title}>
            <span className={s.cardIcon}>{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <Link href={item.href}>{item.label} →</Link>
          </article>)}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2>How an order works</h2>
          <p>Four steps, the same for every product on the marketplace.</p>
        </div>
        <div className={s.steps}>
          {steps.map(step=><article className={s.step} key={step.title}>
            <span aria-hidden="true"/>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>)}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.promise}>
          <h2>What we promise</h2>
          <p>These points are part of how the marketplace runs, not marketing lines. Where a policy applies, it is linked from the footer.</p>
          <ul>
            {promises.map(item=><li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className={s.cta}>
        <div>
          <h2>Ready to shop, sell or ride with us?</h2>
          <p>Browse the catalogue, apply to sell your products, or write to our team. We answer every message within one business day.</p>
        </div>
        <div className={s.ctaActions}>
          <Link className={s.heroPrimary} href="/category/all-products">Shop now</Link>
          <Link className={s.heroGhost} href="/contact">Contact us</Link>
        </div>
      </section>
    </main>
    <SiteFooter/>
  </>;
}

export default AboutPage;
