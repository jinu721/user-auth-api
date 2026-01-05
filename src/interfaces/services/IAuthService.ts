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
  ResendVerificationDTO
} from '@/interfaces/dtos/AuthDTO';

export interface IAuthService {
  register(registerData: RegisterDTO): Promise<AuthResponseDTO>;
  login(loginData: LoginDTO): Promise<AuthResponseDTO>;
  refreshToken(refreshTokenData: RefreshTokenDTO): Promise<TokenResponseDTO>;
  logout(refreshToken: string): Promise<void>;
  logoutAll(userId: string): Promise<void>;
  forgotPassword(forgotPasswordData: ForgotPasswordDTO): Promise<void>;
  resetPassword(resetPasswordData: ResetPasswordDTO): Promise<void>;
  changePassword(userId: string, changePasswordData: ChangePasswordDTO): Promise<void>;
  updateProfile(userId: string, updateData: UpdateProfileDTO): Promise<UserResponseDTO>;
  getProfile(userId: string): Promise<UserResponseDTO>;
  verifyEmail(verifyEmailData: VerifyEmailDTO): Promise<void>;
  resendVerification(resendData: ResendVerificationDTO): Promise<void>;
  deleteAccount(userId: string, password: string): Promise<void>;
}