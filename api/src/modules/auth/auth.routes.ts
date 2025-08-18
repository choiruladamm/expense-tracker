import { Router } from 'express';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { authMiddleware } from './auth.middleware';
import { validateDto } from '@/shared/middlewares/validation.middleware';
import { ChangePasswordSchema, LoginSchema, RegisterSchema } from './auth.dto';

const router = Router();

// dependency injection
const authService = new AuthService()
const authController = new AuthController(authService)

router.post('/register', validateDto(RegisterSchema), authController.register);
router.post('/login', validateDto(LoginSchema), authController.login);

router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);

// protected routes
router.get('/profile', authMiddleware, authController.profile);
router.put('/change-password', authMiddleware, validateDto(ChangePasswordSchema), authController.changePassword);

// mock
router.post('/generate-mock-data', authMiddleware, authController.generateMockData);
router.delete('/clear-mock-data', authMiddleware, authController.clearMockData);

export default router;
