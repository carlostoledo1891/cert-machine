# Swell · Florianópolis forecast lab

[Live laboratory](https://carlostoledo.co/swell/) · [Summary feed](https://raw.githubusercontent.com/carlostoledo1891/cert-machine/swell-field/lab-v1.json)

The page follows a forecasting experiment launched on 14 December 2026. It compares an error correction against raw ECMWF forecasts. The principal question is whether the correction reduces next-day offshore wave error. The harder test asks whether an adjusted two-day forecast beats the raw forecast issued a day later.

## Run the page

From the repository root, run `node apps/swell/build.js`. The command runs the window, Swell and lab checks and writes only `site/swell/index.html` and `site/swell/app.js`. Serve `site/` with a local web server and open `/swell/`. The page reads a small JSON summary from the existing `swell-field` branch. It checks for updates every five minutes while visible. If the request fails, the last successful local reading or the opening forecast is displayed as a saved forecast with its issue date. The branch's old `today.json` is a historical artifact.

The chart shows significant wave height at 27.50° S, 48.25° W. Each series uses the day's 00 UTC run at six-hour steps from +36 to +84 hours. The first 24 hours start at 09:00 in Florianópolis. Each day has a separate offset. Use a pointer, touch or arrow keys to inspect the chart.

## Reading the results

Every evening an external process locks the forecasts and updates the summary. It averages observed minus raw errors within a measured day. The next offset is the sum of up to 30 of those daily errors divided by the number of days plus ten. The calculation uses only observations already available at issue time. The offshore replay, 8 October to 7 November 2026, supplies initial errors. Airport wind starts uncorrected. Live scores exclude the replay.

For verification we match each satellite point to the nearest ocean grid cell within 20 km, with at least five points per pass within 100 km of the study site. We interpolate at pass midpoint and average the same points for both forecasts and observations. The early test requires an exact match between passes and the points used for each forecast. The score is mean absolute error per pass. Each table also reports signed bias, misses and false alarms. A single-day sensitivity check indicates whether removing a whole day could reverse the ordering.

The first formal review requires 60 measured next-day offshore windows. The targets are at least 10% lower mean absolute error at equal lead and a positive gain against the later raw forecast. Both paired week-bootstrap 95% intervals must exclude zero in the favorable direction. No claims of superiority follow from the historical replay.

The 09:00 airport comparison uses the routine SBFL report. The modeled breaking heights at Joaquina and Campeche cannot be scored without paired observations at the beaches. These are research forecasts only.

## Inputs

[ECMWF open data](https://www.ecmwf.int/en/forecasts/datasets/open-data) (CC BY 4.0), NOAA GFS-Wave, NOAA CoastWatch RADS and Iowa Environmental Mesonet. See [chart and depth licensing](data/LICENSE-DHN.md) for the island model. The historical model, scenarios, probes, forecast builder and pinned inputs remain available for reproducibility. The laboratory uses the two seaward estimates from that model.
