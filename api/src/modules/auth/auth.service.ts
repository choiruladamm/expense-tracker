import bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { prisma } from '../../shared/config/database';
import { RegisterDto, LoginDto, ChangePasswordDto } from './auth.dto';
import { randomBytes } from 'crypto';
import { RefreshTokenPayload } from './auth.types';

export class AuthService {
  async register(data: RegisterDto) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginDto) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user.id);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      accessToken,
      refreshToken,
    };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async refreshToken(
    refreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Verify refresh token
    let payload: RefreshTokenPayload;

    try {
      payload = jwt.verify(refreshToken, process.env.JWT_SECRET as any) as RefreshTokenPayload // prettier-ignore
    } catch (error) {
      throw new Error('Invalid refresh token');
    }

    // Check if refresh token exists in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: {
        id: payload.tokenId,
        token: refreshToken,
      },
      include: { user: true },
    });

    if (!tokenRecord) {
      throw new Error('Refresh token not found');
    }

    // Check if token is expired
    if (tokenRecord.expiresAt < new Date()) {
      // Delete expired token
      await prisma.refreshToken.delete({
        where: { id: tokenRecord.id },
      });
      throw new Error('Refresh token expired');
    }

    // Delete old refresh token (rotation)
    await prisma.refreshToken.delete({
      where: { id: tokenRecord.id },
    });

    // Generate new tokens
    const tokens = await this.generateTokens(tokenRecord.userId);

    return tokens;
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      const payload = jwt.verify(refreshToken, process.env.JWT_SECRET as any) as RefreshTokenPayload; // prettier-ignore

      // Delete refresh token from database
      await prisma.refreshToken.deleteMany({
        where: {
          userId: payload.userId,
          token: refreshToken,
        },
      });
    } catch (error) {
      // If token invalid, try to delete by token value only
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }
  }

  async changePassword(userId: string, data: ChangePasswordDto): Promise<void> {
    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      data.currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Verify current password
    const isSamePassword = await bcrypt.compare(
      data.newPassword,
      user.password
    );
    if (isSamePassword) {
      throw new Error('New password must be different from current password');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(data.newPassword, 12);

    // Update password in database
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword, updatedAt: new Date() },
    });

    // Invalidate all refresh tokens for security
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  private async generateTokens(
    userId: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Generate access token (short-lived)
    const accessToken = jwt.sign(
      { userId },
      process.env.JWT_SECRET as any,
      { expiresIn: '15m' } // 15 minutes
    );

    // Generate refresh token
    const refreshTokenValue = randomBytes(64).toString('hex');
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 30); // 30 days

    // Save refresh token to database
    const refreshTokenRecord = await prisma.refreshToken.create({
      data: {
        token: refreshTokenValue,
        userId,
        expiresAt: refreshTokenExpiry,
      },
    });

    // Sign refresh token with payload
    const refreshToken = jwt.sign(
      {
        userId,
        tokenId: refreshTokenRecord.id,
      } as RefreshTokenPayload,
      process.env.JWT_SECRET as any,
      { expiresIn: '30d' }
    );

    // Update the refresh token record with the signed token
    await prisma.refreshToken.update({
      where: { id: refreshTokenRecord.id },
      data: { token: refreshToken },
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
