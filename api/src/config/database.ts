import mongoose from 'mongoose';
import { env } from './env';

export const connectDatabase = async () => {
  try {
    await mongoose.connect(env.mongodbUri);

    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

//temporary
// export const connectDatabase = async () => {
//   try {
//     await mongoose.connect(env.mongodbUri);

//     const hello = await mongoose.connection.db?.admin().command({
//       hello: 1,
//     });

//     console.log('MongoDB connected successfully');

//     console.log('MongoDB topology:', {
//       setName: hello?.setName,
//       hosts: hello?.hosts,
//       primary: hello?.primary,
//       msg: hello?.msg,
//     });
//   } catch (error) {
//     console.error('MongoDB connection failed:', error);
//     process.exit(1);
//   }
// };
