'use client';
import {useEffect,useState,useCallback} from 'react';
export class ApiError extends Error {constructor(message:string,public status:number){super(message);}}
export async function api<T>(path:string,method='GET',body?:unknown,key?:string):Promise<T>{const r=await fetch('/api/commerce'+path,{method,headers:{'Content-Type':'application/json',...(key?{'Idempotency-Key':key}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),cache:'no-store'});if(r.status===204)return undefined as T;const j=await r.json();if(!r.ok)throw new ApiError(j.error?.message||'Request failed',r.status);return j.data;}
export function useApi<T>(path:string|null){
 const [version,setVersion]=useState(0);
 const key=String(path)+':'+version;
 const [result,setResult]=useState<{key:string;data?:T;error:string}>();
 const reload=useCallback(()=>setVersion(v=>v+1),[]);
 useEffect(()=>{let live=true;if(!path)return;api<T>(path).then(data=>{if(live)setResult({key,data,error:''});}).catch(e=>{if(live)setResult({key,error:e.message});});return()=>{live=false;};},[path,key]);
 return {data:result?.key===key?result.data:undefined,error:result?.key===key?result.error:'',loading:!!path&&result?.key!==key,reload};
}
export type Category={id:string;name:string;slug:string;image?:string|null;parentSlug?:string|null};
export type ProductVariant={id:string;name:string;priceMinor:number;compareAtPriceMinor?:number|null;stock:number;image?:string|null;options?:Record<string,string>};
export type Product={variants?:ProductVariant[];id:string;name:string;slug:string;description:string;priceMinor:number;compareAtPriceMinor?:number|null;discountPercent?:number|null;stock:number;active:boolean;images:string[];attributes:Record<string,string>;expressDelivery?:boolean;expressEtaMinutes?:number|null;standardDeliveryDays?:number;categoryId:string;brandId?:string|null;brand?:{id:string;name:string;slug:string;image?:string|null}|null;vendorId:string;category?:Category;vendor?:{id:string;name:string;slug?:string;logo?:string|null;city:string;zone:string};reviews?:{rating:number;comment:string;createdAt:string}[];rating?:number;reviewCount?:number;soldCount?:number};
export type Address={id:string;kind:string;firstName:string;lastName:string;phone:string;city:string;zone:string;street:string;building:string;apartment:string;directions:string};
export type Item={productId:string;variantId?:string|null;variantName?:string|null;name:string;quantity:number;unitPriceMinor:number;image?:string};
export type VendorOrder={id:string;status:string;vendorId:string;totalMinor:number;items:Item[];createdAt:string;deliveryOption?:string;deliveryEtaMinutes?:number|null;events:{status:string;createdAt:string;note?:string}[];order?:{address:Address};latitude?:number;longitude?:number};
export type Order={payment?:import("./central-payment").PlatformPayment|null;paymentMethod:string;deliveryOption?:string;deliveryEtaMinutes?:number|null;deliveryWindow?:{startsAt:string;endsAt:string}|null;id:string;totalMinor:number;createdAt:string;isWspan?:boolean;cancelledShipments?:number;vendorOrders:VendorOrder[]};
export type Notice={id:string;title:string;body:string;readAt:string|null};
export const money=(v:number)=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR'}).format(v/100);
