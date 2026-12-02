"use client";

import Image from "next/image";
import { HomeSections, SiteFooter } from "./components/home-sections";
import Link from "next/link";
import CategoryNavigation from "./components/category-navigation";
import { BrandLogo } from "./components/brand";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "./components/shop-store";
import {useCatalog,type CatalogProduct} from "./components/catalog-context";
import {useHomepage} from "./components/homepage-content";
import { BrandLoader } from "./components/brand-loader";
import { ErrorState } from "./components/error-state";
import { HeaderActions } from "./components/header-actions";
import DeliveryLocation from "./components/delivery-location";
import s from "./page.module.css";

type Product = CatalogProduct;
const money = (n: number) => n.toLocaleString("en-AE");
function formatEta(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} Mins`;
  return rest ? `${hours} HR ${rest} Mins` : `${hours} HR`;
}
function Art({ src, alt, className, eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  if (!src?.trim()) return null;
  return <Image src={src.trim()} alt={alt} width={600} height={400} className={className} loading={eager ? "eager" : "lazy"} unoptimized />;
}
function Icon({ name }: { name: "search" | "cart" | "heart" | "user" | "pin" }) {
  const paths = { search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>, cart: <><path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/></>, heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>, user: <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="9" r="3"/><path d="M5 19c1-6 13-6 14 0"/></>, pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></> };
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
const subscribeToLocation = (listener: () => void) => { window.addEventListener("popstate", listener); return () => window.removeEventListener("popstate", listener); };
const getLocation = () => { const params = new URLSearchParams(window.location.search); return JSON.stringify([params.get("q") || "", params.get("brand") || ""]); };
export default function Home() {
  const [query, brand] = JSON.parse(useSyncExternalStore(subscribeToLocation, getLocation, () => '["",""]')) as [string, string];
  return <Storefront key={query + "|" + brand} initialQuery={query} initialBrand={brand}/>;
}
function Storefront({ initialQuery, initialBrand }: { initialQuery: string; initialBrand: string }) {
 const data=useCatalog();
 // The storefront needs both the catalog and the homepage document; gate on them together so
 // the page shows a single loader instead of one per data source.
 const homepage=useHomepage();
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [brand, setBrand] = useState(initialBrand);
  const { cart, setCart, saved, setSaved } = useShop();
  const router = useRouter();
  const [panel, setPanel] = useState<"cart" | "wishlist">("cart");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
 // Cached routes can hide a page without removing its native modal from the top layer.
 useEffect(() => {
  const element = dialog.current;
  return () => element?.close();
 }, []);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = data.products.reduce((a, p) => a + p.price * (cart[p.id] || 0), 0);
  async function add(p: Product) { try{await setCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 })); setNotice(`${p.name} added to cart`);}catch(e){setNotice((e as Error).message);} }
  function openPanel(p: typeof panel) { setPanel(p); dialog.current?.showModal(); }
  function toggleSave(p: Product) { setSaved(c => c.includes(p.id) ? c.filter(id => id !== p.id) : [...c, p.id]); }
  function search(value: string) { const term=value.trim();if(term.length>=2&&term.length<=100)void fetch('/api/commerce/catalog/searches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({term})}).catch(()=>{}); setQuery(value.trim()); setInput(value); requestAnimationFrame(() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })); }
  function returnHome() {
    setQuery("");
    setInput("");
    setBrand("");
    router.replace("/", { scroll: false });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function card(p: Product, variant?: "flash") {
    // Flash cards promise the fastest available delivery instead of a plain add
    // button, using the vendor's express ETA when the product offers one.
    const eta = p.vendorExpressMinutes ? formatEta(p.vendorExpressMinutes) : "";
    const cta = variant === "flash" && eta ? `Get in ${eta}` : "Add to cart";
    return <article className={`${s.product} ${variant === "flash" ? s.flashProduct : ""}`} key={p.id}>
      <div className={s.productArt}>{p.old>p.price&&<span className={s.best}>{variant === "flash" ? `-${Math.round((1-p.price/p.old)*100)}%` : `${Math.round((1-p.price/p.old)*100)}% OFF`}</span>}<button className={`${s.save} ${saved.includes(p.id) ? s.saved : ""}`} aria-label={`${saved.includes(p.id) ? "Remove" : "Save"} ${p.name}`} aria-pressed={saved.includes(p.id)} onClick={() => toggleSave(p)}><Icon name="heart"/></button><button className={s.imageButton} onClick={() => router.push(`/product/${p.slug||p.id}`)} aria-label={`View ${p.name}`}><Art src={p.image} alt={p.name}/></button></div>
      <div className={s.productBody}>{(variant === "flash" ? p.vendorName : p.brandName)&&<span className={s.cardBrand}>{variant === "flash" ? p.vendorName : p.brandName}</span>}<button className={s.productName} onClick={() => router.push(`/product/${p.slug||p.id}`)}>{p.name}</button><p className={s.rating}>★ <b>{p.rating > 0 ? p.rating.toFixed(1) : "New"}</b>{p.rating > 0 && p.reviewCount > 0 && <small>({p.reviewCount})</small>}</p><p className={s.price}><small>PKR</small> {money(p.price)} {p.old>p.price&&<><del>{money(p.old)}</del>{variant !== "flash" && <span>{Math.round((1-p.price/p.old)*100)}%</span>}</>}</p><button className={`${s.cartCta} ${variant === "flash" ? s.flashCta : ""}`} disabled={p.stock<1||(cart[p.id]||0)>=Math.min(99,p.stock)} onClick={()=>add(p)} aria-label={`Add ${p.name} to cart`}>{variant === "flash" ? <>ϟ {cta}</> : <>ϟ Add to cart</>}</button></div>
    </article>;
  }
  const matching = data.products.filter(p => `${p.name} ${p.section} ${p.brandName || ""}`.toLowerCase().includes(query.toLowerCase()));
  const brandProducts = brand ? data.products.filter(p => p.brandSlug === brand) : [];
  const brandName = data.brands.find(b => b.slug === brand)?.name || brandProducts[0]?.brandName || brand;
  const shown = query ? matching : brandProducts;
  // Only a missing homepage document blocks the page. A failed background refresh keeps the
  // published content on screen and surfaces the inline notice inside HomeSections.
  const blockingError = (data.error || (!homepage.document && homepage.error)) ? (data.error || homepage.error) : "";
  const homeLoading = (data.loading || !homepage.document) && !blockingError;
  return <>
    <a className={s.skip} href="#main">Skip to content</a>
    <header className={s.header}><Link className={s.logo} href="/" aria-label="Barwaqt home" onClick={()=>{setQuery("");setInput("");setBrand("");window.scrollTo({top:0,behavior:"auto"});}}><BrandLogo/></Link><DeliveryLocation/><form className={s.search} onSubmit={e => { e.preventDefault(); search(input); }}><input type="search" aria-label="Search products" placeholder="What are you looking for?" value={input} onChange={e => setInput(e.target.value)}/><button type="submit" aria-label="Search"><Icon name="search"/></button></form><HeaderActions count={count} onCart={() => openPanel("cart")}/></header>
    <CategoryNavigation/>
    <main id="main" className={s.main}>
{query||brand?<section className={s.section} id="products"><div className={s.sectionHeading}><h1>{query?<>Results for “{query}”</>:<>{brandName} products</>} <small>({shown.length})</small></h1><button type="button" onClick={returnHome}>← Back to homepage</button></div>{shown.length?<div className={s.results}>{shown.map(p=>card(p))}</div>:<div className={s.empty}><h2>No products found</h2><p>Try another product, brand or category.</p></div>}</section>:<>{homeLoading?<BrandLoader label="Loading your storefront…"/>:blockingError?<ErrorState message={blockingError} onRetry={()=>{data.reload();homepage.reload();}}/>:<HomeSections card={card}/>}</>}
    </main><SiteFooter/>
    <div className={s.notice} role="status">{notice && <><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></>}</div>
    <dialog ref={dialog} className={s.dialog} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}><div className={s.dialogHeading}><h2>{panel === "cart" ? `Your cart (${count})` : panel === "wishlist" ? "Your wishlist" : "Product details"}</h2><button onClick={() => dialog.current?.close()} aria-label="Close dialog">×</button></div>
      {<>{data.products.filter(p => panel === "cart" ? cart[p.id] > 0 : saved.includes(p.id)).map(p => <div className={s.cartItem} key={p.id}><Art src={p.image} alt={p.name}/><div><h3>{p.name}</h3><b>PKR {money(p.price)}</b>{panel === "cart" ? <div className={s.quantity}><button aria-label={`Decrease quantity of ${p.name}`} onClick={() => setCart(c => ({ ...c, [p.id]: Math.max(0, c[p.id] - 1) }))}>−</button><span>{cart[p.id]}</span><button aria-label={`Increase quantity of ${p.name}`} onClick={() => add(p)}>+</button></div> : <div className={s.quantity}><button onClick={() => add(p)}>Add to cart</button><button onClick={() => toggleSave(p)}>Remove</button></div>}</div></div>)}{(panel === "cart" ? count === 0 : saved.length === 0) && <div className={s.empty}><Icon name={panel === "cart" ? "cart" : "heart"}/><h3>{panel === "cart" ? "Your cart is empty" : "Save something you love"}</h3><p>{panel === "cart" ? "Explore the deals and add your favourites." : "Tap the heart on any product to save it here."}</p></div>}{panel === "cart" && count > 0 && <div className={s.total}><b>Subtotal</b><strong>PKR {money(total)}</strong><Link href="/checkout" onNavigate={() => dialog.current?.close()} className={s.primary}>VIEW CART &amp; CHECKOUT</Link></div>}</>}
    </dialog>
  </>;
}
