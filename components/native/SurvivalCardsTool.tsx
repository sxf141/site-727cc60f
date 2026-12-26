// Interactive Offline Full-Screen Bilingual Survival Cards (/before-you-go/#survival-cards).
// 1) Multi-select Food Allergy & Dietary Restrictions card builder (ZH + Pinyin + EN).
// 2) Custom Hotel / Destination Taxi card (saved privately in localStorage for airplane mode).
// 3) Essential Payment, Rail & 240h Border quick-show cards.
// 4) Ultra-high-contrast Full-Screen "Show to Local" display mode.
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DIETARY_RESTRICTIONS,
  QUICK_SURVIVAL_CARDS,
  buildCombinedDietaryCard,
  buildCustomTaxiCard,
} from "@/lib/survival-cards.mjs";

const HOTEL_STORAGE_KEY = "chinatips.hotelCard.v1";

type FullscreenCard = {
  badge: React.ReactNode;
  zh: string;
  subZh?: string;
  pinyin?: string;
  en: string;
  bullets?: { zh: string; en: string }[];
};

export function SurvivalCardsTool() {
  const [selectedDietary, setSelectedDietary] = useState<string[]>(["no-spicy"]);
  const [hotelName, setHotelName] = useState("");
  const [hotelAddress, setHotelAddress] = useState("");
  const [copiedMsg, setCopiedMsg] = useState("");
  const [fullscreen, setFullscreen] = useState<FullscreenCard | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HOTEL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.name === "string") setHotelName(parsed.name);
        if (typeof parsed?.address === "string") setHotelAddress(parsed.address);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setFullscreen(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreen]);

  function saveHotel(nextName: string, nextAddr: string) {
    setHotelName(nextName);
    setHotelAddress(nextAddr);
    try {
      window.localStorage.setItem(
        HOTEL_STORAGE_KEY,
        JSON.stringify({ name: nextName, address: nextAddr }),
      );
    } catch {
      // ignore
    }
  }

  function toggleDietary(id: string) {
    setSelectedDietary((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    setCopiedMsg("");
  }

  const combinedDietary = useMemo(
    () => buildCombinedDietaryCard(selectedDietary),
    [selectedDietary],
  );

  const customTaxi = useMemo(
    () => buildCustomTaxiCard(hotelName, hotelAddress),
    [hotelName, hotelAddress],
  );

  async function copyDietary() {
    if (!combinedDietary) return;
    try {
      await navigator.clipboard.writeText(combinedDietary.plainText);
      setCopiedMsg("Copied Chinese + English dietary text.");
    } catch {
      setCopiedMsg("Copy failed — try again or show Chinese full-screen instead.");
    }
  }

  return (
    <section className="container page-section" id="survival-cards" aria-labelledby="survival-cards-title">
      <div className="tool-card">
        <div className="tool-window-head">
          <h2 id="survival-cards-title">Offline bilingual food allergy, taxi &amp; counter cards</h2>
          <span className="fine">Works offline · full-screen show-to-local mode</span>
        </div>
        <p className="fine">
          Tap any dietary restriction or enter your hotel address below. Everything stays privately on your device so you can pull up giant, clear Chinese text for waiters, taxi drivers, or train staff even without internet.
        </p>

        {/* 1. Food Allergy & Dietary Card Builder */}
        <div className="survival-subblock">
          <h3>1. Food allergy &amp; dietary card builder</h3>
          <div role="group" className="quick-days" aria-label="Select dietary restrictions">
            {DIETARY_RESTRICTIONS.map((item) => {
              const active = selectedDietary.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={active ? "day-pill day-pill--active" : "day-pill"}
                  aria-pressed={active}
                  onClick={() => toggleDietary(item.id)}
                >
                  {active ? `✓ ${item.label}` : item.label}
                </button>
              );
            })}
          </div>

          {combinedDietary ? (
            <div className="dietary-preview">
              <p className="fine">{combinedDietary.headerEn}</p>
              <ul>
                {combinedDietary.items.map((item) => (
                  <li key={item.id}>{item.en}</li>
                ))}
              </ul>
              <div className="share-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setFullscreen({
                      badge: combinedDietary.hasAllergy ? <>FOOD ALLERGY / <span lang="zh">食物过敏</span></> : <>DIETARY / <span lang="zh">饮食要求</span></>,
                      zh: combinedDietary.headerZh,
                      en: combinedDietary.headerEn,
                      bullets: combinedDietary.items.map((i) => ({ zh: i.zh, en: i.en })),
                    })
                  }
                >
                  Show Chinese full-screen to waiter
                </button>
                <button type="button" className="btn-quiet" onClick={copyDietary}>
                  Copy bilingual text
                </button>
                {copiedMsg ? (
                  <span className="fine" role="status">
                    {copiedMsg}
                  </span>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="fine">Select one or more restrictions above to generate your Chinese restaurant card.</p>
          )}
        </div>

        {/* 2. Custom Hotel / Taxi Destination Card */}
        <div className="survival-subblock">
          <h3>2. Custom hotel &amp; taxi destination card (saved offline)</h3>
          <div className="tool-fields tool-fields--two">
            <div>
              <label className="field-label" htmlFor="ct-hotel-name">
                Hotel or destination name (Chinese or English)
              </label>
              <input
                id="ct-hotel-name"
                type="text"
                placeholder="e.g. Hilton Beijing Wangfujing"
                value={hotelName}
                onChange={(e) => saveHotel(e.target.value, hotelAddress)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="ct-hotel-addr">
                Street address (optional — paste Chinese address from booking)
              </label>
              <input
                id="ct-hotel-addr"
                type="text"
                placeholder="e.g. 8 Wangfujing East Street, Beijing"
                value={hotelAddress}
                onChange={(e) => saveHotel(hotelName, e.target.value)}
              />
            </div>
          </div>
          {customTaxi ? (
            <div className="dietary-preview">
              <p className="fine">{customTaxi.headerEn}</p>
              <div lang={/\p{Script=Han}/u.test(customTaxi.destination) ? "zh" : "en"} className="bilingual-zh" style={{ fontSize: "1.45rem" }}>
                {customTaxi.destination}
              </div>
              {customTaxi.address ? <div lang={/\p{Script=Han}/u.test(customTaxi.address) ? "zh" : "en"} className="bilingual-en">{customTaxi.address}</div> : null}
              <div className="share-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setFullscreen({
                      badge: <>TAXI CARD / <span lang="zh">打车卡</span></>,
                      zh: customTaxi.headerZh,
                      subZh: [customTaxi.destination, customTaxi.address].filter(Boolean).join("\n"),
                      pinyin: customTaxi.headerPinyin,
                      en: customTaxi.headerEn,
                    })
                  }
                >
                  Show Chinese full-screen to taxi driver
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* 3. Payment, Rail & Border Quick-Show Cards */}
        <div className="survival-subblock">
          <h3>3. Payment, high-speed rail &amp; border quick-show cards</h3>
          <div className="bilingual-grid">
            {QUICK_SURVIVAL_CARDS.map((card) => (
              <div className="bilingual-card" key={card.id}>
                <span className="pseo-badge pseo-badge--transit">{card.category}</span>
                <div className="bilingual-en">{card.en}</div>
                <button
                  type="button"
                  className="btn-quiet"
                  style={{ justifySelf: "start", marginTop: "4px" }}
                  onClick={() =>
                    setFullscreen({
                      badge: card.category.toUpperCase(),
                      zh: card.zh,
                      pinyin: card.pinyin,
                      en: card.en,
                    })
                  }
                >
                  Show Chinese full-screen
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ultra-High-Contrast Full-Screen Show-to-Local Overlay */}
      {fullscreen ? (
        <div
          className="flashcard-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen Chinese communication card"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullscreen(null);
          }}
        >
          <div className="flashcard-sheet">
            <div className="flashcard-head">
              <span className="pseo-badge pseo-badge--ink">{fullscreen.badge}</span>
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setFullscreen(null)}
              >
                Close (Esc)
              </button>
            </div>
            <div className="flashcard-zh" lang="zh">
              {fullscreen.zh}
            </div>
            {fullscreen.subZh ? (
              <div className="flashcard-subzh" lang={/\p{Script=Han}/u.test(fullscreen.subZh) ? "zh" : "en"}>
                {fullscreen.subZh}
              </div>
            ) : null}
            {fullscreen.bullets?.length ? (
              <ul className="flashcard-bullets" lang="zh">
                {fullscreen.bullets.map((b) => (
                  <li key={b.zh}>{b.zh}</li>
                ))}
              </ul>
            ) : null}
            {fullscreen.pinyin ? <p className="fine">{fullscreen.pinyin}</p> : null}
            <p className="flashcard-en">{fullscreen.en}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
