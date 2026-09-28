const express = require('express');
const router = express.Router();
const { apiRequest } = require('../api');

router.post('/build', async (req, res) => {
  const response = await apiRequest('post', '/hotel/book/reservations/build', req.body, req.query);
  res.status(response.status).json(response.data);
});

router.post('/passive', async (req, res) => {
  const response = await apiRequest('post', '/hotel/book/reservations/passive', req.body);
  res.status(response.status).json(response.data);
});

router.post('/', async (req, res) => {
  const response = await apiRequest('post', '/hotel/book/reservations', req.body, req.query);
  res.status(response.status).json(response.data);
});

router.get('/:identifier', async (req, res) => {
  const response = await apiRequest('get', `/hotel/book/reservations/${req.params.identifier}`, undefined, req.query);
  res.status(response.status).json(response.data);
});

router.put('/:identifier/cancel', async (req, res) => {
  const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/canceloffer`, req.body, req.query);
  res.status(response.status).json(response.data);
});

router.put('/:identifier/passive', async (req, res) => {
  const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/passive`, req.body);
  res.status(response.status).json(response.data);
});

router.put('/:identifier/passiveupdate', async (req, res) => {
  const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}/passiveupdate`, req.body);
  res.status(response.status).json(response.data);
});

router.put('/:identifier', async (req, res) => {
  const response = await apiRequest('put', `/hotel/book/reservations/${req.params.identifier}`, req.body);
  res.status(response.status).json(response.data);
});

module.exports = router;
