import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { authRouter, walletRouter, initWallet } from './projects/wallet/index.js';
import { chefRouter } from './projects/chef/index.js';

dotenv.config();
const mongoString: string = process.env.MONGO_URL || '/';
const app = express();
const PORT = process.env.PORT || 8081;

initWallet();

// connect to mongoose
mongoose.connect(mongoString);

const database = mongoose.connection;

database.on('error', (error) => {
  console.log(error);
});

database.once('connected', () => {
  console.log('Database Connected');
});

// Railway (and most PaaS) sit behind one proxy: needed for real client IPs
app.set('trust proxy', 1);
app.use(express.json()); // for parsing application/json
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// *** projects (v1) ***
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/wallet', walletRouter);
app.use('/api/v1/chef', chefRouter);

app.listen(PORT, () => {
  console.log(`API is listening on port ${PORT}`);
});
