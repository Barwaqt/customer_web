import s from './home-skeleton.module.css';

// Grey, blurred placeholders that follow the real homepage layout, so the page
// paints at once and each block fills in as its data arrives.
function Line({width='100%',height=10}:{width?:string;height?:number}){
  return <span className={s.line} style={{width,height}}/>;
}
function Card(){return <div className={s.card}><div className={s.art}/><div className={s.body}><Line width="45%" height={8}/><Line/><Line width="72%"/><Line width="38%" height={14}/><div className={s.cta}/></div></div>;}
export function HomeSkeleton(){
  return <div className={s.home} role="status" aria-live="polite" aria-busy="true">
    <span className={s.srOnly}>Loading your storefront…</span>
    <section className={s.hero} aria-hidden="true"><div className={s.heroMain}/><div className={s.heroSide}/></section>
    <section className={s.strip} aria-hidden="true">{Array.from({length:12},(_,i)=><div className={s.tile} key={i}><span className={s.dot}/><Line width="60%" height={8}/></div>)}</section>
    <section className={s.section} aria-hidden="true"><div className={s.head}><Line width="230px" height={16}/><Line width="70px" height={10}/></div><div className={s.vendors}>{Array.from({length:6},(_,i)=><div className={s.vendor} key={i}><div className={s.vendorMedia}/><div className={s.vendorBody}><Line width="70%"/><Line width="90%" height={8}/></div></div>)}</div></section>
    {[0,1].map(row=><section className={s.section} key={row} aria-hidden="true"><div className={s.head}><Line width="190px" height={16}/><Line width="70px" height={10}/></div><div className={s.products}>{Array.from({length:6},(_,i)=><Card key={i}/>)}</div></section>)}
    <section className={s.section} aria-hidden="true"><div className={s.head}><Line width="170px" height={16}/></div><div className={s.brands}>{Array.from({length:6},(_,i)=><div className={s.brand} key={i}/>)}</div></section>
  </div>;
}
