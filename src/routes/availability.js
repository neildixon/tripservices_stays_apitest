const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/', async (req, res) => {
  const response = await apiRequest('post', '/hotel/availability/catalogofferingshospitality', req.body);
  res.status(response.status).json(response.data);
});

router.get('/page/:identifier', async (req, res) => {
  const response = await apiRequest('get', `/hotel/availability/catalogofferingshospitality/${req.params.identifier}`, undefined, req.query);
  res.status(response.status).json(response.data);
});

module.exports = router;
