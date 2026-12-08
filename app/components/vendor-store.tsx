'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {useApi,money,type Product} from './commerce-client';
import {useShop} from './shop-store';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import {BrandLoader} from './brand-loader';
import {ErrorState} from './error-state';
import {Notfound} from './notfound';
import s from './vendor-store.module.css';

type StoreReview={rating:number;comment:string;createdAt:string;customer:string;product?:{name:string;slug:string}};
type StoreVendor={id:string;name:string;slug:string;logo?:string|null;coverImage?:string|null;description:string;businessType:string;city:string;zone:string;categories?:{id:string;name:string;slug:string}[];rating?:number;reviewCount?:number;ratingBreakdown?:Record<string,number>;reviews?:StoreReview[]};
type ProductPage={items:Product[];total:number;page:number;limit:number};

const icon=(paths:string)=>function StoreIcon({size=15}:{size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths.split('|').map((d,i)=><path key={i} d={d}/>)}</svg>;};
const ShieldIcon=icon('M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z');
const PinIcon=icon('M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0|M9 10h6M12 7v6');
const TruckIcon=icon('M2 6h12v10H2z|M14 9h4l4 4v3h-8|M5 20v-2M18 20v-2');
const StoreIcon=icon('M4 4h16l1 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z|M5 11v9h14v-9');
const SearchIcon=icon('M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16|M21 21l-4.3-4.3');

const stars=(value:number,size=13)=>{
 const rounded=Math.round(value);
 return <span className={s.stars} aria-label={`${value} out of 5`}>{[1,2,3,4,5].map(n=><span key={n} style={{fontSize:size,color:n<=rounded?'#f6a623':'#d7dee0'}}>★</span>)}</span>;
};
const timeAgo=(iso:string)=>{
 const diff=Date.now()-new Date(iso).getTime();
 const days=Math.floor(diff/86400000);
 if(days<1)return 'Today';
 if(days===1)return '1 day ago';
 if(days<30)return `${days} days ago`;
 const months=Math.round(days/30);
 return months<=1?'1 month ago':`${months} months ago`;
};
const deliveryLabel=(p:Product)=>{
 if(p.expressDelivery&&p.expressEtaMinutes)return `Get in ${p.expressEtaMinutes>=60?`${Math.floor(p.expressEtaMinutes/60)} HR ${p.expressEtaMinutes%60?`${p.expressEtaMinutes%60} Mins`:''}`.trim():`${p.expressEtaMinutes} Mins`}`;
 if(p.standardDeliveryDays)return `Get in ${p.standardDeliveryDays} ${p.standardDeliveryDays===1?'Day':'Days'}`;
 return '';
};

