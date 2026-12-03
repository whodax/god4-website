'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=105;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='bdc33ebbdd670181ca017b3853b237d41a54fd19b7724ec9ed67390f3d07f97f';
const currentControllerDigest='4b8d708356aa916831ac455956d18fa4b746704c59fb6ea4a3367ecce43d46bc';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
