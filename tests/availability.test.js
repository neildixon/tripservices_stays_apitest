const request = require('supertest');
const app = require('../src/app');
const { state, availabilityQuery } = require('./helpers');

// Set by the availability query when results span more than one page
let paginationId = null;

describe('Hotel Availability', () => {
  test('availability returns room/rate options', async () => {
    const res = await request(app).post('/availability').send(availabilityQuery(state));
    expect(res.status).toBe(200);

    const offerings = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings;
    expect(offerings).toBeTruthy();

    const offers = offerings.CatalogOffering;
    expect(Array.isArray(offers)).toBe(true);
    expect(offers.length).toBeGreaterThan(0);
    expect(offers[0].id).toBeTruthy();

    // A pagination identifier is returned only when results span multiple pages
    paginationId = offerings.Identifier?.value;
    expect(Boolean(paginationId)).toBe(offerings.numberOfPages > 1);
  });

  test('availability pagination returns additional results', async () => {
    if (!paginationId) {
      // Pre-production returns all rates for up to 10 properties in a single page
      console.log('Availability returned a single page — pagination endpoint not exercised');
      return;
    }

    const res = await request(app).get(`/availability/page/${paginationId}`).query({ pageNumber: 2 });
    expect(res.status).toBe(200);

    const offers = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings?.CatalogOffering;
    expect(Array.isArray(offers)).toBe(true);
    expect(offers.length).toBeGreaterThan(0);
  });
});
