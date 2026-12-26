'use client';

import { isCalm } from '@/lib/motion';
import { DOWNLOAD } from '@/lib/site';

/**
 * Downloads the app. macOS stops it the first time, so this also goes to the steps that explain
 * what to do. The address stays as it is, because changing it could cancel the download.
 */
export function DownloadButton() {
  const showSteps = () => {
    const steps = document.getElementById('install');
    setTimeout(() => steps?.scrollIntoView({ behavior: isCalm() ? 'instant' : 'smooth' }), 600);
  };
  return (
    <a className="button" href={DOWNLOAD} onClick={showSteps}>
      Download for Mac
    </a>
  );
}
