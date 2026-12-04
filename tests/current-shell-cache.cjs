'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=110;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='4621f2eccc6e4adc3908e16980049f0de6721f09ed8430fb7b8e1a5ce955ce44';
const currentControllerDigest='aed05bd302ee61ac65a8e0f9f979f272dfe29fae5f573226a829dff77c4fc8c5';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
