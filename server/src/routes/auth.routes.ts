import { Router } from 'express';
import { forgotPassword, login, setNewPassword } from '../controllers/authController';
import { forgotPasswordValidator, loginValidator, resetPasswordValidator } from '../validators/authValidators';
import { validate } from '../middlewares/validateRequest';

const router = Router();

router.post('/login', loginValidator, validate, login);
router.post('/forgot-password', forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password', resetPasswordValidator, validate, setNewPassword);

export default router;
