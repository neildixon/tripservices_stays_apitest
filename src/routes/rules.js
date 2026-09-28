const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/reference', async (req, res) => {
  const response = await apiRequest('post', '/hotel/rules/offershospitality/buildfromcatalogoffering', req.body);
  res.status(response.status).json(response.data);
});

router.post('/full', async (req, res) => {
  const response = await apiRequest('post', '/hotel/rules/offershospitality/buildfromrequest', req.body);
  res.status(response.status).json(response.data);
});

module.exports = router;
