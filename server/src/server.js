
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '../.env'),
});

// Import application modules only after loading environment variables.
const [{ default: app }, { default: connectDB }, { default: Appointment }] =
  await Promise.all([
    import('./app.js'),
    import('./config/db.js'),
    import('./models/Appointment.js'),
  ]);

const PORT = process.env.PORT || 8080;

const startServer = async () => {
  try {
    await connectDB();

    console.log('\nMongoDB connection established.');

    try {
      const indexes = await Appointment.collection.indexes();

      console.log('\n========== APPOINTMENT INDEXES ==========');
      console.dir(indexes, { depth: null });
      console.log('=========================================\n');
    } catch (indexError) {
      console.error(
        'Could not inspect Appointment indexes:',
        indexError.message
      );
    }

    const server = app.listen(PORT, () => {
      console.log(`NabhaCare server running on port ${PORT}`);
      console.log(`API: http://localhost:${PORT}/api`);
    });

    server.on('error', (error) => {
      console.error('Express server error:', error.message);
      process.exit(1);
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
