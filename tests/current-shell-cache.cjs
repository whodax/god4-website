'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=102;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;

module.exports={currentShellCache,currentShellRevision,currentShellVersion};
