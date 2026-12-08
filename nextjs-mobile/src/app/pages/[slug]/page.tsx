'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Phone, Mail, MapPin, Building2, FileText } from 'lucide-react';
import { CmsPage, SiteSettings } from '@/types';
import {
  fetchPageDetail,
  fetchSiteConfig,
  getCachedPageDetail,
  getCachedSiteConfig,
  resolveImageUrl
} from '@/lib/api';

export default function CmsStaticPage() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  const [page, setPage] = useState<CmsPage | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    const cachedPage = getCachedPageDetail(slug);
    if (cachedPage) {
      setPage(cachedPage);
      setLoading(false);
    } else {
      setLoading(true);
    }

    fetchPageDetail(slug, (fresh) => setPage(fresh))
      .then((res) => {
        if (res) setPage(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const cachedConfig = getCachedSiteConfig();
    if (cachedConfig?.settings) setSettings(cachedConfig.settings);
    fetchSiteConfig((fresh) => {
      if (fresh?.settings) setSettings(fresh.settings);
    })
      .then((res) => {
        if (res?.settings) setSettings(res.settings);
      })
      .catch(() => {});
  }, [slug]);

  if (loading && !page) {
    return (
      <div className="p-4 space-y-4 animate-pulse">
        <div className="h-8 w-32 bg-slate-200 rounded-xl" />
        <div className="h-44 bg-slate-200 rounded-3xl" />
        <div className="h-40 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="p-6 text-center space-y-3">
        <FileText className="w-10 h-10 text-slate-300 mx-auto" />
        <h1 className="text-lg font-black text-slate-900">Page Not Found</h1>
        <p className="text-xs text-slate-500">The requested information page could not be loaded.</p>
        <Link
          href="/"
          className="inline-block bg-brand text-white text-xs font-bold px-5 py-2.5 rounded-xl"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-8 animate-fade-in">
      {/* Top Back Bar */}
      <div className="px-4 pt-3 pb-2 flex items-center space-x-2.5">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 active:scale-90 transition shadow-xs"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Information</p>
          <h1 className="text-base font-black text-slate-900 truncate">{page.title}</h1>
        </div>
      </div>

      {/* Hero Image */}
      {page.image && (
        <div className="px-4 mt-2">
          <div className="rounded-3xl overflow-hidden h-44 bg-slate-100 shadow-card-soft">
            <img
              src={resolveImageUrl(page.image)}
              alt={page.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Rich HTML Content */}
      <div className="px-4 mt-4">
        <article className="bg-white rounded-3xl p-5 border border-slate-100 shadow-card-soft">
          <h2 className="text-xl font-black text-slate-900 mb-3">{page.title}</h2>
          {page.content ? (
            <div
              className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3 [&_h1]:text-base [&_h1]:font-black [&_h1]:text-slate-900 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:text-xs [&_h3]:font-bold [&_h3]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-brand [&_a]:underline [&_p]:mb-2"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          ) : (
            <p className="text-xs text-slate-500">No content available for this page yet.</p>
          )}
        </article>
      </div>

      {/* Company Info Card */}
      {settings && (
        <div className="px-4 mt-4">
          <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-card-soft space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Company Details
            </h3>
            {settings.site_phone && (
              <a
                href={`tel:${settings.site_phone}`}
                className="flex items-center space-x-2.5 text-xs font-semibold text-slate-800 hover:text-brand"
              >
                <Phone className="w-4 h-4 text-brand flex-shrink-0" />
                <span>{settings.site_phone}</span>
              </a>
            )}
            {settings.site_email && (
              <a
                href={`mailto:${settings.site_email}`}
                className="flex items-center space-x-2.5 text-xs font-semibold text-slate-800 hover:text-brand"
              >
                <Mail className="w-4 h-4 text-brand flex-shrink-0" />
                <span>{settings.site_email}</span>
              </a>
            )}
            {settings.site_address && (
              <div className="flex items-center space-x-2.5 text-xs text-slate-600">
                <MapPin className="w-4 h-4 text-brand flex-shrink-0" />
                <span>{settings.site_address}</span>
              </div>
            )}
            {settings.cvr_number && (
              <div className="flex items-center space-x-2.5 text-xs text-slate-500">
                <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>CVR: {settings.cvr_number}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
