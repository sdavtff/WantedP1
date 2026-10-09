<?php
require __DIR__ . '/../_lib/core.php';
guard_post();
clear_cookie('wp1_session');
clear_cookie('wp1_pending');
json_out(200, ['ok' => true]);
