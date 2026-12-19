# Al Dhafra Palm Frond Pickup · جمع سعف النخيل

**Pooling nearby Liwa farms into one truck run makes collecting palm fronds pay, so fronds go to compost and boards instead of being burned.**

## See it working in two steps

1. **Open the live app:** https://prototype-six-eta-95.vercel.app (it opens in Arabic; press **EN** at the top right for English)
2. **Follow one load from farm to impact (2 minutes):** **Farmer** → submit the pre-filled request → **Collector** → **Group nearby requests** → confirm → **Record collection** → **Impact**

That's all you need. The sections below answer the five things you asked for, one line each. Open any section for the detail.

---

### Hardware
The app is software. Instead of a device, it runs in any web browser on a phone or laptop, with a live map of Liwa, and the screenshots below show each step working.

<details>
<summary>What the system runs on</summary>

| Part | What it is | Who uses it |
| --- | --- | --- |
| Farmer's phone | Any web browser. Arabic first (right to left), with English one tap away. No app, account or install. | Date farm owners and workers in Liwa |
| Collector's phone or tablet | The same web app, on the **Collector** tab, with a live map | Truck operators who pick up fronds |
| Buyer's laptop | The same web app, on the **Buyers** tab | Compost plant, board maker, packaging buyer |
| Map | OpenStreetMap tiles through Leaflet, with real Liwa GPS coordinates for Mezaira'a, Hameem, Arada and the Liwa Compost Plant depot | Farmers pin their gate, collectors see the route |
| Hosting | Static site on Vercel at https://prototype-six-eta-95.vercel.app | Everyone |
| Server, database, API keys | **None.** Everything runs in the browser, so the demo can't break on a server outage or a missing key. | |

To run it on your own machine, you only need Node.js 22.12 or newer: `npm ci && npm run dev`.
</details>

<details>
<summary>Screenshots of it working</summary>

**Live app:** https://prototype-six-eta-95.vercel.app. It starts on the Collector map with six pending Liwa farm requests and one completed load.

**One load, step by step:**

| 1. Farmer requests a free pickup | 2. Pile photo and grade | 3. Receipt with WhatsApp preview and pool counter |
| --- | --- | --- |
| ![Farmer step 1: farm gate on the Liwa map](docs/screenshots/farmer-gate.png) | ![Farmer step 2: pile photo and Dry/Clean grade](docs/screenshots/farmer-grade.png) | ![Receipt with WhatsApp preview and 3-stop pool counter](docs/screenshots/farmer-receipt.png) |

| 4. Collector groups nearby farms | 5. Buyers post orders | 6. Impact after collection |
| --- | --- | --- |
| ![Collector route on the Liwa map with route costs](docs/screenshots/collector-route.png) | ![Buyers tab with three buy-orders](docs/screenshots/buyers.png) | ![Impact tab with CO2 and PM2.5 avoided](docs/screenshots/impact.png) |
</details>

### How it works
A farmer requests a free pickup, the app pools nearby farms into one truck run against a buyer's order, and every collected load updates the CO₂ and smoke avoided.

<details>
<summary>The flow, step by step</summary>

```mermaid
flowchart TD
    F["Farmer<br/>Farmer tab"] -->|"farm gate on Liwa map, palm count or pile size,<br/>pruning date, pickup window"| G["Pile photo + grade<br/>Dry / Green · Clean / Mixed"]
    G --> Q["Pickup request DF-1xx<br/>AED 0 for the farmer<br/>App.tsx handleSubmitFarmerRequest()"]
    Q --> R["Receipt<br/>WhatsApp preview in Arabic and English<br/>'Waiting for neighbours X/3'<br/>guaranteed latest pickup date"]
    B["Buyer<br/>Buyers tab"] -->|"tonnage, accepted grades,<br/>AED per tonne, deadline"| O["Buy-order BO-2xx<br/>BuyerView.tsx"]
    Q --> C["Collector tab<br/>Group nearby requests<br/>same zone + same window"]
    O -->|"funds the route"| C
    C --> E["Route economics<br/>routeEconomics.ts<br/>GPS distance × 1.22 road factor,<br/>fuel + driver + truck vs buyer payout"]
    E -->|"confirm dispatch"| S["Requests scheduled"]
    S -->|"Record collection (kg or t)"| K["Load collected"]
    K -->|"fulfilled kg goes up live"| O
    K --> I["Impact tab<br/>ImpactView.tsx<br/>tonnes, burns avoided, CO₂, PM2.5<br/>JSON proof log export"]
```

