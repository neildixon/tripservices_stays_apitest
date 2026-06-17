const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/location', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/search/properties/search', req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.post('/properties', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/search/properties', req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.get('/details', async (req, res, next) => {
  try {
    const { chainCode, propertyCode, ImageSize } = req.query;
    let path = `/hotel/search/propertiesdetail?chainCode=${chainCode}&propertyCode=${propertyCode}`;
    if (ImageSize) path += `&ImageSize=${ImageSize}`;
    const response = await apiRequest('get', path);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.get('/page/:identifier', async (req, res, next) => {
  try {
    const { pageNumber = 2 } = req.query;
    const response = await apiRequest('get', `/hotel/search/properties/${req.params.identifier}?pageNumber=${pageNumber}`);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
