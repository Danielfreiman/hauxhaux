<?php
/**
 * Plugin Name: Haux CORS + JWT
 * Description: Adds CORS headers and JWT authentication for the WordPress REST API.
 * Version: 1.0.0
 * Author: Haux Haux
 */

if (!defined('ABSPATH')) {
    exit;
}

function haux_allowed_origins() {
    if (defined('HAUX_ALLOWED_ORIGINS')) {
        $origins = array_map('trim', explode(',', HAUX_ALLOWED_ORIGINS));
        return array_values(array_filter($origins));
    }

    return array('*');
}

function haux_send_cors_headers($served, $result, $request, $server) {
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';
    $allowed = haux_allowed_origins();

    if (in_array('*', $allowed, true)) {
        header('Access-Control-Allow-Origin: *');
    } elseif ($origin && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Authorization, Content-Type, X-WP-Nonce');
    header('Access-Control-Expose-Headers: Link, X-WP-Total, X-WP-TotalPages');

    if ($request->get_method() === 'OPTIONS') {
        return true;
    }

    return $served;
}

add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', 'haux_send_cors_headers', 10, 4);
});

function haux_jwt_secret() {
    if (defined('HAUX_JWT_SECRET') && HAUX_JWT_SECRET) {
        return HAUX_JWT_SECRET;
    }

    if (defined('JWT_AUTH_SECRET_KEY') && JWT_AUTH_SECRET_KEY) {
        return JWT_AUTH_SECRET_KEY;
    }

    if (defined('AUTH_KEY') && AUTH_KEY) {
        return AUTH_KEY;
    }

    return '';
}

function haux_base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function haux_base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function haux_jwt_encode($payload, $secret) {
    $header = array('alg' => 'HS256', 'typ' => 'JWT');
    $segments = array(
        haux_base64url_encode(wp_json_encode($header)),
        haux_base64url_encode(wp_json_encode($payload)),
    );
    $signature = hash_hmac('sha256', implode('.', $segments), $secret, true);
    $segments[] = haux_base64url_encode($signature);

    return implode('.', $segments);
}

function haux_jwt_decode($token, $secret) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return new WP_Error('haux_jwt_invalid', 'Invalid token format.', array('status' => 401));
    }

    list($headb64, $payloadb64, $cryptob64) = $parts;
    $signature = haux_base64url_decode($cryptob64);
    $payload = json_decode(haux_base64url_decode($payloadb64), true);

    if (!is_array($payload)) {
        return new WP_Error('haux_jwt_invalid', 'Invalid token payload.', array('status' => 401));
    }

    $valid = hash_equals($signature, hash_hmac('sha256', $headb64 . '.' . $payloadb64, $secret, true));
    if (!$valid) {
        return new WP_Error('haux_jwt_invalid', 'Invalid token signature.', array('status' => 401));
    }

    if (!empty($payload['exp']) && time() >= $payload['exp']) {
        return new WP_Error('haux_jwt_expired', 'Token has expired.', array('status' => 401));
    }

    return $payload;
}

function haux_jwt_token_endpoint(WP_REST_Request $request) {
    $params = $request->get_json_params();
    $username = isset($params['username']) ? sanitize_user($params['username']) : '';
    $password = isset($params['password']) ? $params['password'] : '';

    if (!$username || !$password) {
        return new WP_Error('haux_jwt_missing', 'Username and password are required.', array('status' => 400));
    }

    $user = wp_authenticate($username, $password);
    if (is_wp_error($user)) {
        return new WP_Error('haux_jwt_invalid', 'Invalid credentials.', array('status' => 401));
    }

    $secret = haux_jwt_secret();
    if (!$secret) {
        return new WP_Error('haux_jwt_secret', 'JWT secret is not configured.', array('status' => 500));
    }

    $issued_at = time();
    $expires = $issued_at + (int) apply_filters('haux_jwt_expiration', DAY_IN_SECONDS);

    $payload = array(
        'iss' => get_site_url(),
        'iat' => $issued_at,
        'exp' => $expires,
        'data' => array(
            'user' => array(
                'id' => $user->ID,
                'email' => $user->user_email,
                'name' => $user->display_name,
            ),
        ),
    );

    return array(
        'token' => haux_jwt_encode($payload, $secret),
        'expires' => $expires,
        'user' => array(
            'id' => $user->ID,
            'email' => $user->user_email,
            'name' => $user->display_name,
        ),
    );
}

add_action('rest_api_init', function () {
    register_rest_route('haux-jwt/v1', '/token', array(
        'methods' => 'POST',
        'callback' => 'haux_jwt_token_endpoint',
        'permission_callback' => '__return_true',
    ));
});

function haux_jwt_authenticate($result) {
    if (!empty($result)) {
        return $result;
    }

    $header = '';
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (isset($headers['Authorization'])) {
            $header = $headers['Authorization'];
        }
    }

    if (!$header || stripos($header, 'Bearer ') !== 0) {
        return $result;
    }

    $token = trim(substr($header, 7));
    if (!$token) {
        return $result;
    }

    $secret = haux_jwt_secret();
    if (!$secret) {
        return new WP_Error('haux_jwt_secret', 'JWT secret is not configured.', array('status' => 500));
    }

    $payload = haux_jwt_decode($token, $secret);
    if (is_wp_error($payload)) {
        return $payload;
    }

    $user_id = isset($payload['data']['user']['id']) ? (int) $payload['data']['user']['id'] : 0;
    if (!$user_id) {
        return new WP_Error('haux_jwt_invalid', 'Invalid token user.', array('status' => 401));
    }

    wp_set_current_user($user_id);
    return true;
}

add_filter('rest_authentication_errors', 'haux_jwt_authenticate');
