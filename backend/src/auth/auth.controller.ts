import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common'; // <-- Import Res
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { Response } from 'express'; // <-- Import Response from express

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() req) { /* ... */ }

  // Update this entire method
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req, @Res() res: Response) {
    const validatedUser = await this.authService.validateUser(req.user);
    const { accessToken } = this.authService.login(validatedUser);

    // Redirect back to the frontend with the token
    // The frontend will be responsible for grabbing this token from the URL
    res.redirect(`http://localhost:3000/auth/callback?token=${accessToken}`);
  }
}