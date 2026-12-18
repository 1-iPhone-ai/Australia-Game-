# XBRL cross-check of the historical dataset (18 Dec 2026)

`data/nvidia_annual_FY2015_FY2026.csv` was built from 10-K documents on www.sec.gov.
Once data.sec.gov was reachable it was checked against SEC company facts
(`https://data.sec.gov/api/xbrl/companyfacts/CIK0001045810.json`, 10-K, full-year periods)
for revenue, gross profit, R&D, operating income, net income, operating cash flow,
capex and stock-based compensation.

Result: 89 values compared, 0 differences above max($1M, 0.5%).
Fiscal years or fields without a matching XBRL fact were not compared.
