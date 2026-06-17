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

const CHECK_IN = '2026-07-15';
const CHECK_OUT = '2026-07-17';

describe('Hotel Rules', () => {
  test('rules returned for reference payload', async () => {
    const { offerId } = readState();
    expect(offerId).toBeTruthy();

    const body = {
      OfferQueryBuildFromCatalogOffering: {
        '@type': 'OfferQueryBuildFromCatalogOffering',
        BuildFromCatalogOfferingHospitality: {
          '@type': 'BuildFromCatalogOfferingHospitality',
          CatalogOfferingIdentifier: { value: offerId },
        },
      },
    };

    const res = await request(app).post('/rules/reference').send(body);
    expect(res.status).toBe(200);

    const offer = res.body.OfferHospitalityResponse?.Offer;
    expect(offer).toBeTruthy();
  });

  test('rules returned for full payload', async () => {
    const { chainCode, propertyCode, offer } = readState();
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();
    expect(offer).toBeTruthy();

    const bookingCode = offer.ProductOptions?.[0]?.Product?.[0]?.bookingCode;
    const authorityMap = { TVPT: 'Travelport', BKNG: 'Booking', ETGR: 'EmergingTravel' };
    const hotelAggregator = authorityMap[offer.Identifier?.authority] || 'Travelport';

    const body = {
      OfferQueryHospitalityRequest: {
        '@type': 'OfferQueryHospitalityRequest',
        checkinDate: CHECK_IN,
        checkoutDate: CHECK_OUT,
        numberOfGuests: 2,
        bookingCode,
        HotelAggregator: hotelAggregator,
        PropertyKey: { chainCode, propertyCode },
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
    };

    const res = await request(app).post('/rules/full').send(body);
    expect(res.status).toBe(200);

    const ruleOffer = res.body.OfferHospitalityResponse?.Offer;
    expect(ruleOffer).toBeTruthy();
  });
});
