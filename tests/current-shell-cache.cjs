'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=112;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest="77f9db8c137b319f7acbeed0c6ad7b93a36531058f33c8f8bb5439ac17153eb5";
const currentControllerDigest='aed05bd302ee61ac65a8e0f9f979f272dfe29fae5f573226a829dff77c4fc8c5';

const currentHomepageDigest="3ec51a847662687a36d52682b0cd1d6d83a21cad24f7cb65519c837fd21a2fd9";

const currentBaseCssDigest="2c06f74b9dd15bfbce1e0568f6af13fbb2929b4210d9663a9ace1d1400a48c16";

module.exports={currentBaseCssDigest,currentHomepageDigest,currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
