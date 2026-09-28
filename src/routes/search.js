const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/location', async (req, res) => {
  const response = await apiRequest('post', '/hotel/search/properties/search', req.body);
  res.status(response.status).json(response.data);
});

router.post('/properties', async (req, res) => {
  const response = await apiRequest('post', '/hotel/search/properties', req.body);
  res.status(response.status).json(response.data);
});

router.get('/details', async (req, res) => {
  const response = await apiRequest('get', '/hotel/search/propertiesdetail', undefined, req.query);
  res.status(response.status).json(response.data);
});

router.get('/page/:identifier', async (req, res) => {
  const response = await apiRequest('get', `/hotel/search/properties/${req.params.identifier}`, undefined, req.query);
  res.status(response.status).json(response.data);
});

module.exports = router;
