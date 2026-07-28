const express = require('express');
const router = express.Router();
const availability = require('../../availability.json');

router.get('/availability', (req, res) => {
  res.json(availability);
});

module.exports = router;
