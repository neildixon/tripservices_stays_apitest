const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');

const statePath = path.join(__dirname, 'state.json');

module.exports = async function globalSetup() {
  const res = await request(app).get('/mock/availability');
  const { searchCriteria, properties } = res.body;

  const today = new Date().toISOString().slice(0, 10);
  if (searchCriteria.checkIn < today) {
    throw new Error(`availability.json checkIn ${searchCriteria.checkIn} is in the past — update availability.json`);
  }

  const [property] = properties;

  fs.writeFileSync(statePath, JSON.stringify({
    chainCode: property.chainCode,
    propertyCode: property.propertyCode,
    checkIn: searchCriteria.checkIn,
    checkOut: searchCriteria.checkOut,
  }, null, 2));
};
