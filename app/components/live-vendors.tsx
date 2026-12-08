'use client';
import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {useApi} from './commerce-client';
import {ShopHeader} from './shop-shell';
import {SiteFooter} from './home-sections';
import {BrandLoader} from './brand-loader';
import {ErrorState} from './error-state';
import VendorStore from './vendor-store';
type Vendor={id:string;name:string;slug?:string;description:string;logo?:string|null;city:string;zone:string};
export default function Vendors({id}:{id?:string}){
 if(id)return <VendorStore id={id}/>;
 return <VendorList/>;
}
function VendorList(){
 const [page,setPage]=useState(1);
 const [city,setCity]=useState('');
 const [search,setSearch]=useState('');
 const list=useApi<{items:Vendor[];total:number}>('/catalog/vendors?limit=20&page='+page+'&city='+encodeURIComponent(city)+'&search='+encodeURIComponent(search));
 return <><ShopHeader/><main className="live-page"><h1>Stores</h1><div className="live-filters"><input aria-label="Search stores" placeholder="Search stores" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/><input aria-label="Store city" placeholder="City" value={city} onChange={e=>{setCity(e.target.value);setPage(1);}}/></div>{list.loading?<BrandLoader label="Loading stores…"/>:list.error?<ErrorState variant="panel" message={list.error} onRetry={list.reload}/>:list.data?.items.map(v=><article className="live-panel" key={v.id}><div style={{display:'flex',alignItems:'center',gap:12}}>{v.logo&&<Image src={v.logo} alt={`${v.name} logo`} width={40} height={40} unoptimized style={{borderRadius:8,objectFit:'contain',background:'#fff',border:'1px solid #e4e5e9'}}/>}<Link href={'/vendors/'+(v.slug||v.id)}><h2>{v.name}</h2></Link></div><p>{v.description}</p><p>{v.city} · {v.zone}</p></article>)}{!list.loading&&!list.error&&!list.data?.items.length&&<p>No results.</p>}<div className="live-actions"><button disabled={page===1} onClick={()=>setPage(v=>v-1)}>Previous</button><span>Page {page}</span><button disabled={page*20>=(list.data?.total||0)} onClick={()=>setPage(v=>v+1)}>Next</button></div></main><SiteFooter/></>;
}