1. **Request.** The farmer picks a farm gate on the Liwa map, enters a palm count or picks a pile size from pictures (small ~180 kg, medium ~300 kg, large ~450 kg), the pruning date and a pickup window. Pickup costs the farmer **AED 0**.
2. **Grade.** The farmer adds a pile photo and two tags: Dry or Green, Clean or Mixed. Dry and clean piles qualify for higher-paying buyers. Mixed or green piles go to compost.
3. **Compare.** Step 3 shows free pickup next to the cost of hauling it yourself (default 20 km each way at AED 2/km, both editable) and the fine risk and smoke harm of burning.
4. **Pool.** The receipt shows **"Waiting for neighbours (X/3)"**. A truck goes once 3 nearby farms in the same zone and pickup window have asked, and every farmer gets a guaranteed latest pickup date.
5. **Route.** The collector taps **Group nearby requests**. The app builds the route depot → farms → depot from real GPS coordinates and shows fuel, driver and truck costs against the buyer's payout. **Optimise all pending stops** orders every stop by nearest neighbour.
6. **Collect.** The collector records the weight. The farmer's receipt, the buyer's order fulfilment and the Impact tab all update at once.

**Worked example** (using the formulas in `src/utils/routeEconomics.ts` and the sample data in `src/data/fixtures.ts`, with the compost plant buying at AED 280 per tonne):

| | One farm alone (DF-101, 260 kg) | Three farms pooled (DF-108 + DF-101 + DF-102, 990 kg) |
| --- | --- | --- |
| Road distance from and back to the depot | 16.5 km | 16.5 km |
| Fuel (AED 1.2/km) + driver (AED 85) + truck (AED 65) | AED 170 | AED 170 |
| Buyer payout | AED 73 | AED 277 |
| **Result** | **Loses AED 97** | **Earns AED 107** |

The truck drives the same distance either way, because the three farms are close together in central Liwa. Pooling is what turns a loss into a profit. The same 990 kg kept out of open burning avoids about **1,500 kg of CO₂** and **8.4 kg of PM2.5 smoke**.
</details>

<details>
<summary>How the data is structured</summary>

All types are in [`src/types.ts`](src/types.ts), and the sample data is in [`src/data/fixtures.ts`](src/data/fixtures.ts).

```mermaid
erDiagram
    GATE_OPTION ||--o{ PICKUP_REQUEST : "farmer picks"
    BUY_ORDER ||--o{ PICKUP_REQUEST : "funds and receives"
    ROUTE_STATE ||--|{ PICKUP_REQUEST : "groups stops"
    PICKUP_REQUEST ||--|| PILE_GRADE : "has"
    GATE_OPTION {
        string id "oasis, east, west"
        string zone "Central, East, West"
        number lat
        number lng
    }
    PICKUP_REQUEST {
        string id "DF-101"
        string zone
        number lat_lng "real Liwa GPS"
        string window "08:00-10:00 or 14:00-16:00"
        string quantityMode "palms or pile"
        string status "pending, scheduled, collected"
        number farmerFeeAed "always 0"
        number collectedAmount
        string guaranteedLatestDate
        string submitted_scheduled_collectedAtIso
    }
    PILE_GRADE {
        string moisture "dry or green"
        string cleanliness "clean or mixed"
        string photo "preset or uploaded"
    }
    BUY_ORDER {
        string id "BO-201"
        string buyerName "Arabic and English"
        number targetKg
        number fulfilledKg
        number payoutPerTonneAed
        string acceptedGrades
        string tier "municipal, industrial, premium"
    }
    ROUTE_STATE {
        string stopIds
        string zone_window
        string buyOrderId
        bool confirmed
    }
```

A pile matches a buy-order only if the order accepts both its moisture and its cleanliness (`doesGradeMatchOrder()` in `fixtures.ts`). The Impact tab's **Export proof log (JSON)** downloads every request with its coordinates, grade, weight, destination and timestamps.
</details>

### Technical notes
React 19, TypeScript, Vite, Tailwind CSS and Leaflet on OpenStreetMap. It runs in the browser with no keys: `npm ci && npm run dev`.

<details>
<summary>Code map</summary>

