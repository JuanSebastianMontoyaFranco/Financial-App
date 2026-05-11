import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate, authorize } from '../middlewares/authenticate';
import { validate } from '../middlewares/validateRequest';
import { createUserValidator, updateProfileValidator, updateUserValidator } from '../validators/authValidators';
import {
  getProfile,
  getUser,
  getUsers,
  postUser,
  putUser,
  removeUser,
  updateAvatar,
  removeAvatar,
  updateProfile
} from '../controllers/userController';

const router = Router();
const uploadDir = path.resolve(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file: Express.Multer.File, cb) => {
    const unique = `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`;
    cb(null, unique);
  }
});

const upload = multer({ storage });

router.use(authenticate);

router.get('/me', getProfile);
router.put('/me', updateProfileValidator, validate, updateProfile);
router.post('/create', authorize(['admin']), createUserValidator, validate, postUser);
router.get('/list', authorize(['admin']), getUsers);
router.get('/detail/:id', authorize(['admin']), getUser);
router.put('/update/:id', authorize(['admin']), updateUserValidator, validate, putUser);
router.delete('/remove/:id', authorize(['admin']), removeUser);
router.post('/avatar', upload.single('avatar'), updateAvatar);
router.delete('/avatar', removeAvatar);

export default router;
