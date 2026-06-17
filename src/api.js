require('dotenv').config();
const axios = require('axios');
const { getToken } = require('./auth');

async function apiRequest(method, path, data) {
  const token = await getToken();
  return axios({
    method,
    url: `${process.env.BASE_URL}${path}`,
    headers: {
      Authorization: `Bearer ${token}`,
      'XAUTH_TRAVELPORT_ACCESSGROUP': process.env.XAUTH_TRAVELPORT_ACCESSGROUP_1G,
      'Content-Type': 'application/json',
      'Accept-Encoding': 'gzip, deflate',
    },
    data,
  });
}

module.exports = { apiRequest };
