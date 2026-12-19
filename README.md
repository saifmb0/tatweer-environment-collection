# Al Dhafra Palm Frond Pickup | جمع سعف النخيل

**Tatweer Hackathon Edition 2 · Track 1: Environment (Protecting Al Dhafra’s Water & Nature)**

Date farms across Liwa prune palm fronds every season. Hauling one farm’s pile to a collection point can cost more than a recycler pays, so fronds are often burned in open fields—releasing fine particulate smoke (PM₂.₅) and CO₂ and exposing farmers to municipal fines.

This bilingual (Arabic-first RTL + English LTR) web app is the **last-mile pooling and photo-grading layer** that connects Liwa farms to **Tadweer’s Liwa Compost Plant** (~20,000 t/year) and private buyers (such as DesertBoard and a premium UAE perfume-packaging pilot).

## How the model works

1. **Free for farmers, funded by buyers & municipal partners.** Pickup is **AED 0** for farmers. Buyers post tonnage **buy-orders** (e.g., *Tadweer Liwa Compost Plant — 5 t dry/mixed fronds by Thursday*), and collector trucks dispatch against those orders. Open burning is shown accurately as **fine risk + smoke harm** (referencing Madinat Zayed and Mahadir Liwa inspection fines), while Abu Dhabi has waived farmer landfill fees since 2018.
2. **Last-mile pooling with a guaranteed latest pickup date.** Trucks dispatch once enough nearby farms pool together (default **3 stops/truck**) so each kilometre driven covers fuel, driver, and truck overhead. Farmers see *"Waiting for neighbors (X/3)"* alongside a **guaranteed latest pickup date**.
3. **Photo grading routes each pile to the right buyer.** Farmers attach a pile photo and pick two quick tags (`Dry` / `Green`, `Clean` / `Mixed`). Clean dry fronds qualify for higher-value buyers (construction boards and a **perfume-packaging premium upside tier**—molded bottle inserts, textured sleeves, and caps), while mixed or green loads feed Tadweer’s Liwa Compost Plant.
4. **Transparent environmental impact tracking.** Every collected load updates the **Impact** view with tonnes collected, open burns avoided, and estimated CO₂ and PM₂.₅ smoke avoided using cited emission factors (Andreae & Merlet 2001; IPCC 2006; FAO), kept strictly separate from a real tester-farm annual anchor.

## What changed after Milestone 3 testing

Following Milestone 3 testing with the son of a Liwa date farmer and a logistics intern at a multinational company, all three requested changes—plus the pricing, buyer-side, impact, and real-map upgrades—were built into the app:

| Tester feedback / review finding | What we built | Where to see it |
| --- | --- | --- |
| *"Easy to pick pile size, but wants a WhatsApp confirmation for the pickup window."* | Simulated Arabic & English **WhatsApp confirmation & day-before reminder** card with 1-tap copy (clearly labeled simulated). | **Farmer** → Submit → Receipt |
| *"Grouping farms only pays off above a minimum number of stops."* | **3-stop truck dispatch threshold** with live progress bar and a **guaranteed latest pickup date** so farmers always know when the pile goes. | **Farmer Receipt** & **Collector** route preview |
| *"Wants to see frond quality before driving out."* | **Pile photo + quality grade** (`Dry`/`Green`, `Clean`/`Mixed`) in Farmer Step 2, shown on Collector cards and matched against Buyer order requirements. | **Farmer Step 2** → **Collector** cards |
| *Prices made burning (AED 20) look cheaper than pickup (AED 35).* | Pickup set to **AED 0 (free for farmer)**, funded by Buyer buy-orders; burning shown as **fine risk + smoke harm**; editable self-haul distance/rate assumptions. | **Farmer Step 3** |
| *No buyer pull side and incomplete route operating costs.* | Added **Buyers** view with active buy-orders (Tadweer Liwa Compost Plant, DesertBoard, Perfume Packaging Pilot), ability to post new orders, and full **fuel + driver + truck** route economics. | **Buyers** tab & **Collector** route economics |
| *No environmental impact counter.* | Added **Impact** tab tracking tonnes collected, burns avoided, CO₂ and PM₂.₅ avoided with cited emission factors, a real tester-farm annual anchor, and JSON proof-log export. | **Impact** tab |
| *Pixel coordinates instead of real Liwa geography.* | Replaced static image coordinates with **real Liwa Oasis GPS coordinates** (Mezaira’a, Hameem, Arada, Tadweer depot) on **OpenStreetMap (Leaflet)** with Haversine road-factor distances. | **Farmer Step 1** & **Collector** map |

