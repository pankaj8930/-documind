import multer from 'multer';
import httpError from '../utils/httpError.js';

const MAX_FILE_MB = 10;

const upload = multer({
  // Keep the file in memory: we only need its text, so nothing has to
  // be written to disk and cleaned up later.
  storage: multer.memoryStorage(),
  // Without limits, one huge request could use up the server's memory.
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 1, fields: 0 },
  // Without this, non-English file names arrive garbled.
  defParamCharset: 'utf8',
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(httpError(415, 'Only PDF files are allowed'));
    }
    cb(null, true);
  },
}).single('file');

// Wraps multer so that its errors get a suitable status code.
export default function uploadPdf(req, res, next) {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return next(
        err.code === 'LIMIT_FILE_SIZE'
          ? httpError(413, `File is larger than ${MAX_FILE_MB} MB`)
          : httpError(400, 'Send exactly one PDF in the "file" field')
      );
    }
    next(err);
  });
}
