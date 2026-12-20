<?php
/**
 * Plugin Name: CCTV Video Directory
 * Description: Faceted search of the Claremont CCTV video library, flagging videos that have a page in the School Board Meeting Navigator. Shortcode: [cctv_directory]
 * Version: 2.0.0
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Author: Kevin Tyson
 * License: GPL-2.0-or-later
 */
if (!defined('ABSPATH')) { exit; }

const CCTV_DIR_SHOWS = 'https://reflect-claremont.cablecast.tv/cablecastapi/v1/shows?include=vod&';
const CCTV_DIR_NAV   = 'https://csbmn.claremontv.org/';
const CCTV_DIR_TAG   = '<script id="catalog-data" type="application/json">';

// A catalog row is [show id, title, event date, seconds, thumbnail id, category, meeting page or null].
// assets/index.html carries a complete catalog; refreshes are saved over it in an option.

/** assets/index.html, split into: before the catalog, the catalog JSON, after it. */
function cctv_dir_page() {
    list($before, $rest) = explode(CCTV_DIR_TAG, file_get_contents(__DIR__ . '/assets/index.html'), 2);
    list($json, $after) = explode('</script>', $rest, 2);
    return array($before . CCTV_DIR_TAG, $json, '</script>' . $after);
}

/** The saved catalog, or the shipped one if it is newer (first run, or after a plugin update). */
function cctv_dir_catalog() {
    $shipped = json_decode(cctv_dir_page()[1], true);
    $saved = get_option('cctv_dir_catalog_v2');
    return is_array($saved) && $saved['updated'] > $shipped['updated'] ? $saved : $shipped;
}

/* ---------- Refresh ---------- */

function cctv_dir_get($url) {
    $response = wp_safe_remote_get($url, array('timeout' => 30));
    if (is_wp_error($response)) { throw new Exception($response->get_error_message()); }
    $code = wp_remote_retrieve_response_code($response);
    if ($code !== 200) { throw new Exception(wp_parse_url($url, PHP_URL_HOST) . ' answered HTTP ' . $code); }
    return wp_remote_retrieve_body($response);
}

/** Ask Cablecast for shows. Returns show id => row, or null for a show with no finished video. */
function cctv_dir_shows($query) {
    $data = json_decode(cctv_dir_get(CCTV_DIR_SHOWS . $query), true);
    if (empty($data['shows'])) { throw new Exception('Cablecast returned no shows'); }
    $videos = array();
    foreach ($data['vods'] as $v) {
        if ($v['vodState'] === 'complete' && $v['url']) { $videos[$v['show']] = $v; }
    }
    $rows = array();
    foreach ($data['shows'] as $s) {
        $v = $videos[$s['id']] ?? null;
        $rows[$s['id']] = $v ? array($s['id'], trim($s['title']), substr($s['eventDate'], 0, 10),
            $v['length'] ?: (int) $s['totalRunTime'], $s['thumbnail'], (int) $s['category'], null) : null;
    }
    return $rows;
}

/** Query for specific shows. Keep it to 100 ids: Cablecast answers 404 to a query over about 2,000 characters. */
function cctv_dir_ids($ids) { return 'ids%5B%5D=' . implode('&ids%5B%5D=', $ids); }

/**
 * Every meeting page on the Navigator's index, as show id => page address.
 * Pages are named "<show id> <title>.HTML". The few without an id are opened
 * once and matched by the Cablecast link in their "Recording" line.
 */
function cctv_dir_meetings($rows) {
    $known = array();
    foreach ($rows as $row) { if ($row[6]) { $known[$row[6]] = $row[0]; } }
    preg_match_all('/href="([^"#:]+\.html)["#]/i', cctv_dir_get(CCTV_DIR_NAV), $found);
    $meetings = array();
    foreach (array_unique($found[1]) as $href) {
        $url = CCTV_DIR_NAV . html_entity_decode($href, ENT_QUOTES, 'UTF-8');
        if (preg_match('/^(\d{4,})%20/', $href, $m)) {
            $meetings[(int) $m[1]] = $url;
        } elseif (isset($known[$url])) {
            $meetings[$known[$url]] = $url;
        } elseif ($href !== 'DataQualityReport.HTML'
            && preg_match('~<dt>\s*Recording\s*</dt>\s*<dd>(?:(?!</dd>).)*?/internetchannel/show/(\d+)~is', cctv_dir_get($url), $m)) {
            $meetings[(int) $m[1]] = $url;
        }
    }
    if (!$meetings) { throw new Exception('the Meeting Navigator index listed no meetings'); }
    return $meetings;
}

/**
 * Daily refresh. Cablecast and the Navigator are handled separately, so one
 * being down never blocks the other, and a failure leaves the list as it was.
 */
