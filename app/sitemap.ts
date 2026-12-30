import type { MetadataRoute } from 'next';
import { ADDRESS } from '@/lib/address';
import { PRIVACY_UPDATED } from '@/lib/site';

/** Every page of the site. Only the privacy policy has a date that someone keeps up to date. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: ADDRESS }, { url: `${ADDRESS}/privacy`, lastModified: PRIVACY_UPDATED }];
}
