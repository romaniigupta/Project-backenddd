// backend/services/holidayService.js

const axios = require('axios');
const HolidayCache = require('../models/HolidayCache');
const CountriesCache = require('../models/CountriesCache');

const CALENDARIFIC_KEY = 'qLhXhmIfEMCwlL2sCL6rlv5dUjgw8eV5'; 
const NAGER_BASE = 'https://date.nager.at/api/v3';
const AXIOS_TIMEOUT = 10000; 
const CACHE_TTL_HOURS = 24; 
const COUNTRIES_TTL_HOURS = 24 * 7; 

const nagerAxios = axios.create({ baseURL: NAGER_BASE, timeout: AXIOS_TIMEOUT });

function isStale(fetchedAt, ttlHours) {
  if (!fetchedAt) return true;
  const ageMs = Date.now() - new Date(fetchedAt).getTime();
  return ageMs > ttlHours * 3600 * 1000;
}

async function getPublicHolidays(countryCode, year) {
  if (!countryCode || !year) throw new Error('countryCode and year are required');

  const cc = countryCode.toUpperCase();
  const yr = parseInt(year, 10);

  let cache = await HolidayCache.findOne({ countryCode: cc, year: yr }).lean();
  if (cache && !isStale(cache.fetchedAt, CACHE_TTL_HOURS)) {
    return cache.holidays;
  }

  let holidays = [];

  try {
    if (cc === 'IN') {
      // Calendarific API for India
      const res = await axios.get('https://calendarific.com/api/v2/holidays', {
        params: {
          api_key: CALENDARIFIC_KEY,
          country: 'IN',
          year: yr
        }
      });

      holidays = (res.data?.response?.holidays || []).map(h => ({
        date: h.date.iso,
        localName: h.name,
        name: h.name,
        countryCode: 'IN'
      }));
    } else {
      // Nager.Date API for other countries
      const res = await nagerAxios.get(`/PublicHolidays/${yr}/${cc}`);
      holidays = Array.isArray(res.data) ? res.data : [];
    }

    // Save to cache
    await HolidayCache.findOneAndUpdate(
      { countryCode: cc, year: yr },
      { $set: { holidays, fetchedAt: new Date() } },
      { upsert: true }
    );

    return holidays;
  } catch (err) {
    // fallback to stale cache if exists
    if (cache && cache.holidays) return cache.holidays;
    throw new Error(`Failed to fetch public holidays: ${err.message}`);
  }
}

// Get available countries list
async function getAvailableCountries() {
  const KEY = 'NAGER_AVAILABLE_COUNTRIES';
  let cache = await CountriesCache.findOne({ key: KEY }).lean();
  let countries = [];

  if (cache && !isStale(cache.fetchedAt, COUNTRIES_TTL_HOURS)) {
    countries = cache.countries || [];
  } else {
    try {
      const res = await nagerAxios.get('/AvailableCountries');
      countries = Array.isArray(res.data) ? res.data : [];
      await CountriesCache.findOneAndUpdate(
        { key: KEY },
        { $set: { countries, fetchedAt: new Date() } },
        { upsert: true }
      );
    } catch (err) {
      if (cache && cache.countries) countries = cache.countries;
      else throw new Error(`Failed to fetch available countries: ${err.message}`);
    }
  }

  // Always include India
  if (!countries.find(c => c.countryCode === 'IN')) {
    countries.push({ countryCode: 'IN', name: 'India' });
  }

  return countries;
}

module.exports = {
  getPublicHolidays,
  getAvailableCountries
};
