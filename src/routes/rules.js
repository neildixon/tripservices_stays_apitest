const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/reference', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/rules/offershospitality/buildfromcatalogoffering', req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.post('/full', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/rules/offershospitality/buildfromrequest', req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
