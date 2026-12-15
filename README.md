# Al Dhafra Palm Frond Pickup | جمع سعف النخيل

How can farms in Liwa afford to move pruned palm fronds when the cost of hauling them may exceed what a recycler will pay? Our Tatweer Hackathon Environment project tackles both sides of that equation.

1. **Minimize collection cost per tonne.** The Arabic and English web prototype helps farmers request pickup and collectors combine nearby stops into one trip.
2. **Maximize revenue from each tonne collected.** We propose selling products made from the best palm fiber to UAE perfume houses. The margin on premium packaging could help pay for collecting the whole load.

## How the two parts work together

### 1. Share the trip

Farmers choose a pickup window and compare the fee with hauling the fronds themselves. Collectors see which farms can share a route, review estimated distance, fuel cost and truck requirements, then record the amount collected. The goal is to collect more material for each kilometre driven.

### 2. Sell the best fiber into perfume packaging

A perfume bottle needs a fitted cradle to protect it in transit. The box, sleeve and cap also give a brand room to express its identity. That makes fragrance packaging a promising first market for Liwa palm fiber. A molded insert could replace a foam cradle, while a textured wrap or composite cap could give a UAE fragrance collection a distinctive local material.

We propose sorting each load so different buyers can use different grades.

| Material | Proposed use | Role in the business model |
| --- | --- | --- |
| Clean, high-grade fiber | Molded bottle inserts, textured gift sleeves and composite caps for perfume houses | Earn a premium for finished components and put part of the margin toward collection. |
| Remaining usable material | Boards, compost or biochar, depending on grade | Give the bulk of the load a destination even when packaging orders are small. |

**Would packaging sales cover the trip?** The first pilot should weigh the usable fiber from one route, produce sample inserts and get a buyer quote. Subtract sorting, processing and manufacturing costs from expected sales, then compare the remaining margin with the cost of collecting the entire load. The key unknowns are fiber yield, the price buyers will pay and how many units they will order.

## What the prototype demonstrates

The UI covers pickup through collection. Selecting the perfume design house as a destination illustrates the proposed subsidy. The route calculator uses sample pickup fees and fuel costs only. It does not include packaging sales or establish profitability.

**This is a frontend-only demo.** Both roles share the same browser tab. Requests, prices, farm locations and collection records are fictional. Refreshing the page or selecting **Reset demo** restores the sample data. The app makes no real bookings and sends no messages.

## Run locally

Use Node.js 22.12+ and npm. No API keys, database or environment file are required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The app starts in Arabic on the **Collector** map. Use the globe button to switch to English.

## Try a pickup from start to finish

1. Switch to **Farmer**. Keep the Oasis Farm gate, 30 palms and the 08:00–10:00 window.
2. Review the sample costs. Pickup is AED 35 and self-hauling is AED 85, a difference of AED 50. Submit the request to get receipt **DF-108**.
3. Switch to **Collector** in the same tab. Select **DF-108** and choose **Group nearby requests**. The proposal includes **DF-101** and **DF-102**. Nearby **DF-103** has an afternoon window, so it stays off this route.
4. Review the three stops and select **Confirm route**. At **DF-108**, choose **Record collection**, enter 320 kg and select **Perfume design house — packaging/caps (subsidy tier)** to see how the proposed buyer fits into the collection flow. Save the collection.
5. Return to **Farmer** to see the updated receipt. To try a different route, reset the demo and choose the afternoon window.

## How the estimates work

| Display | How to read it |
| --- | --- |
| Frond quantity | The demo uses 15–35 kg per palm per year. For 30 palms, 450–1,050 kg is an annual estimate. The amount collected on a particular visit is entered separately. |
| Nearby requests | Stops must share a zone and pickup window. **Optimize all stops** instead orders pending stops by repeatedly choosing the nearest remaining map pin. |
| Route costs | The model assumes four stops per truck, 6 km of approach and drop-off travel per truck, and AED 1.20 per km for fuel. Distances come from map coordinates. Net earnings subtract fuel only, so labor and other operating costs remain outside the estimate. |

## Development

Built with React, TypeScript, Vite and Tailwind CSS. Arabic and English layouts switch between right-to-left and left-to-right. The map image, fonts and sample records are bundled locally.

- [App.tsx](src/App.tsx) manages role switching, requests and route state.
- [Components](src/components/) contain the farmer form, receipt, collector map and collection sheet.
- [Fixtures](src/data/fixtures.ts) define the demo farms, pickup windows, prices and destinations.
- [Route economics](src/utils/routeEconomics.ts) contains the stop ordering and cost assumptions.

Run `npm run typecheck` to check TypeScript, `npm run build` to generate the static site in `dist/`, and `npm run preview` to serve that build locally.