export default function VendorStore({id}:{id:string}){
 const store=useApi<StoreVendor>('/catalog/vendors/'+id);
 const shop=useShop();
 const [searchInput,setSearchInput]=useState('');
 const [search,setSearch]=useState('');
 const [sort,setSort]=useState('newest');
 const [categoryId,setCategoryId]=useState('');
 const [following,setFollowing]=useState(()=>typeof window!=='undefined'&&localStorage.getItem('barwaqt:follow:'+id)==='1');
 useEffect(()=>{const t=setTimeout(()=>setSearch(searchInput.trim()),350);return()=>clearTimeout(t);},[searchInput]);
 const vendor=store.data;
 const products=useApi<ProductPage>(vendor?'/catalog/products?limit=48&page=1&vendorId='+vendor.id+(search?'&search='+encodeURIComponent(search):'')+(sort?'&sort='+sort:'')+(categoryId?'&categoryId='+categoryId:''):null);
 if(store.loading)return <><ShopHeader/><BrandLoader label="Loading store…"/></>;
 if(store.error)return <><ShopHeader/><main className={s.page}><ErrorState variant="panel" message={store.error} onRetry={store.reload}/></main><SiteFooter/></>;
 if(!vendor)return <Notfound/>;
 const v=vendor;
 const items=products.data?.items||[];
 const total=products.data?.total||0;
 const rating=v.rating||0;
 const reviewCount=v.reviewCount||0;
 const breakdown=v.ratingBreakdown||{};
 const expressEta=items.find(p=>p.expressDelivery&&p.expressEtaMinutes)?.expressEtaMinutes;
 const follow=()=>{const next=!following;setFollowing(next);if(next)localStorage.setItem('barwaqt:follow:'+v.id,'1');else localStorage.removeItem('barwaqt:follow:'+v.id);};
 const primaryCategory=v.categories?.[0];
 const categories=[{id:'',name:'All Products'},...(v.categories||[])].filter((c,i,list)=>list.findIndex(x=>x.name===c.name)===i);
 const mapQuery=encodeURIComponent(`${v.zone}, ${v.city}, Pakistan`);
 return <>
 <ShopHeader/>
 <main className={s.page}>
  <nav className={s.breadcrumb} aria-label="Breadcrumb">
   <Link href="/">Home</Link><span>/</span><Link href="/vendors">Stores</Link>
   {primaryCategory&&<><span>/</span><Link href={'/category/'+primaryCategory.slug}>{primaryCategory.name}</Link></>}
   <span>/</span><b>{v.name}</b>
  </nav>

  <section className={s.hero}>
   {v.coverImage?<Image src={v.coverImage} unoptimized alt={`${v.name} cover`} width={1400} height={480} className={s.heroImage}/>:<div className={s.heroFallback}/>}
   {expressEta&&<span className={s.heroBadge}><TruckIcon size={13}/> {expressEta}-Min Express Delivery in {v.zone}</span>}
  </section>

  <section className={s.storeCard}>
   <span className={s.logo}>{v.logo?<Image src={v.logo} unoptimized alt={`${v.name} logo`} width={72} height={72}/>:<b>{v.name.slice(0,1).toUpperCase()}</b>}</span>
   <div className={s.storeInfo}>
    <div className={s.storeTitle}>
     <h1>{v.name}</h1>
     <span className={s.verified}>✓ Verified Store</span>
     <span className={s.typePill}>{v.businessType} Store</span>
    </div>
    <div className={s.storeMeta}>
     <b className={s.rating}>★ {rating.toFixed(1)}</b>
     <span>({reviewCount.toLocaleString()} Verified Reviews)</span>
     <span className={s.dot}>·</span>
     <span>{Math.round(rating/5*100)}% Positive</span>
     <a className={s.readReviews} href="#reviews">Read Reviews</a>
    </div>
   </div>
   <div className={s.storeActions}>
    <button type="button" className={s.follow} onClick={follow}>{following?'✓ Following Store':'+ Follow Store'}</button>
    <Link className={s.chat} href="/support"><StoreIcon size={14}/> Chat with Seller</Link>
   </div>
  </section>

  <div className={s.infoGrid}>
   <article className={s.infoCard}>
    <h3><ShieldIcon/> About the Store</h3>
    <p>{v.description||'This store has not added a description yet.'}</p>
    <div className={s.badges}>
     <span><ShieldIcon size={13}/> Verified Store</span>
     {expressEta&&<span><TruckIcon size={13}/> Express Dispatch</span>}
    </div>
   </article>
   <article className={s.infoCard}>
    <h3><PinIcon/> Location</h3>
    <p className={s.locationLine}>{v.zone}, {v.city}{expressEta?` · ${expressEta}-Min Express Delivery`:''}</p>
    <div className={s.map}><iframe title={`${v.name} location`} src={`https://maps.google.com/maps?q=${encodeURIComponent(`${v.zone}, ${v.city}`)}&z=13&output=embed`} loading="lazy"/><a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer" className={s.mapLink}>View on Map</a></div>
   </article>
   <article className={s.infoCard}>
    <h3><TruckIcon/> Delivery &amp; Contact</h3>
    <dl className={s.details}>
     <div><dt>Delivery area</dt><dd>{v.zone}, {v.city}</dd></div>
     <div><dt>Express delivery</dt><dd>{expressEta?`Get in ${expressEta} mins`:'Not available'}</dd></div>
     <div><dt>Standard delivery</dt><dd>{items.find(p=>p.standardDeliveryDays)?.standardDeliveryDays?`${items.find(p=>p.standardDeliveryDays)?.standardDeliveryDays} days`:'Confirmed at checkout'}</dd></div>
     <div><dt>Support</dt><dd><Link href="/support">Contact seller support</Link></dd></div>
    </dl>
   </article>
  </div>

  <section className={s.products}>
   <div className={s.productsHead}>
    <div><h2>Shop Products <span>({total.toLocaleString()} {total===1?'Item':'Items'})</span></h2><p>{v.description?`${v.name} · ${v.zone}, ${v.city}`:`Browse everything available from ${v.name}.`}</p></div>
    <div className={s.controls}>
     <label className={s.searchBox}><SearchIcon size={15}/><input aria-label="Search within store" placeholder="Search within store…" value={searchInput} onChange={e=>setSearchInput(e.target.value)}/></label>
     <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Sort: Featured</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="name">Name: A–Z</option></select>
    </div>
   </div>
   {categories.length>1&&<div className={s.chips}>{categories.map(c=><button key={c.id||'all'} type="button" className={categoryId===c.id?s.chipActive:s.chip} onClick={()=>setCategoryId(c.id)}>{c.name}</button>)}</div>}
   {products.loading?<BrandLoader label="Loading products…"/>:products.error?<ErrorState variant="panel" message={products.error} onRetry={products.reload}/>:<div className={s.grid}>{items.map(p=>{
    const discount=p.compareAtPriceMinor&&p.compareAtPriceMinor>p.priceMinor?p.discountPercent||Math.round((1-p.priceMinor/p.compareAtPriceMinor)*100):0;
    const saved=shop.saved.includes(p.id);
    const delivery=deliveryLabel(p);
    return <article key={p.id} className={s.card}>
     <div className={s.cardImage}>
      <Link href={'/product/'+(p.slug||p.id)}>{p.images?.[0]?<Image src={p.images[0]} unoptimized alt={p.name} width={320} height={320}/>:<span className={s.noImage}>No image</span>}</Link>
      {discount>0&&<span className={s.discount}>-{discount}%</span>}
      <button type="button" className={s.heart} aria-label={saved?'Remove from wishlist':'Save to wishlist'} disabled={shop.busy} onClick={()=>void shop.setSaved(list=>saved?list.filter(x=>x!==p.id):[...list,p.id])}>{saved?'♥':'♡'}</button>
     </div>
     <Link className={s.cardName} href={'/product/'+(p.slug||p.id)}>{p.name}</Link>
     <div className={s.cardPrice}>{money(p.priceMinor)}{p.compareAtPriceMinor&&p.compareAtPriceMinor>p.priceMinor&&<del>{money(p.compareAtPriceMinor)}</del>}</div>
     <div className={s.cardMeta}>{stars(p.rating||0)}<span>({p.reviewCount||0})</span></div>
     {delivery&&<span className={s.delivery}><TruckIcon size={12}/> {delivery}</span>}
    </article>;
   })}</div>}
   {!products.loading&&!products.error&&!items.length&&<p className={s.empty}>No products match this search yet.</p>}
  </section>

  <section className={s.reviews} id="reviews">
   <div className={s.reviewsHead}>
    <div><h2>Customer Ratings &amp; Reviews</h2><p>Verified feedback from Barwaqt shoppers.</p></div>
    <Link className={s.writeReview} href={v.reviews?.[0]?.product?.slug?'/product/'+v.reviews[0].product.slug:'/support'}>Write a Review</Link>
   </div>
   <div className={s.reviewBody}>
    <div className={s.summary}>
     <div className={s.summaryScore}><b>{rating.toFixed(1)}</b><span>/ 5.0</span></div>
     {stars(rating,17)}
     <p>Based on {reviewCount.toLocaleString()} verified reviews</p>
     <div className={s.bars}>{[5,4,3,2,1].map(n=>{const count=breakdown[String(n)]||breakdown[n]||0;const pct=reviewCount?Math.round(count/reviewCount*100):0;return <div key={n}><span>{n}</span><span className={s.bar}><i style={{width:`${pct}%`}}/></span><span>{pct}%</span></div>;})}</div>
    </div>
    <div className={s.reviewList}>
     {v.reviews?.length?v.reviews.slice(0,3).map((r,i)=><article key={i} className={s.reviewCard}>
      <div className={s.reviewTop}>{stars(r.rating)}<time>{timeAgo(r.createdAt)}</time></div>
      <p>{r.comment}</p>
      <footer><span className={s.avatar}>{(r.customer||'B').slice(0,1).toUpperCase()}</span><div><b>{r.customer||'Barwaqt shopper'}</b><small>Verified Buyer{r.product?.name?` · ${r.product.name}`:''}</small></div></footer>
     </article>):<p className={s.empty}>No reviews yet — this store is just getting started.</p>}
    </div>
   </div>
  </section>
 </main>
 <SiteFooter/>
 </>;
}
