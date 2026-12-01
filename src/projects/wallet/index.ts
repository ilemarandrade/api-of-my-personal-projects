import authRouter from './routes/auth.js';
import walletRouter from './routes/wallet.js';
import { transporter } from './utils/sendEmail.js';

// verify SMTP connection used by password recovery emails
export function initWallet(): void {
  transporter.verify(function (error) {
    if (error) {
      console.log(error);
    } else {
      console.log('Server is ready to take our messages');
    }
  });
}

export { authRouter, walletRouter };
