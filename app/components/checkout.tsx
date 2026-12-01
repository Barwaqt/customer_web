"use client";
import {useAccount} from "./auth-provider";
import Link from "next/link";
import { useRef, useState } from "react";
import {useCatalog,type CatalogProduct} from "./catalog-context";
import { useShop } from "./shop-store";
import { ShopHeader } from "./shop-shell";
import { SiteFooter } from "./home-sections";
import { ProductArt, Recommendations, formatMoney } from "./product-details";
import c from "../commerce.module.css";
import DeliveryFlow, { type Quote, type DeliveryActions } from "./delivery-flow";

export default function Checkout(){
 const data=useCatalog();
 const {cart:liveCart,setCart,setSaved,rows,reload,busy}=useShop();
 const [snapshot,setSnapshot]=useState<{products:CatalogProduct[];cart:Record<string,number>;images:Record<string,string>}|null>(null);
 const cart=snapshot?.cart||liveCart;
 const account=useAccount();
 const [quote,setQuote]=useState<Quote|null>(null);
 const flow=useRef<DeliveryActions>(null);
 const [ready,setReady]=useState(false);
 const [excluded,setExcluded]=useState<string[]>([]);
 const [notice,setNotice]=useState("");
 const [code,setCode]=useState("");
 const [coupon,setCoupon]=useState(false);
 const [couponMessage,setCouponMessage]=useState("");
 const [deliveryOpen,setDeliveryOpen]=useState(false);
 const [stage,setStage]=useState(0);
 const items=snapshot?.products||data.products.filter(p=>cart[p.id]>0);
 const chosen=items.filter(p=>!excluded.includes(p.id));
 const variantByProduct=Object.fromEntries(rows.map(r=>[r.productId,r.variant]));
 const priceFor=(p:CatalogProduct)=>variantByProduct[p.id]?variantByProduct[p.id]!.priceMinor/100:p.price;
 const imageFor=(p:CatalogProduct)=>snapshot?.images[p.id]||variantByProduct[p.id]?.image||p.image;
 const count=chosen.reduce((sum,p)=>sum+cart[p.id],0);
 const subtotal=chosen.reduce((sum,p)=>sum+priceFor(p)*cart[p.id],0);
 const discount=(quote?.discountMinor||0)/100;
 const service=(quote?.deliveryMinor||0)/100;
 const total=quote?quote.totalMinor/100:subtotal;
 async function saveItems(ids:string[]){try{await setSaved(previous=>Array.from(new Set([...previous,...ids])));setNotice("Items saved to your wishlist.");}catch(e){setNotice((e as Error).message);}}
 function removeSelected(){setCart(previous=>Object.fromEntries(Object.entries(previous).filter(([id])=>!chosen.some(p=>p.id===id))));}
 function openCheckout(){if(!account.signedIn){account.open();return;}if(!count||busy)return;setSnapshot({products:chosen,cart:{...cart},images:Object.fromEntries(chosen.map(p=>[p.id,imageFor(p)]))});setStage(1);setDeliveryOpen(true);window.scrollTo({top:0,behavior:"smooth"});}
 function closeDelivery(){setDeliveryOpen(false);setSnapshot(null);setStage(0);setQuote(null);void reload().catch(e=>setNotice(e.message));}
 function remove(id:string){setCart(previous=>{const next={...previous};delete next[id];return next;});}
 return <><ShopHeader/><main className={c.checkoutPage}><nav className={c.checkoutBreadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><span>{deliveryOpen?"Checkout":"Shopping cart"}</span></nav>{deliveryOpen&&<ol className={c.checkoutSteps} aria-label="Checkout progress">{["Address","Delivery","Payment","Review"].map((label,index)=><li key={label} aria-current={stage===index+1?"step":undefined} data-complete={stage>index+1}><span>{stage>index+1?"✓":index+1}</span><b>{label}</b></li>)}</ol>}<div className={c.savingsBanner}><b>Barwaqt <span>one</span></b><strong>Your favourite products, delivered</strong><span>Choose your delivery speed during checkout</span></div>{items.length===0?<section className={c.emptyCart}><span>♧</span><h1>Your cart is empty</h1><p>Find something you love and add it to your basket.</p><Link className={c.blueButton} href="/">Start shopping</Link></section>:<div className={c.checkoutGrid}><div>{deliveryOpen?<DeliveryFlow onPlaced={reload} couponCode={coupon?code.trim():""} onQuote={setQuote} ref={flow} onReadyChange={setReady} items={chosen.map(p=>({...p,image:imageFor(p),quantity:cart[p.id]}))} count={count} total={total} onClose={closeDelivery} onStageChange={setStage}/>:<><div className={c.cartSelection}><label><input type="checkbox" aria-label="Select all items" checked={chosen.length===items.length} onChange={e=>setExcluded(e.target.checked?[]:items.map(p=>p.id))}/>Select all ({items.length} items)</label><div><button disabled={!chosen.length} onClick={removeSelected}>♧ Delete selected</button><button disabled={!chosen.length} onClick={()=>saveItems(chosen.map(p=>p.id))}>♡ Save selected</button></div></div><section className={c.cartList} aria-label="Cart items"><div className={c.mallHeader}><span className={c.supermall}>BARWAQT EXPRESS</span></div>{items.map(p=><article className={c.cartProduct} key={p.id}><input className={c.cartCheckbox} type="checkbox" aria-label={`Select ${p.name}`} checked={!excluded.includes(p.id)} onChange={e=>setExcluded(previous=>e.target.checked?previous.filter(id=>id!==p.id):[...previous,p.id])}/><div className={c.cartImage}><Link href={`/product/${p.slug||p.id}`}><ProductArt src={imageFor(p)} alt={p.name}/></Link><div className={c.quantityControls}><button aria-label={`Decrease quantity of ${p.name}`} onClick={()=>setCart(previous=>({...previous,[p.id]:Math.max(0,previous[p.id]-1)}))}>−</button><span aria-label="Quantity">{cart[p.id]}</span><button disabled={cart[p.id]>=Math.min(99,p.stock)} aria-label={`Increase quantity of ${p.name}`} onClick={()=>setCart(previous=>({...previous,[p.id]:previous[p.id]+1}))}>+</button></div></div><div className={c.cartProductInfo}><div className={c.cartProductHeading}><Link href={`/product/${p.slug||p.id}`}>{p.name}</Link><b>PKR {formatMoney(priceFor(p)*cart[p.id])}</b><button className={c.removeButton} onClick={()=>remove(p.id)} aria-label={`Remove ${p.name}`}>×</button></div><p className={c.cartVariant}>{variantByProduct[p.id]?`Variant: ${variantByProduct[p.id]!.name}`:"Standard selection"}</p><p className={c.deliveryText}>ϟ Express delivery available</p><div className={c.cartOffers}><span>Shop with confidence</span><span>Great everyday value</span></div><button className={c.saveCartItem} onClick={()=>saveItems([p.id])}>♡ Save to wishlist</button><p className={c.cartMeta}>♧ Vendor delivery　 ◇ {p.group===6?"Non-returnable":"Seller return policy applies"}　 ▧ Sold by {p.vendorName}</p></div></article>)}<div className={c.cartNote}>◷ Choose Standard or Express delivery speed at checkout.</div><div className={c.cartNote}><span className={c.express}>one</span> More everyday value with Barwaqt.</div></section><section className={c.recommendBox}><h2>Recommended for you</h2><Recommendations products={data.products.filter(p=>!cart[p.id]&&[4,6].includes(p.group)).slice(0,5)}/></section></>}</div>
 <aside className={c.summaryColumn}><section className={c.summary}><h2>Order Summary <span>{count} items</span></h2>{deliveryOpen&&<div className={c.summaryItems}>{chosen.map(p=><div key={p.id}><ProductArt src={imageFor(p)} alt={p.name}/><div><b>{p.name}</b><small>{variantByProduct[p.id]?`${variantByProduct[p.id]!.name} · `:""}Qty: {cart[p.id]}</small></div><strong>PKR {formatMoney(priceFor(p)*cart[p.id])}</strong></div>)}</div>}<dl><div><dt>Subtotal</dt><dd>PKR {formatMoney(subtotal)}</dd></div><div><dt>Delivery fee</dt><dd>PKR {formatMoney(service)}</dd></div>{coupon&&<div><dt>Coupon discount</dt><dd className={c.green}>− PKR {formatMoney(discount)}</dd></div>}<div className={c.summaryTotal}><dt>Total</dt><dd>PKR {formatMoney(total)}</dd></div></dl></section>{!deliveryOpen&&<button className={c.checkoutButton} disabled={!count||busy} onClick={openCheckout}>PROCEED TO CHECKOUT ({count} items) →</button>}{deliveryOpen&&stage<5&&<button className={c.checkoutButton} disabled={!ready} onClick={()=>flow.current?.advance()}>{stage===1?"CONTINUE TO DELIVERY SPEED →":stage===2?"CONTINUE TO PAYMENT METHOD →":stage===3?"REVIEW ORDER →":"PLACE ORDER →"}</button>}<Link className={c.continueShopping} href="/">← Continue shopping</Link><section className={c.couponBox}><h2>Got a coupon?</h2><form onSubmit={e=>{e.preventDefault();setCoupon(!!code.trim());setQuote(null);setCouponMessage("Coupon will be checked with your delivery address.");}}><input disabled={stage===5} aria-label="Coupon code" placeholder="Coupon Code" value={code} onChange={e=>setCode(e.target.value)}/><button disabled={stage===5} type="submit">APPLY</button></form><p className={coupon?c.green:c.small} role="status">{couponMessage}</p><details><summary>⊕ View Available Offers</summary><p>Enter a valid promotion code. One coupon per basket.</p></details></section><section className={c.benefits}><h2>BARWAQT SHOPPING SUPPORT</h2><div className={c.benefitGrid}><div><strong>Delivery</strong><p>Calculated for your address</p></div><div><strong>Coupons</strong><p>Apply your promotion code</p></div><div><strong>Express</strong><p>Delivery options</p></div></div><p className={c.benefitFoot}>Your favourites, delivered your way.</p></section><p className={c.demoNote}>Final delivery charges and discounts are confirmed with your address.</p></aside></div>}{notice&&<div className={c.checkoutNotice} role="status">{notice}<Link href="/wishlist">View wishlist →</Link><button aria-label="Dismiss notice" onClick={()=>setNotice("")}>×</button></div>}</main><SiteFooter/>
</>;
}
