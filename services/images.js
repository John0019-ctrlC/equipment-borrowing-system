const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const multer = require('multer');
const asyncRoute = require('./async-route');

const uploadRoot = path.join(__dirname, '..', 'Public', 'uploads');
const allowedTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, done) {
    if (!allowedTypes.has(file.mimetype)) {
      return done(new Error('Choose a JPEG, PNG, or WebP image.'));
    }
    done(null, true);
  },
});

function detectImage(buffer) {
  if (buffer.length >= 8
    && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { mime: 'image/png', extension: 'png' };
  }
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return { mime: 'image/jpeg', extension: 'jpg' };
  }
  if (buffer.length >= 12
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { mime: 'image/webp', extension: 'webp' };
  }
  return null;
}

function receiveCover(redirectTo) {
  return (req, res, next) => {
    upload.single('coverImage')(req, res, (error) => {
      if (error) {
        req.flash('error', error.code === 'LIMIT_FILE_SIZE'
          ? 'Images must be 5 MB or smaller.'
          : error.message);
        return res.redirect(redirectTo);
      }

      if(req.body?._csrf!==req.session.csrf) return res.sendStatus(403);
      if (req.file) {
        const imageType = detectImage(req.file.buffer);
        if (!imageType || imageType.mime !== req.file.mimetype) {
          req.flash('error', 'Upload a valid JPEG, PNG, or WebP image.');
          return res.redirect(redirectTo);
        }
        req.imageExtension = imageType.extension;
      }
      next();
    });
  };
}

async function storeCover(file, extension, collection) {
  const directory = path.join(uploadRoot, collection);
  await fs.mkdir(directory, { recursive: true });
  const filename = `${crypto.randomBytes(16).toString('hex')}.${extension}`;
  await fs.writeFile(path.join(directory, filename), file.buffer, { flag: 'wx' });
  return `/uploads/${collection}/${filename}`;
}

function getStoredPath(imageUrl, collection) {
  const prefix = `/uploads/${collection}/`;
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith(prefix)) return null;
  const filename = imageUrl.slice(prefix.length);
  if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(filename)) return null;
  return path.join(uploadRoot, collection, filename);
}

async function removeCover(imageUrl, collection) {
  const filename = getStoredPath(imageUrl, collection);
  if (!filename) return;
  try {
    await fs.unlink(filename);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function isStoredCover(imageUrl, collection) {
  return getStoredPath(imageUrl, collection) !== null;
}

module.exports = { receiveCover, storeCover, removeCover, isStoredCover };
