

const express = require('express');
const router = express.Router();
const { getPublicHolidays, getAvailableCountries } = require('../services/holidayService');

router.get('/', async (req, res) => {
  const { country, year } = req.query;

  if (!country || !year) {
    return res.status(400).json({ error: 'country and year are required' });
  }

  try {
    const holidays = await getPublicHolidays(country, year);
    res.json(holidays);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/countries', async (req, res) => {
  try {
    const countries = await getAvailableCountries();
    res.json(countries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
