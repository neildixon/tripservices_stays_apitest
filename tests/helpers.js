const fs = require('fs');
const path = require('path');

// Seeded by tests/globalSetup.js before any test file runs
const state = JSON.parse(fs.readFileSync(path.join(__dirname, 'state.json'), 'utf8'));

function guestCounts(count) {
  return { '@type': 'GuestCounts', GuestCount: [{ '@type': 'GuestCount', count, ageQualifyingCode: '10' }] };
}

function availabilityQuery({ chainCode, propertyCode, checkIn, checkOut }) {
  return {
    CatalogOfferingsQueryRequest: {
      '@type': 'CatalogOfferingsRequestHospitality',
      CatalogOfferingsRequest: [{
        '@type': 'CatalogOfferingsRequestHospitality',
        StayDates: { start: checkIn, end: checkOut },
        HotelSearchCriterion: {
          '@type': 'HotelSearchCriterion',
          PropertyRequest: [{ '@type': 'PropertyRequest', PropertyKey: { chainCode, propertyCode } }],
          RoomStayCandidates: { RoomStayCandidate: [{ GuestCounts: guestCounts(2) }] },
        },
      }],
    },
  };
}

module.exports = { state, guestCounts, availabilityQuery };
