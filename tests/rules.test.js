const request = require('supertest');
const app = require('../src/app');
const { state, guestCounts, availabilityQuery } = require('./helpers');

const { chainCode, propertyCode, checkIn, checkOut } = state;

// Fresh offer fetched at suite start — guarantees a TVPT (GDS-native) rate suitable for buildfromrequest
let rulesOffer = null;

beforeAll(async () => {
  const res = await request(app).post('/availability').send(availabilityQuery(state));
  const offers = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings?.CatalogOffering || [];
  // buildfromrequest requires a GDS-native rate; prefer TVPT authority
  rulesOffer = offers.find(o => o.Identifier?.authority === 'TVPT') || offers[0];
});

describe('Hotel Rules', () => {
  test('rules returned for reference payload', async () => {
    expect(rulesOffer).toBeTruthy();

    const body = {
      OfferQueryBuildFromCatalogOffering: {
        '@type': 'OfferQueryBuildFromCatalogOffering',
        BuildFromCatalogOfferingHospitality: {
          '@type': 'BuildFromCatalogOfferingHospitality',
          CatalogOfferingIdentifier: { value: rulesOffer.id },
        },
      },
    };

    const res = await request(app).post('/rules/reference').send(body);
    expect(res.status).toBe(200);
    expect(res.body.OfferHospitalityResponse?.Offer).toBeTruthy();
  });

  test('rules returned for full payload', async () => {
    expect(rulesOffer).toBeTruthy();

    const bookingCode = rulesOffer.ProductOptions?.[0]?.Product?.[0]?.bookingCode;
    const authorityMap = { TVPT: 'Travelport', BKNG: 'Booking', ETGR: 'EmergingTravel' };
    const hotelAggregator = authorityMap[rulesOffer.Identifier?.authority] || 'Travelport';

    const body = {
      OfferQueryHospitalityRequest: {
        '@type': 'OfferQueryHospitalityRequest',
        checkinDate: checkIn,
        checkoutDate: checkOut,
        numberOfGuests: 2,
        bookingCode,
        HotelAggregator: hotelAggregator,
        PropertyKey: { chainCode, propertyCode },
        RoomStayCandidates: { RoomStayCandidate: [{ GuestCounts: guestCounts(2) }] },
      },
    };

    const res = await request(app).post('/rules/full').send(body);
    expect(res.status).toBe(200);
    expect(res.body.OfferHospitalityResponse?.Offer).toBeTruthy();
  });
});
