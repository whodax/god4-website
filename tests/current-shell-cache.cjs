'use strict';

// The active runtime may advance while upgrade tests retain many historical workers.
const currentShellVersion=109;
const currentShellRevision='compact-reader-'+currentShellVersion;
const currentShellCache='god4-shell-'+currentShellRevision;
const currentAlignmentDigest='855d56fcc91cf074c378cc570a9932c3d62a97feee46f0f87582d6c3df5d0c59';
const currentControllerDigest='6cac1f74efd17f2457fe559d1b2a6ae1725703129aaf368d5c51e85405483366';

module.exports={currentAlignmentDigest,currentControllerDigest,currentShellCache,currentShellRevision,currentShellVersion};
