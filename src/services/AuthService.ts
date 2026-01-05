import { IAuthService } from '@/interfaces/services/IAuthService';
import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { IRefreshTokenRepository } from '@/interfaces/repositories/IRefreshTokenRepository';
import {
  RegisterDTO,
  LoginDTO,
  RefreshTokenDTO,
  ForgotPasswordDTO,
  ResetPasswordDTO,
  ChangePasswordDTO,
  UpdateProfileDTO,
  AuthResponseDTO,
  TokenResponseDTO,
  UserResponseDTO,
  VerifyEmailDTO,
  ResendVerificationDTO,
  UserStatus
} from '@/interfaces/dtos/AuthDTO';
import { AppError } from '@/utils/AppError';
import { PasswordUtils } from '@/utils/passwordUtils';
import { TokenUtils } from '@/utils/tokenUtils';

export class AuthService implements IAuthService {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository
  ) {}

  async register(registerData: RegisterDTO): Promise<AuthResponseDTO> {
    if (registerData.password !== registerData.confirmPassword) {
      throw new AppError('Passwords do not match', 400);
    }

    const passwordValidation = PasswordUtils.validatePasswordStrength(registerData.password);
    if (!passwordValidation.isValid) {
      throw new AppError(passwordValidation.errors.join(', '), 400);
    }

    const existingUser = await this.userRepository.findByEmail(registerData.email);
    if (existingUser) {
      throw new AppError('Email already exists', 400);
    }

    const user = await this.userRepository.create(registerData);
    
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = TokenUtils.generateAccessToken(tokenPayload);
    const refreshToken = TokenUtils.generateRefreshToken(tokenPayload);

    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

    await this.refreshTokenRepository.create({
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshTokenExpiry
    });

    return {
      user,
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN as string
    };
  }

  async login(loginData: LoginDTO): Promise<AuthResponseDTO> {
    const user = await this.userRepository.findByEmail(loginData.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await PasswordUtils.comparePassword(
      loginData.password,
      (user as any).password
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new AppError('Account is suspended', 403);
    }

    if (user.status === UserStatus.INACTIVE) {
      throw new AppError('Account is inactive', 403);
    }

    await this.userRepository.updateLastLogin(user.id);

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = TokenUtils.generateAccessToken(tokenPayload);
    const refreshToken = TokenUtils.generateRefreshToken(tokenPayload);

    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

    await this.refreshTokenRepository.create({
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshTokenExpiry
    });

    return {
      user,
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN as string
    };
  }

  async refreshToken(refreshTokenData: RefreshTokenDTO): Promise<TokenResponseDTO> {
    try {
      const payload = TokenUtils.verifyRefreshToken(refreshTokenData.refreshToken);
      
      const storedToken = await this.refreshTokenRepository.findByToken(refreshTokenData.refreshToken);
      if (!storedToken) {
        throw new AppError('Invalid refresh token', 401);
      }

      const user = await this.userRepository.findById(payload.userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      if (user.status !== UserStatus.ACTIVE && user.status !== UserStatus.PENDING_VERIFICATION) {
        throw new AppError('Account is not active', 403);
      }

      await this.refreshTokenRepository.deleteByToken(refreshTokenData.refreshToken);

      const newTokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };

      const newAccessToken = TokenUtils.generateAccessToken(newTokenPayload);
      const newRefreshToken = TokenUtils.generateRefreshToken(newTokenPayload);

      const refreshTokenExpiry = new Date();
      refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

      await this.refreshTokenRepository.create({
        userId: user.id,
        token: newRefreshToken,
        expiresAt: refreshTokenExpiry
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN as string
      };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.deleteByToken(refreshToken);
  }

  async logoutAll(userId: string): Promise<void> {
    await this.refreshTokenRepository.deleteByUserId(userId);
  }

  async forgotPassword(forgotPasswordData: ForgotPasswordDTO): Promise<void> {
    const user = await this.userRepository.findByEmail(forgotPasswordData.email);
    if (!user) {
      return;
    }

    const resetToken = TokenUtils.generateRandomToken();
    const hashedToken = TokenUtils.hashToken(resetToken);

    console.log(`Password reset token for ${user.email}: ${resetToken}`);
  }

  async resetPassword(resetPasswordData: ResetPasswordDTO): Promise<void> {
    if (resetPasswordData.password !== resetPasswordData.confirmPassword) {
      throw new AppError('Passwords do not match', 400);
    }

    const passwordValidation = PasswordUtils.validatePasswordStrength(resetPasswordData.password);
    if (!passwordValidation.isValid) {
      throw new AppError(passwordValidation.errors.join(', '), 400);
    }

    const hashedPassword = await PasswordUtils.hashPassword(resetPasswordData.password);
    
    console.log(`Password reset for token: ${resetPasswordData.token}`);
  }

  async changePassword(userId: string, changePasswordData: ChangePasswordDTO): Promise<void> {
    if (changePasswordData.newPassword !== changePasswordData.confirmNewPassword) {
      throw new AppError('New passwords do not match', 400);
    }

    const passwordValidation = PasswordUtils.validatePasswordStrength(changePasswordData.newPassword);
    if (!passwordValidation.isValid) {
      throw new AppError(passwordValidation.errors.join(', '), 400);
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isCurrentPasswordValid = await PasswordUtils.comparePassword(
      changePasswordData.currentPassword,
      (user as any).password
    );

    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedPassword = await PasswordUtils.hashPassword(changePasswordData.newPassword);
    await this.userRepository.updatePassword(userId, hashedPassword);
    await this.refreshTokenRepository.deleteByUserId(userId);
  }

  async updateProfile(userId: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const updatedUser = await this.userRepository.update(userId, updateData);
    if (!updatedUser) {
      throw new AppError('Failed to update profile', 500);
    }

    return updatedUser;
  }

  async getProfile(userId: string): Promise<UserResponseDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async verifyEmail(verifyEmailData: VerifyEmailDTO): Promise<void> {
    console.log(`Email verification for token: ${verifyEmailData.token}`);
  }

  async resendVerification(resendData: ResendVerificationDTO): Promise<void> {
    const user = await this.userRepository.findByEmail(resendData.email);
    if (!user) {
      return;
    }

    if (user.isEmailVerified) {
      throw new AppError('Email is already verified', 400);
    }

    const verificationToken = TokenUtils.generateRandomToken();
    console.log(`Email verification token for ${user.email}: ${verificationToken}`);
  }

  async deleteAccount(userId: string, password: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await PasswordUtils.comparePassword(
      password,
      (user as any).password
    );

    if (!isPasswordValid) {
      throw new AppError('Password is incorrect', 400);
    }

    await this.refreshTokenRepository.deleteByUserId(userId);
    await this.userRepository.delete(userId);
  }
}