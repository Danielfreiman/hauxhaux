<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1om1lx2ocZS1CqGBNBX6uV2W1yT2sYRPc

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the WooCommerce/WordPress env vars in [.env.local](.env.local):
   - `WOOCOMMERCE_API_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`
   - `WORDPRESS_API_URL` and optionally `WORDPRESS_JWT_TOKEN`
   - `NEXT_PUBLIC_IMAGE_DOMAINS` if your media uses a CDN domain
3. Run the app:
   `npm run dev`

## WordPress Plugin

The REST API CORS/JWT plugin lives at `wordpress-plugin/haux-cors-jwt`. Install it in your WordPress site to enable CORS and token-based auth.
