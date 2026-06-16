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
      'XAUTH-Travelport-Accessgroup': process.env.XAUTH_TRAVELPORT_ACCESSGROUP_1G,
      'Content-Type': 'application/json',
    },
    data,
  });
}

module.exports = { apiRequest };
