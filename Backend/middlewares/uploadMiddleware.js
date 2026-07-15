const upload = require("../config/media-storage");
const processImageUploads = require("./processImageUploads");

// Each export is a middleware CHAIN:
//   1. multer buffers the incoming file(s) in memory.
//   2. processImageUploads routes each buffered file to the active provider
//      (Local / ImageShack / ...) and attaches the resulting `file.url`.
//
// Express accepts an array of middleware wherever a single handler is expected,
// so these can be dropped into routes exactly as before -- no route changes
// beyond what already exists are required.
const uploadEvidenceImages = [upload.array("evidenceImages", 5), processImageUploads];
const uploadReportFiles = [
  upload.fields([
    { name: "evidenceImages", maxCount: 5 },
    { name: "scammerDp", maxCount: 1 },
  ]),
  processImageUploads,
];
const uploadAvatar = [upload.single("avatar"), processImageUploads];

module.exports = {
  uploadEvidenceImages,
  uploadReportFiles,
  uploadAvatar,
};
