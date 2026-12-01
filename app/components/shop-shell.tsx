"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import DeliveryLocation from "./delivery-location";
import CategoryNavigation from "./category-navigation";
import { BrandLogo } from "./brand";
import { AuthButton } from "./auth-provider";
import { useShop } from "./shop-store";
import s from "../page.module.css";
function HeaderIcon({name}:{name:"cart"|"search"|"pin"}) {
 return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==="cart"?<><path d="M2 3h3l3 13h11l3-9H6"/><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/></>:name==="search"?<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>:<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>}</svg>;
}
export function ShopHeader() {
 const router=useRouter();
 const { cart } = useShop();
 const count = Object.values(cart).reduce((a,b)=>a+b,0);
 return <><header className={s.header}><Link href="/" className={s.logo} aria-label="Barwaqt home"><BrandLogo/></Link><DeliveryLocation/><form action="/" className={s.search} onSubmit={async e=>{e.preventDefault();const term=String(new FormData(e.currentTarget).get('q')||'').trim();try{if(term.length>=2&&term.length<=100)await fetch('/api/commerce/catalog/searches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({term}),signal:AbortSignal.timeout(2000)});}catch{}router.push('/?q='+encodeURIComponent(term));}}><button aria-label="Search"><HeaderIcon name="search"/></button><input type="search" name="q" aria-label="Search products" placeholder="What are you looking for?"/></form><AuthButton/><Link href="/wishlist" className={s.headerAction} aria-label="Wishlist">♡ <span>Wishlist</span></Link><Link href="/checkout" className={s.headerAction} aria-label={`Cart, ${count} items`}><HeaderIcon name="cart"/> <span>Cart</span>{count>0&&<b>{count}</b>}</Link></header><CategoryNavigation/></>;
}
