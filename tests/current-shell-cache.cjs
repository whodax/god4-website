'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=107;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='81ebdd2c044513bbba24a28a5d4f207f21e4befd117e86427bc34fa3fad5c336';
const currentControllerDigest='6cac1f74efd17f2457fe559d1b2a6ae1725703129aaf368d5c51e85405483366';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
