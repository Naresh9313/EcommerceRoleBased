
require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ecommerce API is running successfully 🚀",
  });
});

// Connect database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(
      `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });
});
