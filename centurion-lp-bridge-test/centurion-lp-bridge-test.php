<?php
/*
Plugin Name: Centurion LP Bridge TEST
Description: Minimal diagnostic — registers only /ping to verify REST API works.
Version: 1.0
Author: Centurion AI
*/
add_action('rest_api_init', function() {
    register_rest_route('centurion/v1', '/ping', [
        'methods'             => 'GET',
        'callback'            => function() {
            return ['ok' => true, 'version' => 'test-1.0', 'php' => PHP_VERSION];
        },
        'permission_callback' => '__return_true',
    ]);
});