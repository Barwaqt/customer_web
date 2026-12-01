"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categoryHref } from "../categories";
import { useEffect, useRef, useState, useMemo } from "react";
import {useCatalog,type CatalogProduct,type CatalogVariant} from "./catalog-context";
import { useShop } from "./shop-store";
import { ShopHeader } from "./shop-shell";
import { SiteFooter } from "./home-sections";
import { useHomepage } from "./homepage-content";
import c from "../commerce.module.css";
import ProductSections from "./product-sections";
type Product = CatalogProduct;
export const formatMoney = (n: number) => n.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function ProductArt({src,alt,className,eager=false}:{src:string;alt:string;className?:string;eager?:boolean}){return <Image src={src||"/brand/logo.svg"} alt={alt} width={500} height={600} unoptimized loading={eager?"eager":"lazy"} className={className}/>}
export function Recommendations({products}:{products:Product[]}) {return <div className={c.recommendations}>{products.map(p=><Link href={`/product/${p.id}`} key={p.id} className={c.recommendation}><ProductArt src={p.image} alt={p.name}/><p>{p.name}</p><small className={c.green}>★ {p.rating}</small><strong>PKR {formatMoney(p.price)}</strong><span className={c.express}>express</span></Link>)}</div>}

function canonicalOptionKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed.toLowerCase() === 'color' || trimmed.toLowerCase() === 'colour') return 'Color';
  if (trimmed.toLowerCase() === 'size') return 'Size';
  return trimmed;
}
function extractVariantOptions(v: CatalogVariant): Record<string, string> {
  if (v.options && Object.keys(v.options).length > 0) {
    const saved: Record<string, string> = {};
    for (const [key, val] of Object.entries(v.options)) {
      if (val === undefined || val === null || String(val).trim() === '') continue;
      saved[canonicalOptionKey(key)] = String(val).trim();
    }
    if (Object.keys(saved).length > 0) return saved;
  }
  const res: Record<string, string> = {};
  const parts = v.name.split(/[\/;,]/).map((s: string) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const colonIdx = part.indexOf(':');
    if (colonIdx > 0) {
      const k = canonicalOptionKey(part.slice(0, colonIdx));
      const val = part.slice(colonIdx + 1).trim();
      if (k && val) res[k] = val;
    }
  }
  if (Object.keys(res).length > 0) return res;
  return { 'Option': v.name };
}

