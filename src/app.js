require('dotenv').config();
const express = require('express');
const searchRouter = require('./routes/search');
const availabilityRouter = require('./routes/availability');
const rulesRouter = require('./routes/rules');
const reservationsRouter = require('./routes/reservations');
const mockRouter = require('./routes/mock');

const app = express();
app.use(express.json());

app.use('/search', searchRouter);
app.use('/availability', availabilityRouter);
app.use('/rules', rulesRouter);
app.use('/reservations', reservationsRouter);
app.use('/mock', mockRouter);

app.use((err, req, res, next) => {
  const status = err.response?.status || 500;
  const data = err.response?.data || { message: err.message };
  res.status(status).json(data);
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
