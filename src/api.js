const axios = require('axios');
const { getToken } = require('./auth');

async function apiRequest(method, path, data, params) {
  const token = await getToken();
  return axios({
    method,
    url: `${process.env.BASE_URL}${path}`,
    headers: {
      Authorization: `Bearer ${token}`,
      'XAUTH_TRAVELPORT_ACCESSGROUP': process.env.XAUTH_TRAVELPORT_ACCESSGROUP,
      'Content-Type': 'application/json',
      'Accept-Encoding': 'gzip, deflate',
    },
    data,
    params,
  });
}

module.exports = { apiRequest };
