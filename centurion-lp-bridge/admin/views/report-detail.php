<?php defined('ABSPATH') || exit; ?>
<div class="wrap centurion-quality-wrap">
<h1>
    🛡 Quality Report —
    <?php if ($row): echo esc_html(get_the_title($course_id) ?: "Course #{$course_id}"); else: echo "Course #{$course_id}"; endif; ?>
</h1>

<p><a href="<?php echo esc_url(admin_url('admin.php?page=centurion-quality')); ?>">&larr; Back to dashboard</a></p>

<?php if (!$row): ?>
<div class="notice notice-warning"><p>No quality report found for course <?php echo $course_id; ?>. <button class="button cq-revalidate-btn" data-id="<?php echo $course_id; ?>">Run validation now</button></p></div>
<?php else:
    $score        = (int)$row['score'];
    $final_status = esc_html($row['final_status']);
    $blocking     = (int)$row['blocking_failures'];
    $warnings     = (int)$row['warning_failures'];
    $report       = $row['report'] ?? [];
    $summary      = $report['summary'] ?? [];
    $failures     = $report['failures'] ?? [];
    $warn_list    = $report['warnings'] ?? [];
    $score_color  = $score >= 85 ? '#0a0' : ($score >= 60 ? '#b80' : '#c00');
?>

<div class="cq-score-header">
    <div class="cq-score-badge" style="background:<?php echo $score_color; ?>">
        <?php echo $score; ?><span>/100</span>
    </div>
    <div class="cq-score-meta">
        <div><strong>Status:</strong> <?php echo $final_status; ?></div>
        <div><strong>Blocking failures:</strong> <span style="color:#c00"><?php echo $blocking; ?></span></div>
        <div><strong>Warnings:</strong> <span style="color:#b80"><?php echo $warnings; ?></span></div>
        <div><strong>Validated:</strong> <?php echo esc_html($row['created_at']); ?></div>
        <div>
            <a href="<?php echo esc_url(get_permalink($course_id)); ?>" target="_blank" class="button button-small">View Course</a>
            <a href="<?php echo esc_url(get_edit_post_link($course_id)); ?>" class="button button-small">Edit Post</a>
            <button class="button button-primary cq-revalidate-btn" data-id="<?php echo $course_id; ?>">Re-run Validation</button>
        </div>
    </div>
</div>

<h2>Summary by layer</h2>
<table class="widefat cq-summary-table">
<thead><tr><th>Layer</th><th>Passed</th><th>Blocking failed</th><th>Warnings</th></tr></thead>
<tbody>
<?php foreach (['pre' => 'Pre-insertion', 'post' => 'Post-insertion', 'frontend' => 'Frontend'] as $key => $label):
    $s = $summary[$key] ?? ['passed' => 0, 'blocking_failed' => 0, 'warnings' => 0]; ?>
<tr>
    <td><strong><?php echo esc_html($label); ?></strong></td>
    <td style="color:#0a0"><?php echo (int)$s['passed']; ?></td>
    <td style="color:#c00"><?php echo (int)$s['blocking_failed']; ?></td>
    <td style="color:#b80"><?php echo (int)$s['warnings']; ?></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>

<?php if ($failures): ?>
<h2 style="color:#c00">🔴 Blocking Failures (<?php echo count($failures); ?>)</h2>
<table class="widefat striped cq-failures-table">
<thead><tr><th>Layer</th><th>Check</th><th>Message</th><th>Fix hint</th><th>Target</th></tr></thead>
<tbody>
<?php foreach ($failures as $f): ?>
<tr>
    <td><code><?php echo esc_html($f['layer']); ?></code></td>
    <td><code><?php echo esc_html($f['check']); ?></code></td>
    <td><?php echo esc_html($f['message']); ?></td>
    <td style="color:#555"><?php echo esc_html($f['fix_hint'] ?? '—'); ?></td>
    <td><small><?php echo esc_html($f['target'] ?? '—'); ?></small></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
<?php endif; ?>

<?php if ($warn_list): ?>
<h2 style="color:#b80">🟡 Warnings (<?php echo count($warn_list); ?>)</h2>
<table class="widefat striped cq-failures-table">
<thead><tr><th>Layer</th><th>Check</th><th>Message</th><th>Fix hint</th></tr></thead>
<tbody>
<?php foreach ($warn_list as $w): ?>
<tr>
    <td><code><?php echo esc_html($w['layer']); ?></code></td>
    <td><code><?php echo esc_html($w['check']); ?></code></td>
    <td><?php echo esc_html($w['message']); ?></td>
    <td style="color:#555"><?php echo esc_html($w['fix_hint'] ?? '—'); ?></td>
</tr>
<?php endforeach; ?>
</tbody>
</table>
<?php endif; ?>

<?php if (!$failures && !$warn_list): ?>
<div class="notice notice-success"><p>✅ All checks passed — course is in perfect health.</p></div>
<?php endif; ?>

<?php endif; ?>
</div>

<style>
.centurion-quality-wrap .cq-score-header { display:flex; gap:20px; align-items:flex-start; margin:16px 0; }
.centurion-quality-wrap .cq-score-badge { width:80px;height:80px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-size:24px;font-weight:700;flex-shrink:0; }
.centurion-quality-wrap .cq-score-badge span { font-size:13px;font-weight:400; }
.centurion-quality-wrap .cq-score-meta div { margin:4px 0; }
.centurion-quality-wrap .cq-summary-table,.centurion-quality-wrap .cq-failures-table { margin:8px 0 20px; }
.centurion-quality-wrap .cq-failures-table td { vertical-align:top; }
</style>

<script>
jQuery(function($){
    var nonce=CenturionQuality.nonce, url=CenturionQuality.ajax_url;
    $('.cq-revalidate-btn').on('click',function(){
        var btn=$(this),id=btn.data('id');
        btn.text('Running...').prop('disabled',true);
        $.post(url,{action:'centurion_revalidate_single',nonce:nonce,course_id:id},function(r){
            if(r.success) location.reload();
            else { btn.text('Re-run Validation').prop('disabled',false); alert('Error: '+r.data); }
        });
    });
});
</script>
