"use client";
import Link from "next/link";
import {AuthButton, useAccount} from "./auth-provider";
import s from "../page.module.css";

function Icon({name}:{name:"orders"|"heart"|"cart"}) {
 const paths={
  orders:<><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/></>,
  heart:<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>,
  cart:<><path d="M2 3h3l2.6 12.1A2 2 0 0 0 9.6 17h9.2a2 2 0 0 0 2-1.7L22 7H6"/><circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="20" r="1.4" fill="currentColor" stroke="none"/></>,
 };
 return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function HeaderActions({count,onCart}:{count:number;onCart?:()=>void}) {
 const account=useAccount();
 return <div className={s.headerActions}>
  <AuthButton/>
  {account.signedIn
   ? <Link href="/profile" className={s.headerAction} aria-label="Orders"><Icon name="orders"/><span className={s.actionLabel}>Orders</span></Link>
   : <button type="button" className={s.headerAction} onClick={account.open} aria-label="Orders, sign in to view"><Icon name="orders"/><span className={s.actionLabel}>Orders</span></button>}
  <Link href="/wishlist" className={s.headerAction} aria-label="Wishlist"><Icon name="heart"/><span className={s.actionLabel}>Wishlist</span></Link>
  {onCart
   ? <button type="button" className={s.cartButton} onClick={onCart} aria-label={`Cart, ${count} items`}><span className={s.cartIcon}><Icon name="cart"/>{count>0&&<b>{count}</b>}</span><span className={s.cartLabel}>CART</span></button>
   : <Link href="/checkout" className={s.cartButton} aria-label={`Cart, ${count} items`}><span className={s.cartIcon}><Icon name="cart"/>{count>0&&<b>{count}</b>}</span><span className={s.cartLabel}>CART</span></Link>}
 </div>;
}
