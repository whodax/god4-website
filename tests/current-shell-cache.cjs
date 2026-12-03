'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=106;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='c09a6391b4e2e484932c03cb913d2230160e543d38f1adb765d5fc2cefe4568e';
const currentControllerDigest='4b8d708356aa916831ac455956d18fa4b746704c59fb6ea4a3367ecce43d46bc';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
