// LIVE copy of the CloudFront function "posture-perfect-viewer-request" (published 2026-11-30, distribution E3E4XCCI9HPX5I).
// To change redirects: edit this file, paste it into CloudFront > Functions > Build, Save, Test, Publish. Max size 10,000 bytes.
// CloudFront Function (cloudfront-js-2.0), viewer-request.
// 1. Optional host canonicalisation: 301 any non-canonical Host to CANONICAL_HOST.
// 2. Old WordPress addresses -> new pages (real 301s). Generated list: see repo infra/cloudfront-redirects.js
// 3. Astro "directory" build: /about/ -> /about/index.html, and /about -> 301 /about/
// 4. S3 reads a literal '+' in the path as a space, so send it as %2B (defensive).
var CANONICAL_HOST = 'www.postureperfectwellnesscenter.com';
var MAP = {"/contact-us/":"/contact/","/appointment/":"/contact/","/schedule-an-appointment/":"/contact/","/book/":"/contact/","/about-us/":"/","/about/":"/","/services/":"/treatments/","/services/chiropractic-adjustments/":"/treatments/chiropractic-adjustments/","/services/shockwave-therapy-eswt/":"/treatments/pain-management/","/services/chiropractic-care/":"/treatments/chiropractic-adjustments/","/services/spinal-decompression/":"/treatments/spinal-decompression-therapy/","/services/physical-therapy/":"/treatments/physical-rehabilitation/","/services/auto-accident-injury/":"/treatments/auto-accident-personal-injury-care/","/location/":"/locations/","/location/north-dallas-parkway/":"/locations/north-dallas-parkway/","/location/mckinney/":"/locations/mckinney/","/condition-we-treat/scoliosis/":"/condition-we-treat/postural-and-movement-dysfunction/","/condition-we-treat/fibromyalgia/":"/condition-we-treat/","/condition-we-treat/neuropathy/":"/condition-we-treat/sciatica-nerve-pain/","/condition-we-treat/whiplash-and-accident-related-injuries/":"/condition-we-treat/auto-accident-personal-injuries/","/condition-we-treat/lower-back-pain/":"/condition-we-treat/low-back-pain/","/our-team/venka-sethuraman-md/":"/our-team/venkat-sethuraman-md/","/the-peptide-revolution-are-we-running-a-giant-human-experiment/":"/blog/the-peptide-revolution-are-we-running-a-giant-human-experiment/","/hockey-aging-and-why-i-refuse-to-slow-down/":"/blog/hockey-aging-and-why-i-refuse-to-slow-down/","/why-does-my-back-hurt-when-i-sit-at-my-desk-all-day/":"/blog/why-does-my-back-hurt-when-i-sit-at-my-desk-all-day/","/why-your-sciatica-keeps-coming-back/":"/blog/why-your-sciatica-keeps-coming-back/","/why-does-my-sciatica-keep-coming-back/":"/blog/why-your-sciatica-keeps-coming-back/","/why-your-sciatica-isnt-going-away-and-what-actually-works/":"/blog/why-your-sciatica-keeps-coming-back/","/sciatica-vs-herniated-disc-leg-numbness-tingling/":"/condition-we-treat/sciatica-nerve-pain/","/sciatica-treatment-in-dallas-causes-symptoms-and-natural-relief/":"/condition-we-treat/sciatica-nerve-pain/","/foot-drop-sciatica-leg-weakness-dallas-mckinney/":"/condition-we-treat/sciatica-nerve-pain/","/forward-head-posture-the-silent-epidemic-behind-neck-pain-headaches-poor-posture-and-reduced-performance/":"/condition-we-treat/neck-pain/","/your-neck-isnt-aging-its-collapsing-forward/":"/condition-we-treat/neck-pain/","/neck-pain-headaches-in-dallas-mckinney-why-theyre-connected-and-how-to-fix-them/":"/condition-we-treat/neck-pain/","/back-pain-treatment-in-dallas-mckinney/":"/condition-we-treat/low-back-pain/","/pain-management-in-dallas-mckinney/":"/treatments/pain-management/","/scoliosis-treatment-in-dallas-understanding-the-spine-and-your-treatment-options/":"/condition-we-treat/postural-and-movement-dysfunction/","/dallas-auto-accident-chiropractor-whiplash-injury-recovery/":"/condition-we-treat/auto-accident-personal-injuries/","/what-to-do-after-a-car-accident-in-dallas-step-by-step-guide/":"/condition-we-treat/auto-accident-personal-injuries/","/bulging-disc-vs-herniated-disc-in-dallas-mckinney-whats-the-difference-and-do-you-need-surgery/":"/condition-we-treat/disc-injuries/","/can-a-chiropractor-help-a-herniated-disc/":"/condition-we-treat/disc-injuries/"};
var BLOG = ["/functional-neurology-understanding-the-brain-nervous-system-movement-balance-and-rehabilitation/","/sciatica-vs-herniated-disc-leg-numbness-tingling/","/lower-back-pain-standing-too-long/","/forward-head-posture-the-silent-epidemic-behind-neck-pain-headaches-poor-posture-and-reduced-performance/","/who-is-the-best-chiropractor-in-dallas/","/why-your-mri-looks-fine-but-you-still-hurt/","/back-pain-treatment-in-dallas-mckinney/","/why-sitting-is-quietly-destroying-your-body-and-what-to-do-about-it/","/why-youre-tired-all-the-time-and-it-might-not-be-what-you-think/","/can-a-chiropractor-help-a-herniated-disc/","/why-does-my-sciatica-keep-coming-back/","/what-happens-during-a-chiropractic-examination/","/why-you-feel-fine-until-you-dont/","/still-hurting-read-this-before-you-try-anything-else/","/the-right-supplements-the-right-way/","/what-to-do-after-a-car-accident-in-dallas-step-by-step-guide/","/why-your-sciatica-isnt-going-away-and-what-actually-works/","/posture-the-new-anti-aging-hack-no-one-is-talking-about/","/your-neck-isnt-aging-its-collapsing-forward/","/sciatica-treatment-in-dallas-causes-symptoms-and-natural-relief/","/scoliosis-treatment-in-dallas-understanding-the-spine-and-your-treatment-options/","/pain-management-in-dallas-mckinney/","/7-pain-symptoms-you-should-never-ignore-and-when-to-get-checked/","/the-top-10-everyday-posture-mistakes-and-how-to-fix-them/","/why-x-rays-and-mris-dont-always-explain-pain/","/why-your-back-pain-isnt-actually-a-back-problem/","/how-to-choose-the-right-chiropractor-in-dallas-or-mckinney-and-what-actually-matters/","/your-first-visit-to-a-chiropractor-what-to-expect-at-posture-perfect-wellness-center/","/the-athletes-guide-to-injury-prevention-performance-and-faster-recovery/","/pediatric-chiropractic-care-helping-children-grow-move-and-thrive/","/childrens-posture-in-the-digital-age-how-phones-tablets-are-changing-growing-bodies/","/posture-in-kids-the-hidden-factor-in-future-health-athletic-performance/","/neck-pain-headaches-in-dallas-mckinney-why-theyre-connected-and-how-to-fix-them/","/bulging-disc-vs-herniated-disc-in-dallas-mckinney-whats-the-difference-and-do-you-need-surgery/","/radiofrequency-ablation-my-personal-experience-with-a-life-changing-procedure/","/dallas-auto-accident-chiropractor-whiplash-injury-recovery/","/three-simple-movements-you-can-do-every-day-to-protect-your-spine-and-joints/","/understanding-the-link-between-insulin-dht-and-hair-loss-a-guide-to-prevention-and-solutions/","/foot-drop-sciatica-leg-weakness-dallas-mckinney/","/maximizing-your-workout-the-essential-role-of-amino-acids/","/a2-bulgarian-yogurt-one-of-the-oldest-health-foods-in-the-world/","/the-carnivore-diet-through-a-doctors-eyes-why-it-works-for-me/"];
var TREAT = ["auto-accident-personal-injury-care","chiropractic-adjustments","conservative-pain-management","orthopedics","pain-management","physical-rehabilitation","rehabilitative-exercise","soft-tissue-therapy","spinal-decompression-therapy","sports-injury-treatment","sports-medicine-injection-therapy","therapeutic-ultrasound-modalities"];
var PREFIX = [["/category/","/blog/"],["/author/","/blog/"],["/tag/","/blog/"],["/services/","/treatments/"]];
function querystring(qs) {
var parts = [];
for (var key in qs) {
var v = qs[key];
if (v.multiValue) {
v.multiValue.forEach(function (m) { parts.push(key + '=' + m.value); });
} else {
parts.push(v.value === '' ? key : key + '=' + v.value);
}
}
return parts.length ? '?' + parts.join('&') : '';
}
function redirect(location) {
return { statusCode: 301, statusDescription: 'Moved Permanently', headers: { location: { value: location }, 'cache-control': { value: 'max-age=3600' } } };
}
function handler(event) {
var request = event.request;
var uri = request.uri;
if (uri.indexOf('+') !== -1) {
uri = uri.split('+').join('%2B');
request.uri = uri;
}
var host = request.headers.host ? request.headers.host.value : '';
if (uri === '/sitemap_index.xml') return redirect('https://www.postureperfectwellnesscenter.com/sitemap-index.xml');
if (CANONICAL_HOST && host && host !== CANONICAL_HOST) {
return redirect('https://' + CANONICAL_HOST + uri + querystring(request.querystring));
}
var key = uri.charAt(uri.length - 1) === '/' ? uri : uri + '/';
var dest = MAP[key];
if (!dest && BLOG.indexOf(key) !== -1) dest = '/blog/';
if (!dest && key.indexOf('/services/') === 0) {
var sv = key.substring(10, key.length - 1);
if (TREAT.indexOf(sv) !== -1) dest = '/treatments/' + sv + '/';
}
if (!dest) {
for (var i = 0; i < PREFIX.length; i++) {
if (key.indexOf(PREFIX[i][0]) === 0) { dest = PREFIX[i][1]; break; }
}
}
if (dest && dest !== key) return redirect('https://' + CANONICAL_HOST + dest);
if (uri.endsWith('/')) {
request.uri = uri + 'index.html';
return request;
}
var last = uri.substring(uri.lastIndexOf('/') + 1);
if (last.indexOf('.') === -1) {
var base = host ? 'https://' + host : '';
return redirect(base + uri + '/' + querystring(request.querystring));
}
return request;
}