export default function ProductDetails({product}:{product:Product}) {
 const data=useCatalog();
 const homepage=useHomepage();
 const promos=homepage.document?.content.productPromos;
 const {cart,setCart,setCartItem,rows,saved,setSaved}=useShop();
 const router=useRouter();
 const zoom=useRef<HTMLDialogElement>(null);
 const coffee=(product.sourceId||product.id).startsWith("nescafe");
 const variants=product.variants||[];

 const optionDimensions=useMemo(()=>{
   const map=new Map<string,Set<string>>();
   for(const v of variants){
     const opts=extractVariantOptions(v);
     for(const [k,val] of Object.entries(opts)){
       if(!map.has(k)) map.set(k,new Set());
       map.get(k)!.add(val);
     }
   }
   const keys=Array.from(map.keys()).sort((a,b)=>{
     if(a.toLowerCase()==='color') return -1;
     if(b.toLowerCase()==='color') return 1;
     if(a.toLowerCase()==='size') return -1;
     if(b.toLowerCase()==='size') return 1;
     return a.localeCompare(b);
   });
   return keys.map(k=>({name:k,values:Array.from(map.get(k)!)}));
 },[variants]);

 const [selectedOptions,setSelectedOptions]=useState<Record<string,string>>(()=>variants[0]?extractVariantOptions(variants[0]):{});
 // Product data can arrive after the first render; reset the selection when the
 // set of variants changes instead of syncing it from an effect.
 const variantKey=variants.map(v=>v.id).join('|');
 const [optionsKey,setOptionsKey]=useState(variantKey);
 if(optionsKey!==variantKey){
   setOptionsKey(variantKey);
   setSelectedOptions(variants[0]?extractVariantOptions(variants[0]):{});
 }

 const variant=useMemo(()=>{
   if(!variants.length)return null;
   const match=variants.find(v=>{
     const opts=extractVariantOptions(v);
     return Object.entries(selectedOptions).every(([k,val])=>opts[k]===val);
   });
   if(match)return match;
   // Products can list only some option combinations. Fall back to the variant
   // sharing the most selected values so price and stock still come from a row
   // the vendor actually created instead of always the first one.
   let best=variants[0],bestScore=-1;
   for(const v of variants){
     const opts=extractVariantOptions(v);
     const score=Object.entries(selectedOptions).reduce((n,[k,val])=>n+(opts[k]===val?1:0),0);
     if(score>bestScore||(score===bestScore&&best.stock<1&&v.stock>0)){best=v;bestScore=score;}
   }
   return best;
 },[variants,selectedOptions]);

 const [activeImageOverride,setActiveImageOverride]=useState<string|null>(null);

 function findColorImage(col:string){
   const found=variants.find(v=>{
     const opts=extractVariantOptions(v);
     return opts.Color===col&&v.image;
   });
   return found?.image;
 }

 function isOptionAvailable(dimName:string,val:string){
   // Only grey out a value when no variant carrying it has stock. Requiring the
   // exact current combination hid valid sizes and colours on products that
   // list only some combinations.
   return variants.some(v=>extractVariantOptions(v)[dimName]===val&&v.stock>0);
 }

 function variantForOption(dimName:string,val:string){
   const candidates=variants.filter(v=>extractVariantOptions(v)[dimName]===val);
   const inStock=candidates.filter(v=>v.stock>0);
   const pool=inStock.length?inStock:candidates;
   let best=pool[0],bestScore=-1;
   for(const v of pool){
     const opts=extractVariantOptions(v);
     const score=Object.entries(selectedOptions).reduce((n,[k,other])=>n+(opts[k]===other?1:0),0);
     if(score>bestScore){best=v;bestScore=score;}
   }
   return best;
 }

 const unitPrice=variant?variant.priceMinor/100:product.price;
 const oldPrice=variant?(variant.compareAtPriceMinor?variant.compareAtPriceMinor/100:variant.priceMinor/100):product.old;
 const available=variant?variant.stock:product.stock;
 const [imageIndex,setImageIndex]=useState(0);
 const [delivery,setDelivery]=useState("express");
 const [quantity,setQuantity]=useState(1);
 const [message,setMessage]=useState("");
 const [bundle,setBundle]=useState<string[]>([product.id]);
 const drawer=useRef<HTMLDialogElement>(null);
 // Cached routes can hide a page without removing its native modal from the top layer.
 useEffect(() => {
  const element = drawer.current;
  const zoomElement=zoom.current;
  return () => {element?.close();zoomElement?.close();};
 }, []);
 const productGallery=product.images.length>1?product.images:coffee?[product.image,"/product/coffee-label.webp","/product/coffee-jar.webp"]:[product.image];
 // Vendor-attached variant photos belong in the gallery too, after the product
 // images and without duplicates.
 const gallery=Array.from(new Set([...productGallery,...variants.map(item=>item.image).filter((src):src is string=>!!src)]));
 const activeMainImage=activeImageOverride||variant?.image||gallery[imageIndex];
 const related=data.products.filter(p=>p.id!==product.id&&(coffee?p.group===6:p.group===product.group)).slice(0,6);
 const bundleProducts=[product,...related.slice(0,2)];
 const promotion=data.products.find(p=>p.sourceId==="klassno-coffee-mix");
 const selectedQuantity=()=>{const inCart=rows.find(row=>row.productId===product.id);return Math.min(99,(variant&&inCart&&inCart.variant?.id===variant.id?inCart.quantity:0)+quantity);};
 async function add(ids: string[] = [product.id]) {try{if(variant&&ids.includes(product.id)){await setCartItem(product.id,selectedQuantity(),variant.id);const others=ids.filter(id=>id!==product.id);if(others.length)await setCart(previous=>{const next={...previous};others.forEach(id=>next[id]=(next[id]||0)+1);return next;});}else await setCart(previous=>{const next={...previous};ids.forEach(id=>next[id]=(next[id]||0)+(id===product.id?quantity:1));return next;});drawer.current?.showModal();}catch(e){setMessage((e as Error).message);}}
 async function buyNow(){try{if(variant)await setCartItem(product.id,selectedQuantity(),variant.id);else await setCart(previous=>({...previous,[product.id]:Math.min(99,(previous[product.id]||0)+quantity)}));router.push("/checkout");}catch(e){setMessage((e as Error).message);}}
 function copyCoupon(){router.push('/checkout');}

 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const activeCategory=data.catalogCategories.find(c=>c.id===product.categoryId||c.slug===product.categoryId);
 const brandName=product.brandName||product.attributes?.brand;
 const brandHref=product.brandSlug?`/?brand=${encodeURIComponent(product.brandSlug)}`:product.brandName?`/?q=${encodeURIComponent(product.brandName)}`:activeCategory?`/category/${activeCategory.slug}`:categoryHref(coffee?"Grocery":"All products");
 const parentCat=activeCategory?.parent?data.catalogCategories.find(c=>c.slug===activeCategory.parent):null;
 return <><ShopHeader/><main className={c.productPage}><nav className={c.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span>{parentCat&&<><Link href={`/category/${parentCat.slug}`}>{parentCat.title}</Link><span>›</span></>}{activeCategory?<><Link href={`/category/${activeCategory.slug}`}>{activeCategory.title}</Link><span>›</span></>:<><Link href={categoryHref(coffee?"Grocery":"All products")}>{coffee?"Grocery":"Shop"}</Link><span>›</span></>}<span>{product.name}</span></nav>
 <div className={c.productGrid}><section className={c.gallery} aria-label="Product images"><div className={c.thumbnails}>{gallery.map((src,i)=><button key={src+i} className={activeMainImage===src?c.activeThumb:""} onClick={()=>{setActiveImageOverride(src);setImageIndex(i);}} aria-label={`View image ${i+1}`} aria-pressed={activeMainImage===src}><ProductArt src={src} alt=""/></button>)}</div><div className={c.mainImage}><button className={c.heart} aria-label={saved.includes(product.id)?"Remove from wishlist":"Save to wishlist"} aria-pressed={saved.includes(product.id)} onClick={()=>setSaved(previous=>previous.includes(product.id)?previous.filter(id=>id!==product.id):[...previous,product.id])}>{saved.includes(product.id)?"♥":"♡"}</button><ProductArt src={activeMainImage} alt={product.name} eager/><button className={c.zoomButton} onClick={()=>zoom.current?.showModal()}>⌕ View larger</button><span className={c.galleryBadge}>BARWAQT COLLECTION</span></div></section>
 <section className={c.productInfo}><Link className={c.brand} href={brandHref}>{coffee?"Nescafe":brandName||product.name.split(" ")[0]} ›</Link><h1>{coffee?"Gold Instant Coffee "+((product.sourceId||product.id).endsWith("190g")?"190grams":"47.5grams"):product.name}</h1><p className={c.vendorByline}>Sold by <Link className={c.vendorLink} href={`/vendors/${product.vendorSlug||product.vendorId}`}>{product.vendorName}</Link></p><button className={c.ratingLink} onClick={()=>{document.getElementById("product-reviews")?.scrollIntoView({behavior:"smooth"});}}>{product.rating} <span>★★★★★</span> <u>Ratings & reviews</u></button>
 {variants.length>0&&(optionDimensions.length===1&&optionDimensions[0].name==='Option'?(
   <div className={c.infoBlock}><p className={c.eyebrow}>CHOOSE A VARIANT</p><div className={c.sizes} style={{flexWrap:'wrap'}}>{variants.map(item=><button type="button" key={item.id} aria-pressed={item.id===variant?.id} disabled={item.stock<1} className={item.id===variant?.id?c.selectedSize:""} onClick={()=>{setSelectedOptions(extractVariantOptions(item));setQuantity(1);setActiveImageOverride(item.image||null);}}>{item.image&&<img src={item.image} alt="" style={{width:22,height:22,borderRadius:4,objectFit:'cover',marginRight:6,verticalAlign:'middle'}}/>}{item.name}{item.stock<1?" · out of stock":""}</button>)}</div></div>
 ):(
   optionDimensions.map((dim: { name: string; values: string[] })=>{
     const isColor=dim.name.toLowerCase()==='color';
     return (
       <div key={dim.name} className={c.infoBlock}>
         <p className={c.eyebrow}>{dim.name.toUpperCase()}: <strong style={{color:'#111',textTransform:'none'}}>{selectedOptions[dim.name]||'Select'}</strong></p>
         <div className={c.sizes} style={{flexWrap:'wrap'}}>
           {dim.values.map((val: string)=>{
             const isSelected=selectedOptions[dim.name]===val;
             const inStock=isOptionAvailable(dim.name,val);
             const colThumb=isColor?findColorImage(val):null;
             return (
               <button
                 type="button"
                 key={val}
                 aria-pressed={isSelected}
                 disabled={!inStock}
                 className={isSelected?c.selectedSize:""}
                 style={{display:'inline-flex',alignItems:'center',gap:6,cursor:inStock?'pointer':'not-allowed',opacity:inStock?1:0.55}}
                 onClick={()=>{
                   const next=variantForOption(dim.name,val);
                   if(next)setSelectedOptions(extractVariantOptions(next));
                   else setSelectedOptions(prev=>({...prev,[dim.name]:val}));
                   setQuantity(1);
                   setActiveImageOverride(colThumb||next?.image||null);
                 }}
               >
                 {colThumb&&<img src={colThumb} alt="" style={{width:24,height:24,borderRadius:4,objectFit:'cover'}}/>}
                 <span>{val}</span>
                 {!inStock&&<small style={{fontSize:10,marginLeft:2}}>· out of stock</small>}
               </button>
             );
           })}
         </div>
       </div>
     );
   })
 ))}

 <div className={c.pricePanel}><div className={c.priceRow}><p className={c.productPrice}>PKR {formatMoney(unitPrice)}</p>{oldPrice>unitPrice&&<><del>PKR {formatMoney(oldPrice)}</del><span>{Math.round((1-unitPrice/oldPrice)*100)}% OFF</span></>}</div><p className={c.small}>Delivery availability and basket total are confirmed at checkout.</p><div className={c.couponCard}><span>◇</span><div><b>Coupon: <strong>Apply at checkout</strong></b><p>Available offers are checked with your address</p></div><button onClick={copyCoupon}>VIEW CART</button></div><p role="status" className={c.small}>{message}</p></div>{coffee&&<p className={c.muted}>{(product.sourceId||product.id).endsWith("190g")?"190 g":"47.5 g"} · Rich aroma & smooth taste</p>}<details className={c.offer}><summary>✿ Best price with available offers</summary><p>Enter your promotion code at checkout to check available offers.</p></details><Link className={c.bestLink} href={activeCategory?`/category/${activeCategory.slug}`:categoryHref(coffee?"Grocery":"All products")}>✦ Explore other bestsellers in {activeCategory?.title||(coffee?"Instant Coffee":"this category")} ›</Link>
 <div className={c.infoBlock}><p className={c.eyebrow}>DELIVERY INFORMATION</p><label className={c.deliveryOption}><input type="radio" name="delivery" value="express" checked={delivery==="express"} onChange={()=>setDelivery("express")}/><span className={c.supermall}>supermall</span><span>Delivery <b>at checkout</b></span></label><span className={c.or}>or</span><label className={c.deliveryOption}><input type="radio" name="delivery" value="tomorrow" checked={delivery==="tomorrow"} onChange={()=>setDelivery("tomorrow")}/><span className={c.express}>express</span><span>Timing <b>confirmed by seller</b></span></label><p className={c.small}>Delivery availability is confirmed with your address at checkout.</p></div>
 {coffee&&<div className={c.infoBlock}><p className={c.eyebrow}>SIZE</p><div className={c.sizes}>{[["nescafe-gold-190g","190 grams"],["nescafe-gold-47g","47.5 grams"]].map(([id,label])=>{const p=data.products.find(item=>item.sourceId===id);return <Link key={id} href={`/product/${p?.slug||p?.id||product.slug||product.id}`} className={product.sourceId===id?c.selectedSize:""}>{label}</Link>;})}</div></div>}
 {promos?.enabled!==false&&<div className={c.promoImages}>{promos?promos.items.map((item,i)=><Link key={item.image+i} href={item.href} aria-label={item.alt}><ProductArt src={item.image} alt={item.alt}/></Link>):<><ProductArt src="/product/cashback.webp" alt="Welcome to Barwaqt — cashback promotion"/><ProductArt src="/product/grocery-banner.webp" alt="Discover fresh grocery favourites"/></>}</div>}

 </section><aside className={c.sellerColumn}><div className={c.sellerBox}><div className={c.purchasePrice}><small>{variant?variant.name:"Product price"}</small><strong>PKR {formatMoney(unitPrice)}</strong>{oldPrice>unitPrice&&<del style={{marginLeft:6,color:'#888',fontSize:'0.85em',textDecoration:'line-through'}}>PKR {formatMoney(oldPrice)}</del>}</div><div className={c.deliveryCard}><b>⌖ DELIVERY OPTIONS</b>{product.vendorExpressMinutes?<p>Express · within {product.vendorExpressMinutes%60===0?`${product.vendorExpressMinutes/60} hour${product.vendorExpressMinutes===60?'':'s'}`:`${product.vendorExpressMinutes} minutes`}</p>:null}<p>Standard · within {product.vendorStandardDays} day{product.vendorStandardDays===1?'':'s'}</p><span>Choose your option at checkout</span></div><div className={c.sellerTitle}>{product.vendorLogo?<Image src={product.vendorLogo} alt={`${product.vendorName} logo`} width={32} height={32} unoptimized style={{width:32,height:32,borderRadius:7,objectFit:'contain',background:'#fff',flex:'0 0 auto'}}/>:<span>ن</span>}<div>Sold by <Link className={c.vendorLink} href={`/vendors/${product.vendorSlug||product.vendorId}`}>{product.vendorName}</Link><p className={c.green}>Approved marketplace vendor</p></div></div><div className={c.sellerStat}>Availability <b>{available>0?"In stock":"Out of stock"}</b></div><div className={c.sellerStat}>Fulfilled by <b>Vendor</b></div><div className={c.trust}><p>◷ {coffee?"This item is not eligible for return":"Returns subject to seller policy"}</p><p>♧ Secure shopping</p></div><div className={c.quantityLabel}><b>Quantity</b><div className={c.quantityStepper}><button aria-label="Decrease quantity" disabled={quantity<=1} onClick={()=>setQuantity(q=>Math.max(1,q-1))}>−</button><output aria-label="Selected quantity">{quantity}</output><button aria-label="Increase quantity" disabled={quantity>=99} onClick={()=>setQuantity(q=>Math.min(99,q+1))}>+</button></div></div><button className={c.blueButton} disabled={available<quantity} onClick={()=>add()}>ADD TO CART</button><button className={c.buyNow} disabled={available<quantity} onClick={buyNow}>ϟ BUY NOW</button><Link className={c.viewCartLink} href="/checkout">View cart ({count}) →</Link></div><div className={c.sellerAd}><p>Your everyday choice!</p><Link href={`/product/${promotion?.slug||promotion?.id||product.slug||product.id}`}><ProductArt src="/product/coffee-mix.webp" alt="Klassno instant coffee"/><div>Klassno Coffee Mix 3 in 1{promotion&&<strong>PKR {formatMoney(promotion.price)}</strong>}<span className={c.express}>express</span></div></Link></div></aside></div>
 <section className={c.bundleSection}><p className={c.eyebrow}>FREQUENTLY BOUGHT TOGETHER</p><div className={c.bundle}>{bundleProducts.map(p=><label key={p.id}><input type="checkbox" checked={bundle.includes(p.id)} onChange={e=>setBundle(previous=>e.target.checked?[...previous,p.id]:previous.filter(id=>id!==p.id))}/><ProductArt src={p.image} alt={p.name}/><b>PKR {formatMoney(p.price*(p.id===product.id?quantity:1))}</b><p>{p.name}</p></label>)}</div><button className={c.outlineButton} disabled={!bundle.length} onClick={()=>add(bundle)}>BUY {bundle.length} TOGETHER FOR PKR {formatMoney(bundleProducts.reduce((sum,p)=>sum+(bundle.includes(p.id)?p.price*(p.id===product.id?quantity:1):0),0))}</button></section><ProductSections key={product.id} product={product}/><section className={c.related}><h2>You may also like</h2><Recommendations products={related}/></section></main><SiteFooter/>
 <dialog ref={zoom} className={c.imageZoom} aria-label="Product image preview"><button aria-label="Close image preview" onClick={()=>zoom.current?.close()}>×</button><ProductArt src={activeMainImage} alt={product.name}/></dialog>
 <dialog aria-label="Added to cart" ref={drawer} className={c.drawer} onClick={e=>{if(e.target===e.currentTarget)drawer.current?.close();}}><div className={c.dialogHeader}><h2>✓ Added to cart</h2><button aria-label="Close cart drawer" onClick={()=>drawer.current?.close()}>×</button></div><div className={c.addedProduct}><ProductArt src={variant?.image||product.image} alt={product.name}/><div><h3>{product.name}</h3>{variant&&<p>{variant.name}</p>}<p>PKR {formatMoney(unitPrice)}</p></div></div><h3>Complete your basket</h3><Recommendations products={related.slice(0,3)}/><div className={c.drawerActions}><Link href="/checkout" onNavigate={() => drawer.current?.close()} className={c.blueButton}>VIEW CART ({count})</Link><button className={c.outlineButton} onClick={()=>drawer.current?.close()}>CONTINUE SHOPPING</button></div></dialog></>;
}
