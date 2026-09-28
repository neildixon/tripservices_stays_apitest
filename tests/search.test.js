const request = require('supertest');
const app = require('../src/app');
const { state, guestCounts } = require('./helpers');

const { chainCode, propertyCode, checkIn, checkOut } = state;

// Set by the location search, used by the pagination test
let paginationId = null;

describe('Hotel Search and Details', () => {
  test('search by location returns results', async () => {
    const body = {
      PropertiesQuerySearch: {
        '@type': 'PropertiesQuerySearch',
        CheckInDate: checkIn,
        CheckOutDate: checkOut,
        RoomStayCandidate: [{ GuestCounts: guestCounts(2) }],
        SearchBy: {
          '@type': 'SearchByCity',
          SearchCity: 'NYC',
          SearchRadius: { value: 25, unitOfDistance: 'Miles' },
        },
      },
    };

    const res = await request(app).post('/search/location').send(body);
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);

    // NYC within 25 miles returns more than one page of properties
    paginationId = res.body.PropertiesResponse?.Properties?.Identifier?.value;
    expect(paginationId).toBeTruthy();
  });

  test('search by property ID returns results', async () => {
    const body = {
      PropertiesQuerySpecificPropertyList: {
        '@type': 'PropertiesQuerySpecificPropertyList',
        checkinDate: checkIn,
        checkoutDate: checkOut,
        numberOfGuests: 2,
        PropertyKey: [{ chainCode, propertyCode }],
      },
    };

    const res = await request(app).post('/search/properties').send(body);
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);
  });

  test('hotel details returns property information', async () => {
    const res = await request(app).get('/search/details').query({ chainCode, propertyCode });
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);
  });

  test('search pagination returns a second page of results', async () => {
    expect(paginationId).toBeTruthy();

    const res = await request(app).get(`/search/page/${paginationId}`).query({ pageNumber: 2 });
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);
  });
});
