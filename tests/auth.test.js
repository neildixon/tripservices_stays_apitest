const { getToken } = require('../src/auth');

describe('Authentication', () => {
  test('fetches a valid access token', async () => {
    const token = await getToken();
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(0);
  });

  test('returns cached token on second call without re-authenticating', async () => {
    const token1 = await getToken();
    const token2 = await getToken();
    expect(token1).toBe(token2);
  });
});
