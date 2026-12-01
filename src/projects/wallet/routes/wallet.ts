import express from 'express';
import walletController from '../controllers/walletControllers.js';
import verifyUserToken from '../middlewares/verify_user_token.js';

const router = express.Router();

router.use(verifyUserToken);

router.get('/check_balance', walletController.check_balance);

router.get('/movements', walletController.movements);

router.put('/recharge', walletController.recharge);

router.put('/pay', walletController.pay);

router.put('/delete_movement', walletController.delete_movement);

export default router;
