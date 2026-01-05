import { Router } from 'express';
import { AuthController } from '@/controllers/AuthController';
import { AuthService } from '@/services/AuthService';
import { UserRepository } from '@/repositories/UserRepository';
import { RefreshTokenRepository } from '@/repositories/RefreshTokenRepository';
import { authenticate, authorize } from '@/middlewares/auth';
import { UserRole } from '@/interfaces/dtos/AuthDTO';
import {
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  validateUpdateProfile,
  validateVerifyEmail,
  validateResendVerification,
  validateDeleteAccount,
  handleValidationErrors
} from '@/middlewares/validation';

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();
const authService = new AuthService(userRepository, refreshTokenRepository);
const authController = new AuthController(authService);

const router = Router();

router.post(
  '/register',
  validateRegister,
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  validateLogin,
  handleValidationErrors,
  authController.login
);

router.post(
  '/refresh-token',
  validateRefreshToken,
  handleValidationErrors,
  authController.refreshToken
);

router.post(
  '/logout',
  authController.logout
);

router.post(
  '/logout-all',
  authenticate,
  authController.logoutAll
);

router.post(
  '/forgot-password',
  validateForgotPassword,
  handleValidationErrors,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  validateResetPassword,
  handleValidationErrors,
  authController.resetPassword
);

router.post(
  '/change-password',
  authenticate,
  validateChangePassword,
  handleValidationErrors,
  authController.changePassword
);

router.get(
  '/profile',
  authenticate,
  authController.getProfile
);

router.put(
  '/profile',
  authenticate,
  validateUpdateProfile,
  handleValidationErrors,
  authController.updateProfile
);

router.post(
  '/verify-email',
  validateVerifyEmail,
  handleValidationErrors,
  authController.verifyEmail
);

router.post(
  '/resend-verification',
  validateResendVerification,
  handleValidationErrors,
  authController.resendVerification
);

router.delete(
  '/account',
  authenticate,
  validateDeleteAccount,
  handleValidationErrors,
  authController.deleteAccount
);

export { router as authRoutes };