// Must be the first import, so .env is loaded before other files read process.env.
import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, (err) => {
  // Express 5 passes startup errors here, e.g. when the port is already in use.
  if (err) {
    console.error(`Could not start server: ${err.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});
