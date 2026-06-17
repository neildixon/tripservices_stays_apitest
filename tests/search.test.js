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

describe('Hotel Search and Details', () => {
  test('search by location returns results and persists propertyId', async () => {
    const body = {
      PropertiesQuerySearch: {
        '@type': 'PropertiesQuerySearch',
        CheckInDate: CHECK_IN,
        CheckOutDate: CHECK_OUT,
        RoomStayCandidate: [
          {
            GuestCounts: {
              '@type': 'GuestCounts',
              GuestCount: [{ '@type': 'GuestCount', count: 2, ageQualifyingCode: '10' }],
            },
          },
        ],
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

    // Prefer an Open property for downstream availability tests; fall back to first
    const openProperty = properties.find(p => p.availability === 'Open') || properties[0];
    const chainCode = openProperty.Property?.PropertyKey?.chainCode;
    const propertyCode = openProperty.Property?.PropertyKey?.propertyCode;
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();

    saveState({ chainCode, propertyCode });

    const paginationId = res.body.PropertiesResponse?.Properties?.Identifier?.value;
    if (paginationId) saveState({ paginationId });
  });

  test('search by property ID returns results', async () => {
    const { chainCode, propertyCode } = readState();
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();

    const body = {
      PropertiesQuerySpecificPropertyList: {
        '@type': 'PropertiesQuerySpecificPropertyList',
        checkinDate: CHECK_IN,
        checkoutDate: CHECK_OUT,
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
    const { chainCode, propertyCode } = readState();
    expect(chainCode).toBeTruthy();
    expect(propertyCode).toBeTruthy();

    const res = await request(app)
      .get(`/search/details?chainCode=${chainCode}&propertyCode=${propertyCode}`);
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);
  });

  test('search pagination returns a second page of results', async () => {
    const { paginationId } = readState();
    if (!paginationId) {
      console.log('No pagination identifier available — search returned fewer than 100 results');
      return;
    }

    const res = await request(app).get(`/search/page/${paginationId}?pageNumber=2`);
    expect(res.status).toBe(200);

    const properties = res.body.PropertiesResponse?.Properties?.PropertyInfo;
    expect(Array.isArray(properties)).toBe(true);
    expect(properties.length).toBeGreaterThan(0);

    saveState({ paginationId: res.body.PropertiesResponse?.Properties?.Identifier?.value || paginationId });
  }, 30000);
});
