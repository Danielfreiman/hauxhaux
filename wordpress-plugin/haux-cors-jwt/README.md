# Haux CORS + JWT

This plugin adds CORS headers and a JWT auth flow for the WordPress REST API.

## Install
1. Copy this folder into `wp-content/plugins/`.
2. Activate **Haux CORS + JWT** in the WordPress admin.
3. Add settings to `wp-config.php`:

```php
define('HAUX_ALLOWED_ORIGINS', 'https://your-frontend.com');
define('HAUX_JWT_SECRET', 'your-strong-secret');
```

## JWT Token
Request a token with:

```
POST /wp-json/haux-jwt/v1/token
{
  "username": "your-user",
  "password": "your-password"
}
```

The response includes `token` and `expires`. Use it as:

```
Authorization: Bearer <token>
```