**Stack:** React 19, TypeScript, Vite, Tailwind CSS 4, Leaflet with OpenStreetMap, the IBM Plex Sans Arabic font and lucide icons. It's a static site deployed on Vercel.

| File | What it does |
| --- | --- |
| `src/App.tsx` | Holds the app state for the four views (Farmer, Collector, Buyers, Impact). It submits requests, groups routes, confirms dispatch, records collections, updates buy-order fulfilment live and resets the demo. |
| `src/components/FarmerFlow.tsx` | The three farmer steps: farm gate on the map, pile size or palm count, photo and grade, pickup window, and the cost comparison |
| `src/components/FarmerReceipt.tsx` | Receipt with the WhatsApp confirmation and reminder preview in Arabic and English, the 3-stop pool counter and the guaranteed latest pickup date |
| `src/components/CollectorView.tsx` | Pending, route and completed lists, the window filter, grouping nearby requests, route costs and dispatch |
| `src/components/LiwaMap.tsx` | Leaflet map of the Liwa oasis with the farm stops, the depot and the route |
| `src/components/CollectionSheet.tsx` | Records the collected weight in kg or tonnes and where it goes |
| `src/components/BuyerView.tsx` | Active buy-orders with fulfilment bars, and a form to post a new order |
| `src/components/ImpactView.tsx` | Tonnes collected, burns avoided, CO₂ and PM2.5 avoided, a tester-farm annual projection and the JSON proof log export |
| `src/utils/routeEconomics.ts` | Haversine GPS distance × 1.22 Liwa road factor, nearest-neighbour stop ordering, and fuel, driver and truck costs against the buyer's payout |
| `src/data/fixtures.ts` | Liwa gates and depot coordinates, sample requests, the three sample buy-orders, the 3-stop threshold and grade matching |
| `src/i18n.ts`, `src/utils/arabicNumbers.ts` | Arabic and English labels, and Arabic-Indic numerals in inputs |
</details>

<details>
<summary>Run it and check it</summary>

```bash
npm ci
npm run dev        # opens on the Collector map, in Arabic
npm run typecheck  # TypeScript check
npm run build      # builds dist/
```

No database, environment file or API key is needed. **Reset** in the top bar puts the demo data back.

**Emission factors used in `ImpactView.tsx`:**

| Factor | Value | Source |
| --- | --- | --- |
| CO₂ from open burning | 1.515 kg per kg of dry biomass | Andreae & Merlet (2001); IPCC 2006 Guidelines, Vol. 4, Ch. 2 |
| PM2.5 smoke from open burning | 8.5 g per kg of dry biomass | Andreae & Merlet (2001); FAO crop residue burning |
| Fronds per palm per year | 15 to 35 kg (25 kg midpoint) | Published UAE figures from Masdar Institute, UAEU and University of Sharjah |
</details>

### Novelty
Today Liwa farmers must haul fronds to collection points themselves. This app is the missing last mile: it pools nearby farms, grades each pile by photo and sends it to the buyer that pays most for it.

<details>
<summary>What is new, and where to see it in the code</summary>

| What is new | Why it matters | Where to see it |
| --- | --- | --- |
| **Pooling with a guarantee.** A truck goes once 3 nearby farms in the same zone and window ask, and every farmer gets a latest pickup date. | One farm alone loses money for the truck (see the worked example). Three farms on the same road make it pay, and farmers know when the pile will go. | `MIN_DISPATCH_STOPS` in `fixtures.ts`, `handleSuggestRoute()` in `App.tsx`, `FarmerReceipt.tsx` |
| **Buyer demand pays for pickup.** Buyers post orders with tonnage, grade and price, and routes are dispatched against those orders. | The farmer pays nothing, so free pickup beats burning or hauling it yourself. | `BuyerView.tsx`, `computeRouteEconomics()` in `routeEconomics.ts` |
| **Photo grading routes each pile to the right buyer.** Dry and clean piles qualify for board and packaging buyers that pay more. Mixed or green piles go to compost. | Collectors see quality before they drive out, which our tester asked for. Higher-value fibre helps pay for collecting low-value fronds. | `doesGradeMatchOrder()` and `getRecommendedTierForGrade()` in `fixtures.ts` |
| **Real costs on a real map.** Route cost uses real Liwa GPS coordinates, a road factor, fuel, driver and truck costs. | Collectors can see whether a route is worth driving before they go. | `routeEconomics.ts`, `LiwaMap.tsx` |
| **Impact you can check.** Every collected load updates CO₂ and PM2.5 avoided from cited factors, and the whole session exports as a timestamped JSON log. | The environmental claim can be traced to the weights and the sources. | `ImpactView.tsx` |

