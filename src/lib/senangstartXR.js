/**
 * On-demand loader for SenangStart XR (https://bookklik-technologies.github.io/senangstart-xr/),
 * the library that registers the `a-sxr-*` GUI primitives.
 *
 * The script tag is added to the page's <head> (outside the inspector UI), so
 * the HTML download keeps it and exported scenes render the XR GUI widgets.
 * The bundle resolves its default font relative to its own URL, so it must be
 * loaded from the published package rather than bundled into the editor.
 */
export const SENANGSTART_XR_VERSION = '2.2.1';
export const SENANGSTART_XR_URL = `https://cdn.jsdelivr.net/npm/@bookklik/senangstart-xr@${SENANGSTART_XR_VERSION}/dist/senangstart-xr.min.js`;

let loading = null;

export function isSenangStartXRLoaded() {
  return Boolean(window.AFRAME?.components?.['sxr-item']);
}

/** Whether a scene (element tree) contains SenangStart XR widgets. */
export function usesSenangStartXR(root) {
  return Array.from(root?.querySelectorAll?.('*') || []).some((el) =>
    el.tagName.toLowerCase().startsWith('a-sxr-')
  );
}

export function loadSenangStartXR() {
  if (isSenangStartXRLoaded()) return Promise.resolve();
  if (loading) return loading;

  loading = new Promise((resolve, reject) => {
    // A tag the scene author added may already have run or failed, so its
    // load event is not reliable; add our own. The library skips duplicate
    // registration if both end up executing.
    const script = document.createElement('script');
    script.src = SENANGSTART_XR_URL;
    document.head.appendChild(script);
    const done = () => {
      cleanup();
      if (isSenangStartXRLoaded()) resolve();
      else reject(new Error('SenangStart XR loaded but did not register.'));
    };
    const fail = () => {
      cleanup();
      script.remove();
      reject(new Error(`Failed to load SenangStart XR from ${script.src}`));
    };
    const cleanup = () => {
      script.removeEventListener('load', done);
      script.removeEventListener('error', fail);
    };
    script.addEventListener('load', done);
    script.addEventListener('error', fail);
  }).catch((error) => {
    loading = null;
    throw error;
  });

  return loading;
}
