'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=111;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest="76b4b00463488b85792d90d53a79c8a87338e88452413ac524972464f2803f11";
const currentControllerDigest='aed05bd302ee61ac65a8e0f9f979f272dfe29fae5f573226a829dff77c4fc8c5';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