**How it differs from what exists:**

| Existing service | What it covers | The gap this app fills |
| --- | --- | --- |
| Tadweer / Tajmee'e farm collection points and the Liwa Compost Plant (~20,000 t a year) | Receives farm waste and makes compost | Farmers still haul fronds there themselves. This app is the pooled last mile into the plant. |
| TAMM free green-waste pickup | Free door-to-door pickup for homes | Covers homes, not Al Dhafra date farms |
| DesertBoard and biochar pilots | Industrial buyers of clean, dry fronds | They need graded, combined loads, not one farm at a time. The photo grade sends clean, dry piles to them. |
</details>

### What is real
The live app, the Arabic and English interface, the real Liwa map, the route costs and the cited impact maths all work. The farms, buyers, prices and WhatsApp messages are sample data.

<details>
<summary>Live vs. simulated, in full</summary>

| Live and working | Simulated or sample data |
| --- | --- |
| Live site at https://prototype-six-eta-95.vercel.app, Arabic first, with English | **The farms.** The seven requests (DF-101 to DF-107) are sample farms placed at real Liwa coordinates. |
| Real Liwa GPS coordinates on OpenStreetMap, with Haversine road distances | **The buy-orders.** Tadweer's Liwa Compost Plant, DesertBoard and a UAE perfume packaging pilot appear as example buyers. Their tonnages, prices and deadlines are sample figures. None of them is a signed partner. |
| Route grouping, stop ordering and route cost calculations | **Cost rates.** Fuel at AED 1.2/km, a driver at AED 85 and truck overhead at AED 65 per trip are illustrative. |
| Grade matching between piles and buy-orders, and live order fulfilment | **WhatsApp.** The confirmation and reminder are previews you can copy. No message is sent. |
| Impact maths with cited emission factors, and the JSON proof log export | **Photo grading.** The farmer picks the tags. Sample photos stand in for real ones, and there is no automatic image analysis. |
| Free pickup for farmers, the 3-stop threshold and the guaranteed latest date | **Storage.** Data lives in the browser for the session. Refreshing the page or pressing Reset starts the demo again. There are no accounts. |
| | **Burns avoided** counts each collected pile as one farm burn avoided. Real weighbridge tickets and farmer interviews would confirm the actual rate. |
</details>

<details>
<summary>Who tested it and what we changed</summary>

Two people outside the team tested the app at Milestone 3: **the son of a Liwa date farmer** (farmer flow) and **a logistics intern at a multinational company** (collector flow). We built every change they asked for, then fixed what our own review found.

| What we heard | What we built | Where to see it |
| --- | --- | --- |
| "Easy to pick pile size, but wants a WhatsApp confirmation for the pickup window." | WhatsApp confirmation and day-before reminder in Arabic and English, with one-tap copy, clearly labelled as simulated | Farmer → Submit → Receipt |
| "Grouping farms only pays off above a minimum number of stops." | 3-stop dispatch threshold with a progress bar and a guaranteed latest pickup date | Farmer receipt and Collector route |
| "Wants to see frond quality before driving out." | Pile photo and grade, shown on collector cards and matched against buy-orders | Farmer step 2 → Collector cards |
| Our review: burning (AED 20) looked cheaper than pickup (AED 35) | Pickup is now AED 0 for the farmer and paid by buyers. Burning is shown as fine risk and smoke harm, and the self-haul cost can be edited. | Farmer step 3 |
| Our review: there was no buyer side and route costs were incomplete | Buyers tab with buy-orders and a form to post new ones, plus full fuel, driver and truck costs | Buyers tab, Collector route |
| Our review: there was no impact counter | Impact tab with CO₂ and PM2.5 avoided, cited sources and a JSON proof log | Impact tab |
| Our review: the map used picture coordinates | Real Liwa GPS on OpenStreetMap | Farmer step 1, Collector map |
</details>

---

## Team

| Name | Role |
| --- | --- |
| Riya Deepak Shet | Ideation and product design |
| Jayanta Prashar | Ideation and product design |
| Himasri Allu | Build |
| Seifeldin Abdellatif | Build: web app |
