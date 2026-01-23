// next.config.js

const imageDomains = new Set([
  "images.unsplash.com",
  "hauxhauxshop.com",
  "checkout.hauxhauxshop.com",
]);

function addDomain(url) {
  if (!url) return;
  try {
    const { hostname } = new URL(url);
    if (hostname) imageDomains.add(hostname);
  } catch {
    // Ignore invalid URLs.
  }
}

addDomain(process.env.WOOCOMMERCE_API_URL);
addDomain(process.env.WORDPRESS_API_URL);
addDomain(process.env.NEXT_PUBLIC_SITE_URL);
if (process.env.NEXT_PUBLIC_IMAGE_DOMAINS) {
  process.env.NEXT_PUBLIC_IMAGE_DOMAINS.split(",").forEach((domain) => addDomain(domain.trim()));
}

module.exports = {
  images: {
    domains: Array.from(imageDomains),
  },
};