function cctv_dir_refresh() {
    $rows = array_column(cctv_dir_catalog()['rows'], null, 0);
    $errors = array();

    $merge = function ($shows) use (&$rows) {
        foreach ($shows as $id => $row) {
            if (!$row) { unset($rows[$id]); continue; }
            $row[6] = $rows[$id][6] ?? null;
            $rows[$id] = $row;
        }
    };

    try {
        $before = $rows;
        // The 200 most recent shows: adds new videos and drops withdrawn ones.
        $latest = cctv_dir_shows('page_size=200');
        $since = min(array_column(array_filter($latest), 2));
        foreach ($rows as $id => $row) {
            if ($row[2] > $since && !array_key_exists($id, $latest)) { unset($rows[$id]); }
        }
        $merge($latest);

        // Plus 100 older ones a day, in rotation, so the whole library is rechecked every seven weeks or so.
        $batches = array_chunk(array_keys($rows), 100);
        $ids = $batches[(int) (time() / DAY_IN_SECONDS) % count($batches)];
        $merge(cctv_dir_shows(cctv_dir_ids($ids)) + array_fill_keys($ids, null));

        if (count($rows) < 0.98 * count($before)) {
            $rows = $before;
            throw new Exception('Cablecast listed far fewer videos than before, so the old list was kept');
        }
    } catch (Exception $e) { $errors[] = 'Video update incomplete: ' . $e->getMessage() . '.'; }

    try {
        $meetings = cctv_dir_meetings($rows);
        foreach ($rows as &$row) { $row[6] = null; }
        unset($row);
        // A meeting page whose video is not in the list yet: fetch that show by id.
        $missing = array_diff(array_keys($meetings), array_keys($rows));
        foreach (array_chunk($missing, 100) as $ids) { $merge(cctv_dir_shows(cctv_dir_ids($ids))); }
        foreach ($meetings as $id => $url) { if (isset($rows[$id])) { $rows[$id][6] = $url; } }
    } catch (Exception $e) { $errors[] = 'Meeting links not updated: ' . $e->getMessage() . '.'; }

    if (count($errors) < 2) {
        krsort($rows);
        update_option('cctv_dir_catalog_v2', array('updated' => gmdate('Y-m-d\TH:i:s\Z'), 'rows' => array_values($rows)), false);
    }
    update_option('cctv_dir_status', array('at' => time(), 'errors' => $errors), false);
}

add_action('cctv_dir_daily', 'cctv_dir_refresh');
add_action('init', function () {
    if (!wp_next_scheduled('cctv_dir_daily')) { wp_schedule_event(time() + 60, 'daily', 'cctv_dir_daily'); }
});
register_deactivation_hook(__FILE__, function () { wp_clear_scheduled_hook('cctv_dir_daily'); });

/* ---------- Public page ---------- */

// The page runs in a same-origin frame so the theme's styles cannot reach it.
function cctv_dir_view() {
    list($before, , $after) = cctv_dir_page();
    if (!empty($_GET['compact'])) { $before = str_replace('<body>', '<body class="compact">', $before); }
    header('Content-Type: text/html; charset=utf-8');
    echo $before, wp_json_encode(cctv_dir_catalog(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $after;
    exit;
}
add_action('wp_ajax_cctv_directory_view', 'cctv_dir_view');
add_action('wp_ajax_nopriv_cctv_directory_view', 'cctv_dir_view');

// [cctv_directory] is the full page; on the home page, or with compact="1", it is the short version.
function cctv_dir_shortcode($atts) {
    $compact = is_front_page() || !empty($atts['compact']);
    wp_enqueue_script('cctv-directory-frame', plugins_url('assets/frame.js', __FILE__), array(), '2.0.0', true);
    return sprintf('<iframe class="cctv-directory-frame" title="CCTV Video Library" src="%s" style="width:100%%;min-height:%dpx;border:0;display:block"></iframe>',
        esc_url(admin_url('admin-ajax.php?action=cctv_directory_view' . ($compact ? '&compact=1' : ''))), $compact ? 280 : 600);
}
add_shortcode('cctv_directory', 'cctv_dir_shortcode');
add_shortcode('cctv_directory_home', 'cctv_dir_shortcode');

/* ---------- Settings > CCTV Directory ---------- */

add_action('admin_menu', function () {
    add_options_page('CCTV Directory', 'CCTV Directory', 'manage_options', 'cctv-directory', 'cctv_dir_settings');
});
add_action('admin_post_cctv_dir_refresh', function () {
    check_admin_referer('cctv_dir_refresh');
    if (!current_user_can('manage_options')) { wp_die('Administrator access required.', '', 403); }
    cctv_dir_refresh();
    wp_safe_redirect(admin_url('options-general.php?page=cctv-directory'));
    exit;
});
function cctv_dir_settings() {
    $catalog = cctv_dir_catalog();
    $status = get_option('cctv_dir_status');
    $flagged = count(array_filter(array_column($catalog['rows'], 6)));
    ?>
    <div class="wrap">
        <h1>CCTV Video Directory</h1>
        <p>Put <code>[cctv_directory]</code> in a Shortcode block or Divi Code module. On the home page it shows the short version.</p>
        <p><?php echo esc_html(sprintf('%s videos, %s with a Meeting Navigator page. List dated %s.', number_format(count($catalog['rows'])), number_format($flagged), $catalog['updated'])); ?></p>
        <?php if (isset($status['at'])) : ?>
            <p><?php echo esc_html('Last refresh ' . wp_date('F j, Y g:i a', $status['at']) . ': ' . ($status['errors'] ? implode(' ', $status['errors']) : 'completed.')); ?></p>
        <?php endif; ?>
        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="action" value="cctv_dir_refresh">
            <?php wp_nonce_field('cctv_dir_refresh'); submit_button('Refresh now'); ?>
        </form>
        <p>The list also refreshes itself once a day.</p>
    </div>
    <?php
}
