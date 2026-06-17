const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/availability/catalogofferingshospitality', req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.get('/page/:identifier', async (req, res, next) => {
  try {
    const { pageNumber = 2 } = req.query;
    const response = await apiRequest('get', `/hotel/availability/catalogofferingshospitality/${req.params.identifier}?pageNumber=${pageNumber}`);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
