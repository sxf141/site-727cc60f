// Interactive China High-Speed Rail Toolkit (/trains/).
// 1) 15-day Railway 12306 ticket release date calculator.
// 2) Filterable corridor table (duration, 2nd-class CNY/USD fare, frequency).
// 3) Transparent, ad-free Railway 12306 vs. Trip.com comparison.
"use client";

import { useMemo, useState } from "react";
import { HSR_CORRIDORS, STATION_RELEASE_URL, hsrBookingOpenDate } from "@/lib/trip-planner";

export function TrainsTool() {
  const [departureDate, setDepartureDate] = useState("");
  const [cityFilter, setCityFilter] = useState("");

  const releaseDate = useMemo(
    () => (departureDate ? hsrBookingOpenDate(departureDate) : null),
    [departureDate],
  );

  const corridors = useMemo(() => {
    const q = cityFilter.trim().toLowerCase();
    if (!q) return HSR_CORRIDORS;
    return HSR_CORRIDORS.filter(
      (c) => c.from.toLowerCase().includes(q) || c.to.toLowerCase().includes(q),
    );
  }, [cityFilter]);

  return (
    <div className="readiness-wrap">
      <section className="container page-section" id="rail-release-calculator" aria-labelledby="rail-calc-title">
        <div className="tool-card">
          <div className="tool-window-head">
            <h2 id="rail-calc-title">15-day train ticket release calculator</h2>
            <span className="fine">China Railway 12306 window</span>
          </div>
          <p className="fine">
            12306 normally sells tickets up to 15 days ahead, counting the travel day as day 15. Enter your train date to estimate the first day of sales.
          </p>
          <div className="tool-fields tool-fields--two">
            <div>
              <label className="field-label" htmlFor="ct-train-date">
                Planned train departure date
              </label>
              <input
                id="ct-train-date"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
              />
            </div>
            <div className="calc-readout" role="status">
              <span className="field-label">Estimated 12306 release date</span>
              {releaseDate ? (
                <p className="answer-note answer-note--ok">
                  <strong>{releaseDate}</strong>. <a href={STATION_RELEASE_URL}>Check your station’s release time on 12306</a> (China Standard Time). The railway may adjust the window.
                </p>
              ) : (
                <p className="fine">Pick a travel date to estimate the first day of sales.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container page-section" id="rail-corridors" aria-labelledby="corridors-title">
        <div className="tool-card">
          <div className="tool-window-head">
            <h2 id="corridors-title">Popular high-speed rail durations &amp; 2nd-class fares</h2>
            <span className="fine">{corridors.length} corridors</span>
          </div>
          <div className="quick-table-filter quick-table-filter--bar" style={{ padding: 0 }}>
            <div>
              <label className="field-label" htmlFor="ct-corridor-filter">
                Filter by city (e.g. Beijing, Hong Kong, Chongqing, Guilin…)
              </label>
              <input
                id="ct-corridor-filter"
                type="text"
                placeholder="Type a city name…"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              />
            </div>
          </div>
          <figure className="table-fig">
            <table>
              <thead>
                <tr>
                  <th scope="col">Route</th>
                  <th scope="col">Fastest G-train</th>
                  <th scope="col">2nd-class fare</th>
                  <th scope="col">Frequency</th>
                </tr>
              </thead>
              <tbody>
                {corridors.map((c) => (
                  <tr key={`${c.from}-${c.to}`}>
                    <td data-label="Route">
                      <strong>
                        {c.from} ↔ {c.to}
                      </strong>
                    </td>
                    <td data-label="Fastest G-train">{c.duration}</td>
                    <td data-label="2nd-class fare">
                      ~¥{c.fareCny} (~${Math.round(c.fareCny / 7.2)})
                    </td>
                    <td data-label="Frequency">{c.frequency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
          <p className="fine">
            Fares are indicative standard 2nd-class G-train prices (subject to peak-day dynamic pricing). Your physical passport is your e-ticket — scan it directly at station automatic gates or the staffed manual lane.
          </p>
        </div>
      </section>

      <section className="container page-section" id="where-to-book-trains" aria-labelledby="book-trains-title">
        <h2 id="book-trains-title">Official 12306 vs. Trip.com: honest comparison</h2>
        <p className="fine">
          Independent comparison — ChinaTips runs zero popup ads. External links below open the official booking platforms directly.
        </p>
        <figure className="table-fig">
          <table>
            <thead>
              <tr>
                <th scope="col">Platform</th>
                <th scope="col">Booking fee</th>
                <th scope="col">Best for</th>
                <th scope="col">Watch out</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Platform">
                  <strong>
                    <a href="https://www.12306.cn/en/" rel="noopener noreferrer" target="_blank">
                      Railway 12306 (Official)
                    </a>
                  </strong>
                </td>
                <td data-label="Booking fee">¥0 (face value)</td>
                <td data-label="Best for">Lowest price, instant seat selection, direct official refunds</td>
                <td data-label="Watch out">Passport verification can take a few tries; foreign Visa/Mastercard occasionally needs Alipay/WeChat fallback.</td>
              </tr>
              <tr>
                <td data-label="Platform">
                  <strong>
                    <a href="https://www.trip.com/trains/china/" rel="noopener noreferrer" target="_blank">
                      Trip.com (Authorized Partner)
                    </a>
                  </strong>
                </td>
                <td data-label="Booking fee">Small service fee (~$3–$5/ticket)</td>
                <td data-label="Best for">Smoothest English UI, foreign credit cards, pre-booking queue before the 15-day window opens</td>
                <td data-label="Watch out">Slightly higher total than 12306; verify exact station name (e.g., Beijing South vs Beijing West).</td>
              </tr>
            </tbody>
          </table>
        </figure>
      </section>
    </div>
  );
}
