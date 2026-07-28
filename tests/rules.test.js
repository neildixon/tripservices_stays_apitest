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

// Fresh offer fetched at suite start — guarantees a TVPT (GDS-native) rate suitable for buildfromrequest
let rulesOffer = null;

beforeAll(async () => {
  const { chainCode, propertyCode, checkIn, checkOut } = readState();
  if (!chainCode || !propertyCode) return;

  const body = {
    CatalogOfferingsQueryRequest: {
      '@type': 'CatalogOfferingsRequestHospitality',
      CatalogOfferingsRequest: [{
        '@type': 'CatalogOfferingsRequestHospitality',
        StayDates: { start: checkIn, end: checkOut },
        HotelSearchCriterion: {
          '@type': 'HotelSearchCriterion',
          PropertyRequest: [{ '@type': 'PropertyRequest', PropertyKey: { chainCode, propertyCode } }],
          RoomStayCandidates: {
            RoomStayCandidate: [{ GuestCounts: { '@type': 'GuestCounts', GuestCount: [{ '@type': 'GuestCount', count: 2, ageQualifyingCode: '10' }] } }],
          },
        },
      }],
    },
  };

  const res = await request(app).post('/availability').send(body);
  const offers = res.body.CatalogOfferingsHospitalityResponse?.CatalogOfferings?.CatalogOffering || [];
  // buildfromrequest requires a GDS-native rate; prefer TVPT authority
  rulesOffer = offers.find(o => o.Identifier?.authority === 'TVPT') || offers[0];
}, 30000);

describe('Hotel Rules', () => {
  test('rules returned for reference payload', async () => {
    expect(rulesOffer).toBeTruthy();
    const offerId = rulesOffer.id;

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
    const { chainCode, propertyCode, checkIn, checkOut } = readState();
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();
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
