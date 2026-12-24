'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useApi } from './commerce-client';
import { ShopHeader } from './shop-shell';
import { SiteFooter } from './home-sections';
import { BrandLoader } from './brand-loader';
import { ErrorState } from './error-state';
import VendorStore from './vendor-store';
import s from './vendors.module.css';

type Vendor = {
  id: string;
  name: string;
  slug?: string;
  description: string;
  logo?: string | null;
  coverImage?: string | null;
  businessType?: string;
  city: string;
  zone: string;
  rating?: number;
  reviewCount?: number;
  productCount?: number;
};

const LIMIT = 20;
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </svg>
);
const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.4" />
  </svg>
);

export default function Vendors({ id }: { id?: string }) {
  if (id) return <VendorStore id={id} />;
  return <VendorList />;
}

function VendorCard({ vendor }: { vendor: Vendor }) {
  const href = '/vendors/' + (vendor.slug || vendor.id);
  const rating = vendor.rating && vendor.rating > 0 ? vendor.rating.toFixed(1) : null;
  return (
    <article className={s.card}>
      <div className={s.cover}>
        {vendor.coverImage ? (
          <Image src={vendor.coverImage} alt="" width={420} height={120} unoptimized />
        ) : (
          <span className={s.coverBlank} aria-hidden="true" />
        )}
      </div>
      <div className={s.body}>
        <div className={s.identity}>
          <span className={s.logo}>
            {vendor.logo ? (
              <Image src={vendor.logo} alt={`${vendor.name} logo`} width={52} height={52} unoptimized />
            ) : (
              <b aria-hidden="true">{vendor.name.slice(0, 1).toUpperCase()}</b>
            )}
          </span>
          <div className={s.names}>
            <h2>
              <Link href={href}>{vendor.name}</Link>
            </h2>
            {vendor.businessType && <span className={s.type}>{vendor.businessType}</span>}
          </div>
        </div>
        <p className={s.bio}>{vendor.description || 'An approved store on Barwaqt.'}</p>
        <div className={s.stats}>
          {rating ? (
            <span className={s.pill} aria-label={`Rated ${rating} out of 5 from ${vendor.reviewCount} reviews`}>
              <span className={s.stars}>★ {rating}</span> ({vendor.reviewCount})
            </span>
          ) : (
            <span className={s.pill}>
              <span className={s.newTag}>New store</span>
            </span>
          )}
          <span className={s.pill}>
            {vendor.productCount || 0} {(vendor.productCount || 0) === 1 ? 'product' : 'products'}
          </span>
          <span className={s.pill}>
            <PinIcon /> {[vendor.city, vendor.zone].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ') || 'Pakistan'}
          </span>
        </div>
        <Link className={s.visit} href={href}>
          Visit store →
        </Link>
      </div>
    </article>
  );
}

function VendorList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');
  const [town, setTown] = useState('');

  // Wait for a short pause in typing before asking the API, so one word is one
  // request instead of one request per letter.
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setTown(city.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [city]);

  const query =
    '/catalog/vendors?limit=' +
    LIMIT +
    '&page=' +
    page +
    '&city=' +
    encodeURIComponent(town) +
    '&search=' +
    encodeURIComponent(term);
  const list = useApi<{ items: Vendor[]; total: number }>(query);
  const data = list.data;
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / LIMIT));
  const filtered = Boolean(term || town);
  const first = total ? (page - 1) * LIMIT + 1 : 0;
  const lastShown = Math.min(page * LIMIT, total);
  const clear = () => {
    setSearch('');
    setCity('');
    setTerm('');
    setTown('');
    setPage(1);
  };

  return (
    <>
      <ShopHeader />
      <main className={s.page}>
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <b>Stores</b>
        </nav>
        <section className={s.hero}>
          <div className={s.heroCopy}>
            <span className={s.eyebrow}>Barwaqt stores</span>
            <h1>Shop from local stores you can trust</h1>
            <p>
              Every store here is checked and approved by Barwaqt. Search by name or city, then open a store to see
              its products, reviews and delivery area.
            </p>
          </div>
          <div className={s.heroStats}>
            <div>
              <b>{data ? total : '—'}</b>
              <span>Stores</span>
            </div>
            <div>
              <b>{town || term ? 'Filtered' : 'Approved'}</b>
              <span>Checked by Barwaqt</span>
            </div>
          </div>
        </section>

        <div className={s.controls}>
          <label className={s.searchBox}>
            <SearchIcon />
            <input
              aria-label="Search stores"
              placeholder="Search stores by name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className={s.cityBox}>
            <PinIcon />
            <input
              aria-label="Store city"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </label>
          {filtered && (
            <button type="button" className={s.clear} onClick={clear}>
              Clear filters
            </button>
          )}
          <p className={s.count} aria-live="polite">
            {data && total > 0 ? (
              <>
                Showing <b>{first}–{lastShown}</b> of <b>{total}</b> {(total === 1 ? 'store' : 'stores')}
              </>
            ) : filtered && data ? (
              'No store found'
            ) : (
              ''
            )}
          </p>
        </div>

        {list.loading && !data ? (
          <BrandLoader label="Loading stores…" />
        ) : list.error ? (
          <ErrorState variant="panel" message={list.error} onRetry={list.reload} />
        ) : items.length ? (
          <>
            <div className={s.grid}>
              {items.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} />
              ))}
            </div>
            {pages > 1 && (
              <div className={s.pager}>
                <button type="button" disabled={page === 1} onClick={() => setPage((v) => v - 1)}>
                  ← Previous
                </button>
                <span>
                  Page {page} of {pages}
                </span>
                <button type="button" disabled={page >= pages} onClick={() => setPage((v) => v + 1)}>
                  Next →
                </button>
              </div>
            )}
          </>
        ) : (
          <div className={s.empty}>
            <b>No store matches your search</b>
            <p>
              {filtered
                ? 'Try a different name or city, or clear the filters to see every store.'
                : 'Approved stores will appear here as soon as they join Barwaqt.'}
            </p>
            {filtered && (
              <button type="button" onClick={clear}>
                Clear filters
              </button>
            )}
          </div>
        )}

        <section className={s.sell}>
          <div>
            <h2>Want to sell on Barwaqt?</h2>
            <p>Add your shop, list your products and reach customers in your city.</p>
          </div>
          <Link href="/contact">Talk to our team</Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
