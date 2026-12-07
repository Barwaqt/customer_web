"use client";
import Link from "next/link";
import DeliveryLocation from "./delivery-location";
import CategoryNavigation from "./category-navigation";
import { BrandLogo } from "./brand";
import { HeaderActions } from "./header-actions";
import { useShop } from "./shop-store";
import { HeaderSearch } from "./search-suggestions";
import s from "../page.module.css";
export function ShopHeader() {
 const { cart } = useShop();
 const count = Object.values(cart).reduce((a,b)=>a+b,0);
 return <><header className={s.header}><Link href="/" className={s.logo} aria-label="Barwaqt home"><BrandLogo/></Link><DeliveryLocation/><HeaderSearch/><HeaderActions count={count}/></header><CategoryNavigation/></>;
}
