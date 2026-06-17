const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

function buildQueryString(query) {
  const qs = new URLSearchParams(query).toString();
  return qs ? `?${qs}` : '';
}

router.post('/build', async (req, res, next) => {
  try {
    const qs = buildQueryString(req.query);
    const response = await apiRequest('post', `/hotel/book/reservations/build${qs}`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    next(err);
  }
});

router.post('/passive', async (req, res, next) => {
  try {
    const response = await apiRequest('post', '/hotel/book/reservations/passive', req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const qs = buildQueryString(req.query);
    const response = await apiRequest('post', `/hotel/book/reservations${qs}`, req.body);
    res.status(response.status).json(response.data);
  } catch (err) {
    next(err);
  }
});

router.get('/:identifier', async (req, res, next) => {
  try {
    const qs = buildQueryString(req.query);
    const response = await apiRequest('get', `/hotel/book/reservations/${req.params.identifier}${qs}`);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.put('/:identifier/cancel', async (req, res, next) => {
  try {
    const qs = buildQueryString(req.query);
    const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/canceloffer${qs}`, req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.put('/:identifier/passive', async (req, res, next) => {
  try {
    const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/passive`, req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.put('/:identifier/passiveupdate', async (req, res, next) => {
  try {
    const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/passiveupdate`, req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

router.put('/:identifier', async (req, res, next) => {
  try {
    const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}`, req.body);
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
