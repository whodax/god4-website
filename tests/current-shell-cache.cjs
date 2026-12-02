'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=103;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='6cf89348b637254951a04aa1f95162223427da566711769333cef979d5b332a4';

module.exports={currentAlignmentDigest,currentShellCache,currentShellRevision,currentShellVersion};
