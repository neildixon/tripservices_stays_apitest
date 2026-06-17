require('dotenv').config();
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../src/app');

const statePath = path.join(__dirname, 'state.json');

function readState() {
  try {
    return JSON.parse(fs.readFileSync(statePath, 'utf8'));
  } catch {
    return {};
  }
}

function saveState(data) {
  const current = readState();
  fs.writeFileSync(statePath, JSON.stringify({ ...current, ...data }, null, 2));
}

const CHECK_IN = '2026-07-15';
const CHECK_OUT = '2026-07-17';

describe('Hotel Availability', () => {
  test('availability returns room/rate options and persists offerId', async () => {
    const { chainCode, propertyCode } = readState();
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();

    const body = {
      CatalogOfferingsQueryRequest: {
        '@type': 'CatalogOfferingsRequestHospitality',
        CatalogOfferingsRequest: [
          {
            '@type': 'CatalogOfferingsRequestHospitality',
            StayDates: { start: CHECK_IN, end: CHECK_OUT },
            HotelSearchCriterion: {
              '@type': 'HotelSearchCriterion',
              PropertyRequest: [
                {
                  '@type': 'PropertyRequest',
                  PropertyKey: { chainCode, propertyCode },
                },
              ],
              RoomStayCandidates: {
                RoomStayCandidate: [
                  {
                    GuestCounts: {
                      '@type': 'GuestCounts',
                      GuestCount: [{ '@type': 'GuestCount', count: 2, ageQualifyingCode: '10' }],
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    };

    const res = await request(app).post('/availability').send(body);
    expect(res.status).toBe(200);

    const offerings = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings;
    expect(offerings).toBeTruthy();

    const offers = offerings.CatalogOffering;
    expect(Array.isArray(offers)).toBe(true);
    expect(offers.length).toBeGreaterThan(0);

    const offerId = offers[0].id;
    expect(offerId).toBeTruthy();

    saveState({ offerId, offer: offers[0] });

    const availabilityPaginationId = offerings.Identifier?.value;
    if (availabilityPaginationId) saveState({ availabilityPaginationId });
  });

  test('availability pagination returns additional results', async () => {
    const { availabilityPaginationId } = readState();
    if (!availabilityPaginationId) {
      console.log('No availability pagination identifier — fewer than 100 rates returned');
      return;
    }

    const res = await request(app).get(`/availability/page/${availabilityPaginationId}?pageNumber=2`);
    expect(res.status).toBe(200);

    const offers = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings?.CatalogOffering;
    expect(Array.isArray(offers)).toBe(true);
    expect(offers.length).toBeGreaterThan(0);
  });
});
