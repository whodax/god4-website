'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=104;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='dd4ba47e03702753445ca376d877aa494a2053a2f4bfaaf7fc2ee73064643401';
const currentControllerDigest='4b8d708356aa916831ac455956d18fa4b746704c59fb6ea4a3367ecce43d46bc';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
