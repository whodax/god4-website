'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=108;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='b4ee134708a1f8ada792871f0d1d3ddb37d8378619c83b5b50a3438e8e976c5b';
const currentControllerDigest='6cac1f74efd17f2457fe559d1b2a6ae1725703129aaf368d5c51e85405483366';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
