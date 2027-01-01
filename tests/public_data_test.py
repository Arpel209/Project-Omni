"""Verify matched periods and preservation of the last successful market snapshot."""
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import public_data as public


class PublicDataTests(unittest.TestCase):
    def test_retail_requires_complete_windows(self):
        months = public.month_window('2026-08')
        self.assertEqual((months[0], months[11], months[12], months[-1]),
                         ('2026-08', '2025-09', '2025-08', '2024-09'))
        records = [
            {'REF_DATE': month, 'GEO': geo, 'VALUE': str(120 if i < 12 else 100),
             'North American Industry Classification System (NAICS)': 'Retail trade [44-45]',
             'Sales': 'Total retail sales', 'Adjustments': 'Seasonally adjusted'}
            for geo, code in public.RETAIL_GEOGRAPHIES.items() if len(code) == 2
            for i, month in enumerate(months)
        ]
        result = public.retail_observations(records, '2026-08')
        self.assertEqual(result['annual']['ON'], 20)
        self.assertEqual(result['monthly']['QC'], 20)
        with self.assertRaises(ValueError):
            public.retail_observations(records[1:], '2026-08')
        with self.assertRaises(ValueError):
            public.retail_observations(records + records[:1], '2026-08')

    def test_yields_require_both_terms_on_the_same_day(self):
        payload = {'observations': [
            {'d': '2026-12-29', 'V39053': {'v': '3.43'}, 'V39055': {'v': '3.74'}},
            {'d': '2026-12-30', 'V39053': {'v': '3.40'}},
        ]}
        self.assertEqual(public.observations(payload), [['2026-12-29', 3.43, 3.74]])

    def test_refresh_failure_retains_verified_values(self):
        original = {
            'bonds': {'checked': None, 'rows': [['2026-12-30', 3.40, 3.72]]},
            'retail': {'checked': None, 'end': public.RETAIL_END,
                       'monthly': {'ON': 6.4}, 'annual': {'ON': 3.26}},
        }
        data = json.loads(json.dumps(original))
        with patch.object(public, 'fetch', side_effect=OSError('test failure')):
            public.refresh(data, '2027-01-02')
        for key in ('retail', 'bonds'):
            self.assertEqual(data[key].pop('checked'), {'date': '2027-01-02', 'ok': None})
            original[key].pop('checked')
            self.assertEqual(data[key], original[key])

    def test_census_uses_each_dissemination_area_once(self):
        centre, far = '2021S051235000001', '2021S051235000002'
        columns = ['DAUID_ADIDU', 'DADGUID_ADIDUGD', 'DARPLAT_ADLAT', 'DARPLONG_ADLONG']
        geography = [
            dict(zip(columns, values))
            for values in [('35000001', centre, '43.65601', '-79.43524'),
                           ('35000001', centre, '43.65601', '-79.43524'),
                           ('35000002', far, '43.69201', '-79.43524')]
        ]
        records = [
            {'DGUID': uid, 'CHARACTERISTIC_NAME': characteristic, 'C1_COUNT_TOTAL': amount}
            for uid, population in [(centre, '400'), (far, '600')]
            for characteristic, amount in [
                ('Population, 2021', population), ('0 to 14 years', '50'),
                ('65 years and over', '80'),
                ('Total - Private households by household size - 100% data', '100'),
                ('Median total income of household in 2020 ($)', '85,000'),
            ]
        ]
        three, five = public.census_radii(geography, records)['pmz-dufferin-mall']
        self.assertEqual((three['population'], five['population']), (400, 1000))
        self.assertEqual(five['income'], 85000)
        self.assertEqual(three['age65'], 20)


if __name__ == '__main__':
    unittest.main()