## How this differs from what exists (Novelty)

| Existing service / plant | What it covers | Gap this app fills |
| --- | --- | --- |
| **Tadweer / Tajmee'e designated farm points & Liwa Compost Plant** | Receives farm waste and processes ~20,000 t/yr of compost; runs *"Our Sustainable Farms"* outreach. | Farmers must still haul fronds to designated points themselves. Our app acts as the **last-mile pooling feeder** into Tadweer’s plant. |
| **TAMM free green-waste door pickup** | Free door-to-door pickup for residential villas. | Applies to residential areas, not Al Dhafra date farms. |
| **DesertBoard (KIZAD) & biochar pilots** | Industrial off-takers for clean dry palm fronds. | Need pre-graded, aggregated loads rather than single-farm trips. Our **photo grade** routes clean dry piles directly to them (and perfume packaging as premium upside). |

## Run locally

Use Node.js 22.12+ and npm. No API keys, database, or environment file are required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The app starts in Arabic (RTL) on the **Collector** map. Use the top bar to switch between **Farmer**, **Collector**, **Buyers**, and **Impact**, or toggle **EN / عربي**.

## Try the full flow (2 minutes)

1. Open **Farmer**. Confirm Oasis Farm (real Mezaira’a coordinates on OpenStreetMap), keep 30 palms, inspect the **Dry · Clean** photo grade, and review Step 3 (**AED 0 pickup** vs. **AED 85 self-haul** vs. **burning fine risk**). Submit to get **DF-108** with its **WhatsApp confirmation preview** and **neighborhood pool counter**.
2. Switch to **Buyers** to see **Tadweer — Liwa Compost Plant (5.0 t · AED 280/t)**, **DesertBoard**, and the **Perfume Packaging Pilot**, or post a new buy-order.
3. Switch to **Collector**. Select **DF-108** and tap **Group nearby requests** (3/3 stops — threshold met) to see real GPS road distance, fuel + driver + truck cost vs. buyer payout, and confirm dispatch.
4. Tap **Record collection** on **DF-108** (320 kg) and save.
5. Open **Impact** to see updated tonnes collected, open burns avoided, CO₂ & PM₂.₅ smoke avoided with cited sources, and export the timestamped JSON proof log.

## Development

Built with React, TypeScript, Vite, Tailwind CSS, and Leaflet (OpenStreetMap).

- [App.tsx](src/App.tsx) — 4-view state (Farmer, Collector, Buyers, Impact), timestamps, and route dispatch.
- [FarmerFlow.tsx](src/components/FarmerFlow.tsx) & [FarmerReceipt.tsx](src/components/FarmerReceipt.tsx) — gate picker, pile photo/grade, fixed cost comparison, pooling threshold, and WhatsApp preview.
- [CollectorView.tsx](src/components/CollectorView.tsx) & [LiwaMap.tsx](src/components/LiwaMap.tsx) — real Liwa OpenStreetMap, buy-order dispatch, and full route economics.
- [BuyerView.tsx](src/components/BuyerView.tsx) — demand-pull buy-orders and fulfillment tracking.
- [ImpactView.tsx](src/components/ImpactView.tsx) — environmental harm avoided with cited IPCC/FAO emission factors and proof-log export.
- [routeEconomics.ts](src/utils/routeEconomics.ts) — Haversine GPS distances × Liwa road factor + fuel, driver, and truck overhead.

Run `npm run typecheck` to check TypeScript and `npm run build` to build `dist/`.
