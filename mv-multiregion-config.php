<?php
/**
 * Plugin Name: MV Multi-Region Config
 * Description: One-time: configures TranslatePress + CURCY for multi-region launch.
 * Version: 1.0
 * Author: Marcus Vance
 */
if (!defined('ABSPATH')) exit;

register_activation_hook(__FILE__, 'mv_multiregion_setup');
add_action('admin_init', 'mv_multiregion_setup');  // run on admin_init too

function mv_multiregion_setup() {
    if (get_option('mv_multiregion_done')) return;

    /* ── TranslatePress settings ───────────────────────────────────── */
    $trp = array(
        'default-language'                     => 'en_US',
        'translation-languages'                => array('en_GB','fr_FR','es_ES','de_DE','it_IT'),
        'add-subdirectory-to-default-language' => 'no',
        'url-slugs'                            => array(
            'en_GB' => 'uk',
            'fr_FR' => 'fr',
            'es_ES' => 'es',
            'de_DE' => 'de',
            'it_IT' => 'it',
        ),
        'translation-engine'                   => 'google_translate_v2',
        'google-translate-v2-json-key-path'    => '',
        'block-crawlers'                       => 'yes',
        'trp-ls-default-language'              => 'en_US',
        'trp-ls-translation-languages'        => array('en_GB','fr_FR','es_ES','de_DE','it_IT'),
        'native-language-name'                 => 'yes',
        'show-native-language-name'            => 'yes',
        'enable-machine-translation'           => 'no',
        'machine-translation-bulk'             => 'no',
        'use-for-auto-translation'             => 'no',
        'publish-translations-automatically'   => 'no',
    );
    update_option('trp_settings', $trp, 'yes');

    /* ── TranslatePress Language Switcher ──────────────────────────── */
    $ls = array(
        'display'               => 'both',  // flag + name
        'flag-style'            => 'round',
        'style'                 => 'drop-down',
        'flag-display'          => 'yes',
        'shortcode-order'       => array('en_US','en_GB','fr_FR','es_ES','de_DE','it_IT'),
    );
    update_option('trp_advanced_settings', $ls, 'yes');

    /* ── CURCY (Woo Multi Currency) ────────────────────────────────── */
    // Main currency list with fixed prices
    $currencies = array(
        'USD' => array(
            'name'       => 'US Dollar',
            'symbol'     => '$',
            'rate'       => 1,
            'flag'       => 'us',
            'is_default' => 'yes',
            'auto_rate'  => 'no',
        ),
        'GBP' => array(
            'name'       => 'British Pound',
            'symbol'     => '£',
            'rate'       => 0.83,
            'flag'       => 'gb',
            'is_default' => 'no',
            'auto_rate'  => 'no',
        ),
        'EUR' => array(
            'name'       => 'Euro',
            'symbol'     => '€',
            'rate'       => 0.94,
            'flag'       => 'eu',
            'is_default' => 'no',
            'auto_rate'  => 'no',
        ),
        'CAD' => array(
            'name'       => 'Canadian Dollar',
            'symbol'     => 'C$',
            'rate'       => 1.38,
            'flag'       => 'ca',
            'is_default' => 'no',
            'auto_rate'  => 'no',
        ),
        'AUD' => array(
            'name'       => 'Australian Dollar',
            'symbol'     => 'A$',
            'rate'       => 1.53,
            'flag'       => 'au',
            'is_default' => 'no',
            'auto_rate'  => 'no',
        ),
        'CHF' => array(
            'name'       => 'Swiss Franc',
            'symbol'     => 'CHF',
            'rate'       => 0.90,
            'flag'       => 'ch',
            'is_default' => 'no',
            'auto_rate'  => 'no',
        ),
    );
    update_option('woo_multi_currency_params', array(
        'currencies'      => $currencies,
        'auto_rate'       => 'no',  // fixed prices, NOT live conversion
        'enable_switch'   => 'yes', // IP-based auto-switch
        'cookie_duration' => 30,
        'fix_price'       => 'yes',
    ), 'yes');

    /* ── IP → Currency geo-mapping ─────────────────────────────────── */
    $geo = array(
        'GB' => 'GBP', 'IE' => 'GBP',
        'FR' => 'EUR', 'DE' => 'EUR', 'ES' => 'EUR', 'IT' => 'EUR',
        'NL' => 'EUR', 'BE' => 'EUR', 'PT' => 'EUR', 'AT' => 'EUR',
        'GR' => 'EUR', 'FI' => 'EUR', 'SE' => 'EUR', 'NO' => 'EUR',
        'CH' => 'CHF',
        'CA' => 'CAD',
        'AU' => 'AUD', 'NZ' => 'AUD',
    );
    update_option('wmc_geoip_rules', $geo, 'yes');

    /* ── Mark as done ────────────────────────────────────────────────── */
    update_option('mv_multiregion_done', '1', 'yes');
}
