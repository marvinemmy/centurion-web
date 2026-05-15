<?php defined('ABSPATH') || exit; ?>
<div class="wrap centurion-quality-wrap">
<h1>🛡 Centurion Quality Dashboard</h1>

<div class="cq-topbar">
    <div class="cq-toggle">
        Quality system:
        <strong id="cq-quality-status"><?php echo $quality_on ? '<span style="color:#0a0">ON</span>' : '<span style="color:#c00">OFF</span>'; ?></strong>
        &nbsp;
        <button class="button button-small" id="cq-toggle-btn" data-enabled="<?php echo $quality_on ? '1' : '0'; ?>">
            <?php echo $quality_on ? 'Disable' : 'Enable'; ?>
        </button>
    </div>
    <div class="cq-actions">
        <button class="button" id="cq-export-csv">Export CSV</button>
        <button class="button button-primary" id="cq-bulk-revalidate">Re-validate selected</button>
    </div>
</div>

<form method="GET" action="" class="cq-filters">
    <input type="hidden" name="page" value="centurion-quality">
    <label>Score:
        <select name="score">
            <?php foreach (['all' => 'All scores', 'good' => '≥ 85 (publish)', 'draft' => '60–84 (draft)', 'critical' => '< 60 (critical)'] as $v => $l): ?>
                <option value="<?php echo esc_attr($v); ?>" <?php selected($score_filter, $v); ?>><?php echo esc_html($l); ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <label>Status:
        <select name="status">
            <option value="">All</option>
            <?php foreach (['publish', 'draft', 'rolled_back'] as $s): ?>
                <option value="<?php echo esc_attr($s); ?>" <?php selected($status_filter, $s); ?>><?php echo esc_html($s); ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <button class="button" type="submit">Filter</button>
    <span class="cq-count"><?php echo esc_html($total); ?> course(s)</span>
</form>

<form id="cq-bulk-form">
<table class="widefat striped cq-table">
<thead>
<tr>
    <td class="check-column"><input type="checkbox" id="cq-check-all"></td>
    <?php
    $cols = [
        'course_id'    => 'ID',
        'title'        => 'Title',
        'score'        => 'Score',
        'final_status' => 'Status',
        'blocking_failures' => 'Blocking',
        'warning_failures'  => 'Warnings',
        'created_at'   => 'Validated',
    ];
    foreach ($cols as $col => $label):
        $is_sortable = in_array($col, ['score','course_id','final_status','created_at'], true);
        if ($is_sortable):
            $new_order = ($order_by === $col && $order === 'ASC') ? 'DESC' : 'ASC';
            $arrow = $order_by === $col ? ($order === 'ASC' ? ' ▲' : ' ▼') : '';
            $url   = add_query_arg(['orderby' => $col, 'order' => $new_order]);
    ?>
    <th><a href="<?php echo esc_url($url); ?>"><?php echo esc_html($label . $arrow); ?></a></th>
    <?php else: ?><th><?php echo esc_html($label); ?></th><?php endif; endforeach; ?>
    <th>Actions</th>
</tr>
</thead>
<tbody>
<?php if (!$rows): ?>
<tr><td colspan="9" style="text-align:center;padding:20px">No reports found.</td></tr>
<?php else: foreach ($rows as $row):
    $cid    = (int)$row['course_id'];
    $score  = (int)$row['score'];
    $status = esc_html($row['final_status']);
    $title  = esc_html(get_the_title($cid) ?: "Course #{$cid}");
    $color  = $score >= 85 ? '#0a0' : ($score >= 60 ? '#b80' : '#c00');
?>
<tr>
    <td><input type="checkbox" class="cq-checkbox" name="course_ids[]" value="<?php echo $cid; ?>"></td>
    <td><?php echo $cid; ?></td>
    <td><a href="<?php echo esc_url(get_permalink($cid)); ?>" target="_blank"><?php echo $title; ?></a></td>
    <td><strong style="color:<?php echo $color; ?>"><?php echo $score; ?>/100</strong></td>
    <td><?php echo $status; ?></td>
    <td style="color:#c00"><?php echo (int)$row['blocking_failures']; ?></td>
    <td style="color:#b80"><?php echo (int)$row['warning_failures']; ?></td>
    <td><?php echo esc_html(substr((string)$row['created_at'], 0, 16)); ?></td>
    <td>
        <a href="<?php echo esc_url(admin_url("admin.php?page=centurion-quality-report&course={$cid}")); ?>" class="button button-small">Report</a>
        <button class="button button-small cq-revalidate-btn" data-id="<?php echo $cid; ?>">Re-validate</button>
        <a href="<?php echo esc_url(get_edit_post_link($cid)); ?>" class="button button-small">Edit</a>
    </td>
</tr>
<?php endforeach; endif; ?>
</tbody>
</table>
</form>

<?php if ($pages > 1): ?>
<div class="tablenav bottom">
    <div class="tablenav-pages">
        <?php for ($p = 1; $p <= $pages; $p++):
            $url = add_query_arg('paged', $p);
        ?>
        <a href="<?php echo esc_url($url); ?>" class="button button-small <?php echo $p === $paged ? 'button-primary' : ''; ?>"><?php echo $p; ?></a>
        <?php endfor; ?>
    </div>
</div>
<?php endif; ?>
</div>

<style>
.centurion-quality-wrap .cq-topbar { display:flex; justify-content:space-between; align-items:center; margin:10px 0; }
.centurion-quality-wrap .cq-filters { display:flex; gap:12px; align-items:center; margin:10px 0 16px; }
.centurion-quality-wrap .cq-count { color:#666; font-size:13px; }
.centurion-quality-wrap .cq-table th a { text-decoration:none; color:#1d2327; }
.centurion-quality-wrap .cq-actions { display:flex; gap:8px; }
</style>

<script>
jQuery(function($){
    var nonce = CenturionQuality.nonce, url = CenturionQuality.ajax_url;

    $('#cq-check-all').on('change', function(){ $('.cq-checkbox').prop('checked', this.checked); });

    $('.cq-revalidate-btn').on('click', function(){
        var btn=$(this), id=btn.data('id');
        btn.text('...').prop('disabled',true);
        $.post(url,{action:'centurion_revalidate_single',nonce:nonce,course_id:id},function(r){
            if(r.success) btn.closest('tr').find('td:nth-child(4) strong').text(r.data.score+'/100');
            btn.text('Re-validate').prop('disabled',false);
        });
    });

    $('#cq-bulk-revalidate').on('click', function(){
        var ids=$('.cq-checkbox:checked').map(function(){return $(this).val();}).get();
        if(!ids.length){alert('Select at least one course');return;}
        if(!confirm('Re-validate '+ids.length+' course(s)?')) return;
        $.post(url,{action:'centurion_bulk_revalidate',nonce:nonce,'course_ids[]':ids},function(r){
            if(r.success) alert('Done: '+r.data.processed+' course(s) re-validated. Refresh to see updated scores.');
        });
    });

    $('#cq-export-csv').on('click', function(){
        window.location = url+'?action=centurion_export_csv&nonce='+nonce;
    });

    $('#cq-toggle-btn').on('click', function(){
        var enabled=parseInt($(this).data('enabled'));
        var newVal=enabled?0:1;
        $.post(url,{action:'centurion_toggle_quality',nonce:nonce,enabled:newVal},function(r){
            if(r.success) location.reload();
        });
    });
});
</script>
