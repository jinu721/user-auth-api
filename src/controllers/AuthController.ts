import { Response } from 'express';
import { IAuthService } from '@/interfaces/services/IAuthService';
import {
  RegisterDTO,
  LoginDTO,
  RefreshTokenDTO,
  ForgotPasswordDTO,
  ResetPasswordDTO,
  ChangePasswordDTO,
  UpdateProfileDTO,
  VerifyEmailDTO,
  ResendVerificationDTO
} from '@/interfaces/dtos/AuthDTO';
import { asyncHandler } from '@/utils/asyncHandler';
import { AuthenticatedRequest } from '@/middlewares/auth';

export class AuthController {
  constructor(private authService: IAuthService) {}

  register = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const registerData: RegisterDTO = req.body;
    const result = await this.authService.register(registerData);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });
  });

  login = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const loginData: LoginDTO = req.body;
    const result = await this.authService.login(loginData);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  });

  refreshToken = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const refreshTokenData: RefreshTokenDTO = req.body;
    const result = await this.authService.refreshToken(refreshTokenData);
    
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result
    });
  });

  logout = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { refreshToken } = req.body;
    await this.authService.logout(refreshToken);
    
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  });

  logoutAll = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    await this.authService.logoutAll(userId);
    
    res.status(200).json({
      success: true,
      message: 'Logged out from all devices successfully'
    });
  });

  forgotPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const forgotPasswordData: ForgotPasswordDTO = req.body;
    await this.authService.forgotPassword(forgotPasswordData);
    
    res.status(200).json({
      success: true,
      message: 'If the email exists, a password reset link has been sent'
    });
  });

  resetPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const resetPasswordData: ResetPasswordDTO = req.body;
    await this.authService.resetPassword(resetPasswordData);
    
    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  });

  changePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const changePasswordData: ChangePasswordDTO = req.body;
    await this.authService.changePassword(userId, changePasswordData);
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  });

  getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const user = await this.authService.getProfile(userId);
    
    res.status(200).json({
      success: true,
      data: user
    });
  });

  updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const updateData: UpdateProfileDTO = req.body;
    const user = await this.authService.updateProfile(userId, updateData);
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  });

  verifyEmail = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const verifyEmailData: VerifyEmailDTO = req.body;
    await this.authService.verifyEmail(verifyEmailData);
    
    res.status(200).json({
      success: true,
      message: 'Email verified successfully'
    });
  });

  resendVerification = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const resendData: ResendVerificationDTO = req.body;
    await this.authService.resendVerification(resendData);
    
    res.status(200).json({
      success: true,
      message: 'If the email exists and is not verified, a verification link has been sent'
    });
  });

  deleteAccount = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { password } = req.body;
    await this.authService.deleteAccount(userId, password);
    
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  });
}